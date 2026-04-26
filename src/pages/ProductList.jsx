import React, { useEffect, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import toast from "react-hot-toast";
import { Search, Trash2, PlusCircle, Package, RefreshCw } from "lucide-react";
import { getProducts, deleteProduct } from "../services/api";
import { formatCurrency, getStockStatus } from "../utils/formatters";
import Spinner from "../components/Spinner";
import EmptyState from "../components/EmptyState";
import Modal from "../components/Modal";

export default function ProductList() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all"); // all | low | in
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchProducts = useCallback(() => {
    setLoading(true);
    getProducts()
      .then((res) => setProducts(res.data))
      .catch(() => toast.error("Failed to load products"))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => { fetchProducts(); }, [fetchProducts]);

  const filtered = products.filter((p) => {
    const matchSearch = p.name.toLowerCase().includes(search.toLowerCase());
    const matchFilter =
      filter === "all" ||
      (filter === "low" && p.quantity <= 5) ||
      (filter === "in" && p.quantity > 5);
    return matchSearch && matchFilter;
  });

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteProduct(deleteTarget._id || deleteTarget.id);
      setProducts((prev) => prev.filter((p) => (p._id || p.id) !== (deleteTarget._id || deleteTarget.id)));
      toast.success(`"${deleteTarget.name}" deleted`);
      setDeleteTarget(null);
    } catch {
      toast.error("Failed to delete product");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
        <div className="flex flex-col sm:flex-row gap-3 flex-1 w-full sm:w-auto">
          {/* Search */}
          <div className="relative flex-1 max-w-sm">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search products..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="input-field pl-9"
            />
          </div>

          {/* Filter */}
          <div className="flex gap-1 bg-slate-100 p-1 rounded-xl">
            {[["all", "All"], ["in", "In Stock"], ["low", "Low Stock"]].map(([val, label]) => (
              <button
                key={val}
                onClick={() => setFilter(val)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  filter === val ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-700"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex gap-2">
          <button onClick={fetchProducts} className="btn-secondary text-sm">
            <RefreshCw size={14} /> Refresh
          </button>
          <Link to="/add-product" className="btn-primary text-sm">
            <PlusCircle size={14} /> Add Product
          </Link>
        </div>
      </div>

      {/* Table Card */}
      <div className="card p-0 overflow-hidden">
        {loading ? (
          <div className="flex justify-center py-16"><Spinner size={28} /></div>
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={Package}
            title={search ? "No products match your search" : "No products found"}
            description={search ? "Try a different search term or clear filters." : "Add your first product to get started."}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 border-b border-slate-100">
                <tr>
                  <th className="text-left py-3 px-5 text-slate-500 font-medium">#</th>
                  <th className="text-left py-3 px-5 text-slate-500 font-medium">Product Name</th>
                  <th className="text-right py-3 px-5 text-slate-500 font-medium">Price</th>
                  <th className="text-right py-3 px-5 text-slate-500 font-medium">Quantity</th>
                  <th className="text-right py-3 px-5 text-slate-500 font-medium">Status</th>
                  <th className="text-right py-3 px-5 text-slate-500 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                <AnimatePresence>
                  {filtered.map((p, i) => (
                    <motion.tr
                      key={p._id || p.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0, x: -20 }}
                      transition={{ delay: i * 0.03 }}
                      className="border-b border-slate-50 hover:bg-slate-50 transition-colors"
                    >
                      <td className="py-3.5 px-5 text-slate-400">{i + 1}</td>
                      <td className="py-3.5 px-5 font-medium text-slate-800">{p.name}</td>
                      <td className="py-3.5 px-5 text-right text-slate-600">{formatCurrency(p.price)}</td>
                      <td className="py-3.5 px-5 text-right text-slate-600">{p.quantity}</td>
                      <td className="py-3.5 px-5 text-right">
                        {(() => { const s = getStockStatus(p.quantity); return (
                          <span className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium ${s.color}`}>
                            {s.label}
                          </span>
                        ); })()}
                      </td>
                      <td className="py-3.5 px-5 text-right">
                        <button
                          onClick={() => setDeleteTarget(p)}
                          className="btn-danger"
                        >
                          <Trash2 size={13} /> Delete
                        </button>
                      </td>
                    </motion.tr>
                  ))}
                </AnimatePresence>
              </tbody>
            </table>
          </div>
        )}

        {/* Footer count */}
        {!loading && filtered.length > 0 && (
          <div className="px-5 py-3 border-t border-slate-100 text-xs text-slate-400">
            Showing {filtered.length} of {products.length} products
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      <Modal open={!!deleteTarget} onClose={() => setDeleteTarget(null)} title="Delete Product">
        <p className="text-slate-600 text-sm mb-5">
          Are you sure you want to delete{" "}
          <span className="font-semibold text-slate-900">"{deleteTarget?.name}"</span>?
          This action cannot be undone.
        </p>
        <div className="flex gap-3 justify-end">
          <button onClick={() => setDeleteTarget(null)} className="btn-secondary">Cancel</button>
          <button
            onClick={handleDelete}
            disabled={deleting}
            className="bg-red-600 hover:bg-red-700 text-white font-medium px-4 py-2 rounded-xl transition-all flex items-center gap-2 disabled:opacity-50"
          >
            {deleting ? <Spinner size={14} /> : <Trash2 size={14} />}
            {deleting ? "Deleting..." : "Delete"}
          </button>
        </div>
      </Modal>
    </div>
  );
}
