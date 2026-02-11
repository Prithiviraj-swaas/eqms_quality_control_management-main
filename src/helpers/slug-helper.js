/*Classification: Confidential */

export const slugify = (text, correlationId) => {
  const processedData = text
    .toString()
    .toLowerCase()
    .replace(/[^a-zA-Z0-9 ]/g, '')
    .replace(/ /g, '_');

  return processedData;
};
export default slugify;
