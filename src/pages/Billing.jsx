import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import toast from "react-hot-toast";
import { ShoppingCart, Plus, Trash2, Printer, RotateCcw } from "lucide-react";
import { getProducts } from "../services/api";
import { formatCurrency, formatDate, getStockStatus } from "../utils/formatters";
import Spinner from "../components/Spinner";
import EmptyState from "../components/EmptyState";

// Generate a simple invoice number
const genInvoiceNo = () => `INV-${Date.now().toString().slice(-6)}`;

export default function Billing() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedId, setSelectedId] = useState("");
  const [qty, setQty] = useState(1);
  const [cart, setCart] = useState([]);
  const [customerName, setCustomerName] = useState("");
  const [invoiceNo] = useState(genInvoiceNo);

  useEffect(() => {
    getProducts()
      .then((res) => setProducts(res.data))
      .catch(() => toast.error("Failed to load products"))
      .finally(() => setLoading(false));
  }, []);

  const selectedProduct = products.find((p) => (p._id || p.id) === selectedId);

  const addToCart = () => {
    if (!selectedProduct) return toast.error("Please select a product");
    if (qty < 1) return toast.error("Quantity must be at least 1");
    if (qty > selectedProduct.quantity)
      return toast.error(`Only ${selectedProduct.quantity} units available`);

    setCart((prev) => {
      const existing = prev.find((i) => i.id === selectedId);
      if (existing) {
        const newQty = existing.qty + qty;
        if (newQty > selectedProduct.quantity) {
          toast.error(`Cannot exceed available stock (${selectedProduct.quantity})`);
          return prev;
        }
        return prev.map((i) => (i.id === selectedId ? { ...i, qty: newQty } : i));
      }
      return [
        ...prev,
        { id: selectedId, name: selectedProduct.name, price: selectedProduct.price, qty },
      ];
    });

    toast.success(`${selectedProduct.name} added to invoice`);
    setSelectedId("");
    setQty(1);
  };

  const removeFromCart = (id) => setCart((prev) => prev.filter((i) => i.id !== id));

  const updateQty = (id, newQty) => {
    const product = products.find((p) => (p._id || p.id) === id);
    if (newQty < 1) return;
    if (product && newQty > product.quantity)
      return toast.error(`Max available: ${product.quantity}`);
    setCart((prev) => prev.map((i) => (i.id === id ? { ...i, qty: newQty } : i)));
  };

  const subtotal = cart.reduce((sum, i) => sum + i.price * i.qty, 0);
  const tax = subtotal * 0.18; // 18% GST
  const total = subtotal + tax;

  const handlePrint = () => {
    if (cart.length === 0) return toast.error("Add items to the invoice first");
    window.print();
  };

  const clearInvoice = () => {
    setCart([]);
    setCustomerName("");
    toast.success("Invoice cleared");
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-5 gap-6">
      {/* ── Left: Item Selector (hidden on print) ── */}
      <div className="xl:col-span-2 space-y-4 no-print">
        <div className="card">
          <h3 className="font-semibold text-slate-900 mb-4">Add Items</h3>

          {/* Customer Name */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Customer Name
            </label>
            <input
              type="text"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="Enter customer name"
              className="input-field"
            />
          </div>

          {/* Product Select */}
          <div className="mb-3">
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Select Product
            </label>
            {loading ? (
              <div className="flex justify-center py-4">
                <Spinner />
              </div>
            ) : (
              <select
                value={selectedId}
                onChange={(e) => setSelectedId(e.target.value)}
                className="input-field"
              >
                <option value="">-- Choose a product --</option>
                {products
                  .filter((p) => p.quantity > 0)
                  .map((p) => {
                    const { label } = getStockStatus(p.quantity);
                    return (
                      <option key={p._id || p.id} value={p._id || p.id}>
                        {p.name} — {formatCurrency(p.price)} ({p.quantity} left · {label})
                      </option>
                    );
                  })}
              </select>
            )}
          </div>

          {/* Quantity */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Quantity</label>
            <input
              type="number"
              value={qty}
              onChange={(e) => setQty(Number(e.target.value))}
              min="1"
              max={selectedProduct?.quantity || 999}
              className="input-field"
            />
          </div>

          {/* Selected product preview */}
          {selectedProduct && (
            <motion.div
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-blue-50 rounded-xl p-3 text-sm mb-4"
            >
              <p className="text-blue-800 font-medium">{selectedProduct.name}</p>
              <p className="text-blue-600">
                {formatCurrency(selectedProduct.price)} × {qty} ={" "}
                <span className="font-semibold">
                  {formatCurrency(selectedProduct.price * qty)}
                </span>
              </p>
            </motion.div>
          )}

          <button onClick={addToCart} className="btn-primary w-full justify-center">
            <Plus size={16} /> Add to Invoice
          </button>
        </div>

        {/* Cart summary chip */}
        {cart.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="card bg-blue-600 border-blue-600 text-white"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-blue-100 text-xs font-medium">Invoice Total</p>
                <p className="text-2xl font-bold">{formatCurrency(total)}</p>
                <p className="text-blue-200 text-xs mt-0.5">
                  {cart.length} item{cart.length > 1 ? "s" : ""} · incl. 18% GST
                </p>
              </div>
              <ShoppingCart size={32} className="text-blue-300" />
            </div>
          </motion.div>
        )}
      </div>

      {/* ── Right: Invoice Preview (print-area) ── */}
      <div className="xl:col-span-3 print-area">
        <div className="card">
          {/* Invoice Header */}
          <div className="flex items-start justify-between mb-5 pb-4 border-b border-slate-100">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <div className="w-7 h-7 bg-blue-600 rounded-lg flex items-center justify-center">
                  <span className="text-white text-xs font-bold">B</span>
                </div>
                <span className="font-bold text-slate-900 text-lg">BizTrack</span>
              </div>
              <p className="text-slate-500 text-xs">Small Business Inventory & Billing</p>
            </div>
            <div className="text-right">
              <p className="font-semibold text-slate-800 text-sm">{invoiceNo}</p>
              <p className="text-slate-400 text-xs mt-0.5">{formatDate()}</p>
              {customerName && (
                <p className="text-slate-600 text-xs mt-1">
                  Bill to: <span className="font-medium">{customerName}</span>
                </p>
              )}
            </div>
          </div>

          {/* Cart Items */}
          {cart.length === 0 ? (
            <EmptyState
              icon={ShoppingCart}
              title="No items added"
              description="Select products from the left panel to build your invoice."
            />
          ) : (
            <>
              <div className="overflow-x-auto mb-4">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-slate-100">
                      <th className="text-left py-2 text-slate-500 font-medium">Item</th>
                      <th className="text-right py-2 text-slate-500 font-medium">Rate</th>
                      <th className="text-right py-2 text-slate-500 font-medium">Qty</th>
                      <th className="text-right py-2 text-slate-500 font-medium">Amount</th>
                      <th className="py-2 no-print"></th>
                    </tr>
                  </thead>
                  <tbody>
                    <AnimatePresence>
                      {cart.map((item, i) => (
                        <motion.tr
                          key={item.id}
                          initial={{ opacity: 0, x: 20 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: -20 }}
                          transition={{ delay: i * 0.04 }}
                          className="border-b border-slate-50"
                        >
                          <td className="py-3 font-medium text-slate-800">{item.name}</td>
                          <td className="py-3 text-right text-slate-600">
                            {formatCurrency(item.price)}
                          </td>
                          <td className="py-3 text-right">
                            <input
                              type="number"
                              value={item.qty}
                              onChange={(e) => updateQty(item.id, Number(e.target.value))}
                              min="1"
                              className="w-16 text-center border border-slate-200 rounded-lg px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 no-print"
                            />
                            {/* Print-only qty display */}
                            <span className="hidden print:inline">{item.qty}</span>
                          </td>
                          <td className="py-3 text-right font-medium text-slate-800">
                            {formatCurrency(item.price * item.qty)}
                          </td>
                          <td className="py-3 text-right no-print">
                            <button
                              onClick={() => removeFromCart(item.id)}
                              className="text-red-400 hover:text-red-600 p-1 rounded-lg hover:bg-red-50 transition-colors"
                            >
                              <Trash2 size={14} />
                            </button>
                          </td>
                        </motion.tr>
                      ))}
                    </AnimatePresence>
                  </tbody>
                </table>
              </div>

              {/* Totals */}
              <div className="bg-slate-50 rounded-xl p-4 space-y-2 text-sm mb-5">
                <div className="flex justify-between text-slate-600">
                  <span>Subtotal</span>
                  <span>{formatCurrency(subtotal)}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>GST (18%)</span>
                  <span>{formatCurrency(tax)}</span>
                </div>
                <div className="flex justify-between font-bold text-slate-900 text-base pt-2 border-t border-slate-200">
                  <span>Total Payable</span>
                  <span>{formatCurrency(total)}</span>
                </div>
              </div>

              {/* Footer note */}
              <p className="text-xs text-slate-400 text-center mb-5">
                Thank you for your business! · Generated by BizTrack
              </p>

              {/* Actions (hidden on print) */}
              <div className="flex gap-3 no-print">
                <button onClick={handlePrint} className="btn-primary flex-1 justify-center">
                  <Printer size={16} /> Print Invoice
                </button>
                <button onClick={clearInvoice} className="btn-secondary">
                  <RotateCcw size={16} /> Clear
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
