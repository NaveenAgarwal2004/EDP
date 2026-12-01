/**
 * Format a number as an Indian Rupee string (e.g. ₹250, ₹1,500)
 */
export const formatPrice = (price: number | string | undefined | null): string => {
  if (price === undefined || price === null || price === '') return '₹0';
  const num = typeof price === 'string' ? parseFloat(price) : price;
  if (isNaN(num)) return '₹0';

  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(num);
};

export default formatPrice;
