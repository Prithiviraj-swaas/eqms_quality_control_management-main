export default {
  FIELDS: {
    HEADERS: {
      TENANT_KEY: 'tenant_key',

    },
    COOKIE: { REFRESH_TOKEN: 'refreshToken' },
    BODY: {
      USERNAME: 'username',
      PASSWORD: 'password',
    },
  },
  ERROR_MESSAGES: {
    USER_ID_EMPTY: 'user id required',
    USER_ID_INVALID: 'invalid user id',
    TENANT_KEY_EMPTY: 'tenant key required',
    TENANT_KEY_INVALID: 'invalid tenant key',
    COMPANY_ID_EMPTY: 'company id required',
    COMPANY_ID_INVALID: 'invalid company id',
    USERNAME_EMPTY: 'username required',
    PASSWORD_EMPTY: 'password required',
    REFRESH_TOKEN_NOT_FOUND: 'refresh token not found',
  },
};
