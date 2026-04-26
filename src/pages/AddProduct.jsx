import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import { PlusCircle, ArrowLeft } from "lucide-react";
import { addProduct } from "../services/api";
import Spinner from "../components/Spinner";

const initialForm = { name: "", price: "", quantity: "" };

export default function AddProduct() {
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = "Product name is required";
    if (!form.price || isNaN(form.price) || Number(form.price) <= 0)
      e.price = "Enter a valid price greater than 0";
    if (!form.quantity || isNaN(form.quantity) || !Number.isInteger(Number(form.quantity)) || Number(form.quantity) < 0)
      e.quantity = "Enter a valid whole number quantity";
    return e;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
    if (errors[name]) setErrors((er) => ({ ...er, [name]: "" }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const e2 = validate();
    if (Object.keys(e2).length) return setErrors(e2);

    setLoading(true);
    try {
      await addProduct({ name: form.name.trim(), price: Number(form.price), quantity: Number(form.quantity) });
      toast.success("Product added successfully!");
      setForm(initialForm);
      navigate("/products");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to add product. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-lg mx-auto">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-1.5 text-slate-500 hover:text-slate-700 text-sm mb-6 transition-colors"
        >
          <ArrowLeft size={16} /> Back
        </button>

        <div className="card">
          <div className="mb-6">
            <h2 className="text-xl font-bold text-slate-900">Add New Product</h2>
            <p className="text-slate-500 text-sm mt-1">Fill in the details to add a product to your inventory.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5" noValidate>
            {/* Product Name */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Product Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="e.g. Wireless Mouse"
                className={`input-field ${errors.name ? "input-error" : ""}`}
              />
              {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
            </div>

            {/* Price */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Price (₹) <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                name="price"
                value={form.price}
                onChange={handleChange}
                placeholder="e.g. 499.99"
                min="0"
                step="0.01"
                className={`input-field ${errors.price ? "input-error" : ""}`}
              />
              {errors.price && <p className="text-red-500 text-xs mt-1">{errors.price}</p>}
            </div>

            {/* Quantity */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Quantity <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                name="quantity"
                value={form.quantity}
                onChange={handleChange}
                placeholder="e.g. 50"
                min="0"
                step="1"
                className={`input-field ${errors.quantity ? "input-error" : ""}`}
              />
              {errors.quantity && <p className="text-red-500 text-xs mt-1">{errors.quantity}</p>}
            </div>

            {/* Preview */}
            {form.name && form.price && form.quantity && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                className="bg-blue-50 rounded-xl p-4 text-sm"
              >
                <p className="font-medium text-blue-800 mb-1">Preview</p>
                <p className="text-blue-700">
                  <span className="font-semibold">{form.name}</span> — ₹{Number(form.price).toFixed(2)} × {form.quantity} units
                  = <span className="font-semibold">₹{(Number(form.price) * Number(form.quantity)).toFixed(2)}</span>
                </p>
              </motion.div>
            )}

            <div className="flex gap-3 pt-2">
              <button type="submit" disabled={loading} className="btn-primary flex-1 justify-center">
                {loading ? <Spinner size={16} /> : <PlusCircle size={16} />}
                {loading ? "Adding..." : "Add Product"}
              </button>
              <button
                type="button"
                onClick={() => { setForm(initialForm); setErrors({}); }}
                className="btn-secondary"
              >
                Reset
              </button>
            </div>
          </form>
        </div>
      </motion.div>
    </div>
  );
}
