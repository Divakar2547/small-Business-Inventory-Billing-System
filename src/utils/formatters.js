// Currency formatter (INR)
export const formatCurrency = (amount) =>
  `₹${Number(amount).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

// Date formatter
export const formatDate = (date = new Date()) =>
  new Date(date).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });

// Stock status helper
export const getStockStatus = (qty) => {
  if (qty === 0) return { label: "Out of Stock", color: "bg-red-50 text-red-700" };
  if (qty <= 5) return { label: "Low Stock", color: "bg-amber-50 text-amber-700" };
  return { label: "In Stock", color: "bg-green-50 text-green-700" };
};
