import { DateTime } from 'luxon';

const dateTimeConversion = () => {
  return DateTime.utc().toFormat('yyyy-MM-dd HH:mm:ss');
};

const dateTimeFormatter = dateValue => {
  return DateTime.fromISO(dateValue, { zone: 'utc' }).toFormat('dd-MM-yyyy HH:mm:ss');
};

export default {
  dateTimeConversion,
  dateTimeFormatter
};
