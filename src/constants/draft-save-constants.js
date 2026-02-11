const draftSaveConstants = {
  MODULE_NAME: 'DRAFT_SAVE',
  ACTION: {
    AUDIT: {
      DRAFT_SAVE_UPSERT: 'Upsert draft draft form',
      DRAFT_SAVE_FETCH: 'Fetch draft save draft form',
      DRAFT_SAVE_FETCH_BY_CONTEXT: 'Fetch draft data by context'
    }
  },
  ERROR_MESSAGES: {
    FORM_ID_NOT_FOUND: 'Form ID not found for the menu',
    DRAFT_DATA_NOT_FOUND: 'No draft data found for the specified context'
  },
  CONTROLLER_NAMES: {
    UPSERT_DRAFT_SAVE: 'upsertDraftSave',
    GET_DRAFT_SAVE_DRAFT: 'getDraftSaveByUserId',
    GET_DRAFT_DATA_BY_CONTEXT: 'getDraftDataByContext'
  },
  SERVICE_NAMES: {
    UPSERT_DRAFT_SAVE: 'upsertDraftSave',
    FETCH_DRAFT_SAVE_DRAFT: 'fetchDraftSaveByUserId',
    FETCH_DRAFT_DATA_BY_CONTEXT: 'fetchDraftDataByContext'
  },
  REPO_NAMES: {
    FIND_DRAFT_SAVE_BY_CONTEX_ID: 'findDraftSaveByUserId',
    UPSERT_DRAFT_SAVE_DRAFT: 'upsertDraftSave',
    FETCH_CONTEXT_TYPE_BY_CONTEXT_SLUG: 'fetchContextTypeByContextSlug',
    FETCH_FORM_ID_BY_MENU_ID: 'fetchFormIdByMenuId',
    DELETE_DRAFT_DOCUMENTS: 'deleteDraftDocuments',
    INSERT_DRAFT_DOCUMENTS: 'insertDraftDocuments',
    FIND_DRAFT_DATA_BY_CONTEXT: 'findDraftDataByContext',
    DELETE_DRAFT_DATA_BY_CONTEXT: 'deleteDraftDataByContext'
  },
  MODELS: {
    FORM_DRAFTS: 'eqms_form_drafts',
    CONTEXT_TYPES: 'eqms_context_types',
    FORM_MENU_MAPPING: 'eqms_form_menu_mapping',
    DRAFT_SUPPORTING_DOCUMENTS: 'eqms_form_draft_supporting_files'
  },
  VALIDATION_FIELDS: {
    CONTEXT_SLUG: 'context_slug'
  },
  VALIDATION_MESSAGES: {
    CONTEXT_SLUG: {
      INVALID: 'context_slug_invalid',
      REQUIRED: 'context_slug_required'
    }
  },
  SUCCESS_MESSAGES: {
    DRAFT_DATA_FOUND: 'Draft data found successfully',
    DRAFT_DATA_NOT_FOUND: 'No draft data found'
  }
};

export default draftSaveConstants;
