/**
 * Potong teks jika terlalu panjang
 * @param {string} text - Teks yang akan dipotong
 * @param {number} maxLength - Panjang maksimal
 * @returns {string} - Teks yang sudah dipotong + "..."
 */
export const truncateText = (text, maxLength = 100) => {
  if (!text) return '';
  if (text.length <= maxLength) return text;
  
  return text.substring(0, maxLength) + '...';
};

/**
 * Potong teks per kata (tidak memotong di tengah kata)
 */
export const truncateTextByWord = (text, maxLength = 100) => {
  if (!text) return '';
  if (text.length <= maxLength) return text;
  
  let truncated = text.substring(0, maxLength);
  truncated = truncated.substring(0, Math.min(truncated.length, truncated.lastIndexOf(' ')));
  
  return truncated + '...';
};