
/**
 * Format angka ke format Rupiah Indonesia
 * @param {number} amount - Angka yang diformat
 * @returns {string} - Contoh: "Rp 2.500.000"
 */
export const formatCurrency = (amount) => {
  if (!amount && amount !== 0) return 'Rp 0';
  
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(amount);
};
