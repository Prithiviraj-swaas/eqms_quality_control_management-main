/**
 *Classification : Confidential
 **/
export default {
  MODULE_NAME: 'EQMS-QUALITY-CONTROL-MANAGEMENT',
  BASE_REPO_DAL: {
    REPO: {
      CREATE_MANY_RECORD: 'createRecord',
      FETCH_RECORD: 'fetchRecord',
      FETCH_ID_USING_SLUG: 'fetchIdUsingSlug',
      UPDATE_RECORD: 'updateRecord',
      UPDATE_MANY_RECORD: 'updateManyRecord',
      UPDATE_RECORD_WITHOUT_TRANSACTION:'updateRecordWithoutTransaction',
      FETCH_MAX_REF_ID_TO_INSERT_NEW_RECORD: 'fetchMaxRefIdToInsertNewRecord',
      ITERATIVE_UPDATE_MULTI_RECORDS:'iterativeUpdateMultiRecords'
    },
    DAL: {
      MAIN_TABLE_INSERT: 'mainTableInsert',
      HISTORY_TABLE_INSERT: 'historyTableInsert',
      FETCH_RECORD: 'fetchRecord',
      MAIN_TABLE_UPDATE: 'mainTableUpdate',
      HISTORY_TABLE_UPDATE: 'historyTableUpdate',
      MAIN_TABLE_DELETE: 'mainTableDelete',
      FETCH_MAX_REF_ID_TO_INSERT_NEW_RECORD_DAL: 'fetchMaxRefIdToInsertNewRecordDal'
    },
  },
};