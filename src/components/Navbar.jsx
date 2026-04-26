import React from "react";
import { useLocation } from "react-router-dom";
import { Menu, Bell, User } from "lucide-react";

const titles = {
  "/dashboard": "Dashboard",
  "/products": "Products",
  "/add-product": "Add Product",
  "/billing": "Billing",
};

export default function Navbar({ onMenuClick }) {
  const { pathname } = useLocation();
  const title = titles[pathname] || "BizTrack";

  return (
    <header className="bg-white border-b border-slate-100 px-4 md:px-6 py-4 flex items-center justify-between sticky top-0 z-10">
      <div className="flex items-center gap-3">
        <button
          onClick={onMenuClick}
          className="lg:hidden text-slate-500 hover:text-slate-700 p-1"
        >
          <Menu size={22} />
        </button>
        <h1 className="text-lg font-semibold text-slate-900">{title}</h1>
      </div>

      <div className="flex items-center gap-2">
        <button className="relative p-2 text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-xl transition-colors">
          <Bell size={18} />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-blue-500 rounded-full" />
        </button>
        <div className="flex items-center gap-2 pl-2 border-l border-slate-200">
          <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-blue-700 rounded-full flex items-center justify-center">
            <User size={14} className="text-white" />
          </div>
          <span className="text-sm font-medium text-slate-700 hidden sm:block">Admin</span>
        </div>
      </div>
    </header>
  );
}
