export const fetchCacheKey = async (prefixKey, tenantKey, suffixKey) => {
  try {
    const cacheKey = `${prefixKey}${tenantKey}${suffixKey}`;
    return cacheKey;
  }
  catch (error) {
    const err = error;
    throw err;

  }
};