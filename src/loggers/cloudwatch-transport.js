/* Classification : CONFIDENTIAL */
import Transport from 'winston-transport';
import {
  PutLogEventsCommand,
  CreateLogGroupCommand,
  CreateLogStreamCommand,
  DescribeLogStreamsCommand
} from '@aws-sdk/client-cloudwatch-logs';
import dateTimeConversion from '../utils/date-time-format.js';
import logger from './common-loggers.js';
/**
 * Custom Winston transport for AWS SDK v3 CloudWatch Logs
 * Author: Aravind Sekar
 * Created: 2024-06-07
 */
export default class CloudWatchTransportV3 extends Transport {
  constructor(options) {
    super(options);
    this.cloudWatchClient = options.cloudWatchClient;
    this.logGroupName = options.logGroupName;
    this.logStreamName = options.logStreamName;
    this.sequenceToken = null;
    this.initialized = false;
    this.initPromise = null;
  }

  /**
   * Ensures log group and stream exist, and gets the sequence token
   * Author: Aravind Sekar
   */
  async ensureLogGroupAndStream() {
    // Ensure log group exists
    try {
      await this.cloudWatchClient.send(
        new CreateLogGroupCommand({ logGroupName: this.logGroupName })
      );
    } catch (err) {
      if (err.name !== 'ResourceAlreadyExistsException') {
        // Only ignore if already exists
        throw err;
      }
    }
    // Ensure log stream exists
    try {
      await this.cloudWatchClient.send(
        new CreateLogStreamCommand({
          logGroupName: this.logGroupName,
          logStreamName: this.logStreamName
        })
      );
    } catch (err) {
      if (err.name !== 'ResourceAlreadyExistsException') {
        throw err;
      }
    }
    // Get the sequence token
    const describeResp = await this.cloudWatchClient.send(
      new DescribeLogStreamsCommand({
        logGroupName: this.logGroupName,
        logStreamNamePrefix: this.logStreamName
      })
    );
    const stream = describeResp.logStreams.find(s => s.logStreamName === this.logStreamName);
    this.sequenceToken = stream ? stream.uploadSequenceToken : null;
    this.initialized = true;
  }

  /**
   * Initializes the transport if not already initialized
   * Author: Aravind Sekar
   */
  async initialize() {
    if (!this.initialized && this.initPromise === null) {
      this.initPromise = this.ensureLogGroupAndStream();
    }
    if (this.initPromise !== null) {
      await this.initPromise;
      this.initPromise = null;
    }
  }

  /**
   * Logs messages to CloudWatch
   * Author: Aravind Sekar
   */
  async log(info, callback) {
    await this.initialize();
    setImmediate(() => this.emit('logged', info));
    const message = typeof info === 'string' ? info : JSON.stringify(info);
    const dateTime = dateTimeConversion.dateTimeConversion();
    const logEvents = [
      {
        message: `[${dateTime}] [${info.level?.toUpperCase?.() || 'INFO'}] - ${message}`,
        timestamp: Date.now()
      }
    ];
    const params = {
      logEvents,
      logGroupName: this.logGroupName,
      logStreamName: this.logStreamName,
      sequenceToken: this.sequenceToken
    };
    try {
      const resp = await this.cloudWatchClient.send(new PutLogEventsCommand(params));
      this.sequenceToken = resp.nextSequenceToken;
    } catch (err) {
      if (err.name === 'InvalidSequenceTokenException' && err.expectedSequenceToken) {
        this.sequenceToken = err.expectedSequenceToken;
        await this.cloudWatchClient.send(
          new PutLogEventsCommand({ ...params, sequenceToken: this.sequenceToken })
        );
      } else {
        logger.error('CloudWatchTransportV3 error:', err);
      }
    }
    if (callback) callback();
  }
}
