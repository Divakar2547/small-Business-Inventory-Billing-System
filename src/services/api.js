import axios from "axios";

const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || "http://localhost:5000",
  timeout: 10000,
  headers: { "Content-Type": "application/json" },
});

export const getProducts = () => api.get("/products");
export const addProduct = (data) => api.post("/add-product", data);
export const deleteProduct = (id) => api.delete(`/delete-product/${id}`);

export default api;
