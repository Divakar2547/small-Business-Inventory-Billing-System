import React, { useEffect, useState } from "react";
import { Package, ShoppingCart, AlertTriangle, TrendingUp, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { getProducts } from "../services/api";
import { formatCurrency, getStockStatus } from "../utils/formatters";
import StatCard from "../components/StatCard";
import Spinner from "../components/Spinner";

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  show: (i) => ({ opacity: 1, y: 0, transition: { delay: i * 0.08, duration: 0.4 } }),
};

export default function Dashboard() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getProducts()
      .then((res) => setProducts(res.data))
      .catch(() => setProducts([]))
      .finally(() => setLoading(false));
  }, []);

  const totalProducts = products.length;
  const lowStock = products.filter((p) => p.quantity <= 5).length;
  const totalValue = products.reduce((sum, p) => sum + p.price * p.quantity, 0);

  const stats = [
    { icon: Package, label: "Total Products", value: totalProducts, color: "blue", sub: "In inventory" },
    { icon: TrendingUp, label: "Inventory Value", value: formatCurrency(totalValue), color: "green", sub: "Estimated worth" },
    { icon: AlertTriangle, label: "Low Stock", value: lowStock, color: "amber", sub: "Items ≤ 5 units" },
    { icon: ShoppingCart, label: "Ready to Bill", value: totalProducts - lowStock, color: "blue", sub: "Sufficient stock" },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Welcome back, Admin 👋</h2>
        <p className="text-slate-500 text-sm mt-1">Here's what's happening with your inventory today.</p>
      </div>

      {/* Stat Cards */}
      {loading ? (
        <div className="flex justify-center py-12">
          <Spinner size={32} />
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {stats.map((s, i) => (
            <motion.div key={s.label} custom={i} initial="hidden" animate="show" variants={fadeUp}>
              <StatCard {...s} />
            </motion.div>
          ))}
        </div>
      )}

      {/* Recent Products */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}>
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-slate-900">Recent Products</h3>
            <Link to="/products" className="text-blue-600 text-sm font-medium flex items-center gap-1 hover:gap-2 transition-all">
              View all <ArrowRight size={14} />
            </Link>
          </div>

          {loading ? (
            <div className="flex justify-center py-8"><Spinner /></div>
          ) : products.length === 0 ? (
            <p className="text-slate-400 text-sm text-center py-8">No products yet. Add your first product!</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-100">
                    <th className="text-left py-2 px-3 text-slate-500 font-medium">Product</th>
                    <th className="text-right py-2 px-3 text-slate-500 font-medium">Price</th>
                    <th className="text-right py-2 px-3 text-slate-500 font-medium">Qty</th>
                    <th className="text-right py-2 px-3 text-slate-500 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {products.slice(0, 5).map((p) => (
                    <tr key={p._id || p.id} className="border-b border-slate-50 hover:bg-slate-50 transition-colors">
                      <td className="py-3 px-3 font-medium text-slate-800">{p.name}</td>
                      <td className="py-3 px-3 text-right text-slate-600">{formatCurrency(p.price)}</td>
                      <td className="py-3 px-3 text-right text-slate-600">{p.quantity}</td>
                      <td className="py-3 px-3 text-right">
                        {(() => { const s = getStockStatus(p.quantity); return (
                          <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${s.color}`}>
                            {s.label}
                          </span>
                        ); })()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </motion.div>

      {/* Quick Actions */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }}>
        <div className="card">
          <h3 className="font-semibold text-slate-900 mb-4">Quick Actions</h3>
          <div className="flex flex-wrap gap-3">
            <Link to="/add-product" className="btn-primary text-sm">
              <Package size={16} /> Add Product
            </Link>
            <Link to="/billing" className="btn-secondary text-sm">
              <ShoppingCart size={16} /> Create Invoice
            </Link>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
