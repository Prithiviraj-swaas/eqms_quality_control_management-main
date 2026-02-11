/**
 * File Name: record-generation-service.js
 * Description: Service layer for Record Generation module
 * Author: Auto-generated
 * Created Date: 2025-12-08
 * Classification: Confidential
 */

import commonConstants from '../constants/common-constants.js';
import loggerConstants from '../constants/logger-constants.js';
import { createCommonLoggerObj, createLogMessageObj } from '../helpers/loggers-helper.js';
import logger from '../loggers/common-loggers.js';
import recordGenerationConstants from '../constants/record-generation-constants.js';
import { loggerMessages } from '../utils/logger-messages.js';
import recordGenerationRepository from '../repositories/record-generation-repository.js';
import { RecordGenerationResponseDTO } from '../DTOs/record-generation-dto.js';
import numbers from '../constants/number-constants.js';

const {
  MODULE_NAME,
  SERVICE_NAMES: { FETCH_INCOMING_INSPECTION_VARIABLES },
  VERIFICATION_RESULT: {
    PASS_INDICATOR,
    FAIL_INDICATOR,
    SLUGS: { PASS, FAIL }
  },
  BATCH_PROCESSING: { CHUNK_SIZE },
  DISPLAY_LABELS: { SL_NO, SPECS },
  UNIT_FIELDS: { UNIT_1, UNIT_2, UNIT_3, UNIT_4, UNIT_5 },
  UNIT_VALUE_FIELDS: { UNIT_1_VALUE, UNIT_2_VALUE, UNIT_3_VALUE, UNIT_4_VALUE, UNIT_5_VALUE },
  UNIT_INDICES: { UNIT_1_INDEX, UNIT_2_INDEX, UNIT_3_INDEX, UNIT_4_INDEX, UNIT_5_INDEX }
} = recordGenerationConstants;

const { INFO, ERROR } = loggerConstants;
const {
  INFO: { START, END }
} = loggerMessages;

const {
  MODULE_TYPE: { SERVICE },
  SUB_MODULE: {
    COMMON_PROCESS: { FETCH }
  }
} = commonConstants;

const { ZERO } = numbers;

class RecordGenerationService {
  /**
   * Converts verification result to P/F format
   * @description Maps verification result slug to P (Pass) or F (Fail)
   * @param {string} slug - Verification result slug from database
   * @returns {string} 'P' for Pass, 'F' for Fail, or null
   * @private
   */
  convertToPassFail(slug) {
    if (!slug) {
      return null;
    }
    if (slug === PASS) {
      return PASS_INDICATOR;
    }
    if (slug === FAIL) {
      return FAIL_INDICATOR;
    }
    return null;
  }

  /**
   * Groups spec results by batch number
   * @description Creates a map of batch numbers to their spec results
   * @param {Array} batchResults - Array of batch result objects
   * @returns {Map<number, Array>} Map of batch number to spec results
   * @private
   */
  groupSpecsByBatchNumber(batchResults) {
    const batchMap = new Map();
    for (const batchResult of batchResults) {
      const batchNumber = batchResult.batch_number;
      if (!batchMap.has(batchNumber)) {
        batchMap.set(batchNumber, []);
      }

      const specBatchResults = batchResult.eqms_incoming_insp_spec_batch_results || [];
      const batchSpecs = batchMap.get(batchNumber);
      for (const spec of specBatchResults) {
        batchSpecs.push({
          ...spec,
          batch_number: batchNumber
        });
      }
    }
    return batchMap;
  }

  /**
   * Gets sorted unique unit numbers from spec results
   * @description Extracts and sorts unique unit numbers
   * @param {Array} specResults - Array of spec result objects
   * @returns {Array<number>} Sorted array of unique unit numbers
   * @private
   */
  getSortedUniqueUnits(specResults) {
    const uniqueUnitsSet = new Set();
    for (const spec of specResults) {
      const unitNum = spec.batch_unit_number;
      if (unitNum) {
        uniqueUnitsSet.add(unitNum);
      }
    }
    return Array.from(uniqueUnitsSet).sort((a, b) => a - b);
  }

  /**
   * Builds specs map grouped by criteria ID
   * @description Creates a map of criteria ID to spec data with units
   * @param {Array} specResults - Array of spec result objects
   * @returns {Map<number, Object>} Map of criteria ID to spec data
   * @private
   */
  buildSpecsMapForBatch(specResults) {
    const specsMap = new Map();
    for (const spec of specResults) {
      const criteriaId = spec.fk_eqms_incoming_inspection_spec_criteria_id;
      if (!specsMap.has(criteriaId)) {
        specsMap.set(criteriaId, {
          criteriaId,
          criteriaName: spec.eqms_incoming_inspection_spec_criteria?.specification_title || null,
          units: new Map()
        });
      }

      const specData = specsMap.get(criteriaId);
      const unitNum = spec.batch_unit_number;
      if (!specData.units.has(unitNum)) {
        specData.units.set(unitNum, []);
      }
      specData.units.get(unitNum).push(spec);
    }
    return specsMap;
  }

  /**
   * Builds batch details for a unit chunk
   * @description Creates batch details object with unit numbers
   * @param {number} batchNumber - Batch number
   * @param {Array<number>} unitChunk - Array of unit numbers in the chunk
   * @returns {Array} Array containing batch details object
   * @private
   */
  buildBatchDetails(batchNumber, unitChunk) {
    return [
      {
        batch_number: batchNumber,
        sl_no: SL_NO,
        specs: SPECS,
        [UNIT_1]: unitChunk[UNIT_1_INDEX]?.toString() || '',
        [UNIT_2]: unitChunk[UNIT_2_INDEX]?.toString() || '',
        [UNIT_3]: unitChunk[UNIT_3_INDEX]?.toString() || '',
        [UNIT_4]: unitChunk[UNIT_4_INDEX]?.toString() || '',
        [UNIT_5]: unitChunk[UNIT_5_INDEX]?.toString() || ''
      }
    ];
  }

  /**
   * Builds unit details for a chunk of units
   * @description Creates unit details rows for all criteria and units in chunk
   * @param {Array} sortedSpecs - Array of sorted spec data objects
   * @param {Array<number>} unitChunk - Array of unit numbers in the chunk
   * @returns {Array} Array of unit detail rows
   * @private
   */
  buildUnitDetailsForChunk(sortedSpecs, unitChunk) {
    const unitDetails = [];
    const unitValueFields = [UNIT_1_VALUE, UNIT_2_VALUE, UNIT_3_VALUE, UNIT_4_VALUE, UNIT_5_VALUE];

    for (let index = ZERO; index < sortedSpecs.length; index++) {
      const specData = sortedSpecs[index];
      const unitRow = {
        s_no: index + 1,
        specs_value: specData.criteriaName || null,
        [UNIT_1_VALUE]: null,
        [UNIT_2_VALUE]: null,
        [UNIT_3_VALUE]: null,
        [UNIT_4_VALUE]: null,
        [UNIT_5_VALUE]: null
      };

      for (let idx = ZERO; idx < unitChunk.length; idx++) {
        const unitNum = unitChunk[idx];
        const unitSpecs = specData.units.get(unitNum);
        if (unitSpecs && unitSpecs.length > ZERO) {
          const firstSpec = unitSpecs[ZERO];
          const slug = firstSpec.eqms_verification_result_lk?.slug;
          const resultValue = this.convertToPassFail(slug);
          unitRow[unitValueFields[idx]] = resultValue;
        }
      }

      unitDetails.push(unitRow);
    }

    return unitDetails;
  }

  /**
   * Processes all chunks for a batch
   * @description Processes units in chunks and builds result objects
   * @param {number} batchNumber - Batch number
   * @param {Array} specResults - Array of spec result objects
   * @returns {Array} Array of chunk result objects
   * @private
   */
  processBatchChunks(batchNumber, specResults) {
    const uniqueUnits = this.getSortedUniqueUnits(specResults);
    const specsMap = this.buildSpecsMapForBatch(specResults);
    const sortedSpecs = Array.from(specsMap.values()).sort((a, b) => a.criteriaId - b.criteriaId);
    const chunkResults = [];

    for (let i = ZERO; i < uniqueUnits.length; i += CHUNK_SIZE) {
      const unitChunk = uniqueUnits.slice(i, i + CHUNK_SIZE);
      const batchDetails = this.buildBatchDetails(batchNumber, unitChunk);
      const unitDetails = this.buildUnitDetailsForChunk(sortedSpecs, unitChunk);

      chunkResults.push({
        batch_details: batchDetails,
        unit_details: unitDetails
      });
    }

    return chunkResults;
  }

  /**
   * Builds incoming inspection per batch five structure
   * @description Groups batch results by batch_number and units in sets of 5
   * @param {Array} batchResults - Array of batch result objects
   * @returns {Array} Array of batch groups with unit details in sets of 5
   * @private
   */
  buildIncomingInspectionPerBatchFive(batchResults) {
    const result = [];
    const batchMap = this.groupSpecsByBatchNumber(batchResults);

    for (const [batchNumber, specResults] of batchMap) {
      const chunkResults = this.processBatchChunks(batchNumber, specResults);
      result.push(...chunkResults);
    }

    return result;
  }

  /**
   * Fetches incoming inspection variables
   * @description Fetches inspection data and transforms it for API response
   * @param {Object} payload - The payload containing incoming inspection results ID
   * @param {number} payload.incomingInspectionResultsId - The incoming inspection results ID
   * @param {number} payload.tenantKey - The tenant key
   * @param {number} payload.organizationId - The organization ID
   * @param {string} correlationId - The correlation ID for tracking
   * @param {Object} db - The database connection object
   * @returns {Promise<Object>} Inspection data object
   * @author Auto-generated
   * @created 2025-12-08
   * @classification Confidential
   */
  async fetchIncomingInspectionVariables(payload, correlationId, db) {
    const commonLoggerObj = createCommonLoggerObj(
      correlationId,
      FETCH_INCOMING_INSPECTION_VARIABLES,
      MODULE_NAME,
      INFO
    );
    try {
      const messageObj = { process: FETCH, module: MODULE_NAME, type: SERVICE };
      commonLoggerObj.message = START(messageObj);
      const startLog = createLogMessageObj(commonLoggerObj);
      logger.info(startLog);

      // Fetch inspection data from repository
      const rawData = await recordGenerationRepository.findIncomingInspectionVariables(
        payload,
        correlationId,
        db
      );

      // Process batch results
      const processedData = rawData.map(record => {
        const hasBatchResults =
          record.eqms_incoming_inspection_batch_results &&
          record.eqms_incoming_inspection_batch_results.length > ZERO;

        const incomingInspectionPerBatchFive = hasBatchResults
          ? this.buildIncomingInspectionPerBatchFive(record.eqms_incoming_inspection_batch_results)
          : [];

        return {
          ...record,
          incoming_inspection_per_batch_five: incomingInspectionPerBatchFive
        };
      });

      // Transform processed data to API response format
      const response = RecordGenerationResponseDTO.getIncomingInspectionResponseDTO(processedData);

      // Return first element of the array
      const responseObject = response && response.length > ZERO ? response[ZERO] : {};

      commonLoggerObj.message = END(messageObj);
      const endLog = createLogMessageObj(commonLoggerObj);
      logger.info(endLog);
      return responseObject;
    } catch (error) {
      commonLoggerObj.type = ERROR;
      const errLog = createLogMessageObj(commonLoggerObj);
      logger.error(errLog);
      throw error;
    }
  }
}

export default new RecordGenerationService();
