import React from 'react';
import { LayoutDashboard, Package, TrendingUp, AlertTriangle, Settings, LogOut, MessageSquare, X, Store } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { logout } from '../firebase';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function Sidebar({ isOpen, onClose }: SidebarProps) {
  const navClass = ({ isActive }: { isActive: boolean }) => 
    `flex items-center gap-3 px-4 py-3 rounded-xl transition-colors ${
      isActive ? 'bg-[#8b5a2b]/20 text-[#f4ebe1]' : 'text-[#d4c5b5] hover:bg-[#4a3b2c]'
    }`;

  return (
    <div className={`w-64 bg-[#2c241b] text-[#d4c5b5] h-screen flex flex-col fixed left-0 top-0 z-30 transition-transform duration-300 lg:translate-x-0 ${isOpen ? 'translate-x-0' : '-translate-x-full'} font-sans`}>
      <div className="p-6 flex items-center justify-between">
        <h1 className="text-2xl font-serif font-bold text-[#fcfbf9] flex items-center gap-2">
          <TrendingUp className="text-[#8b5a2b]" />
          RetailAI
        </h1>
        <button onClick={onClose} className="lg:hidden text-[#d4c5b5] hover:text-[#fcfbf9]">
          <X size={24} />
        </button>
      </div>
      
      <nav className="flex-1 px-4 space-y-2 mt-4 overflow-y-auto">
        <NavLink to="/" className={navClass} end onClick={onClose}>
          <Store size={20} />
          <span className="font-medium">Storefront</span>
        </NavLink>
        <NavLink to="/admin" className={navClass} end onClick={onClose}>
          <LayoutDashboard size={20} />
          <span className="font-medium">Dashboard</span>
        </NavLink>
        <NavLink to="/admin/inventory" className={navClass} onClick={onClose}>
          <Package size={20} />
          <span className="font-medium">Inventory</span>
        </NavLink>
        <NavLink to="/admin/predictions" className={navClass} onClick={onClose}>
          <TrendingUp size={20} />
          <span className="font-medium">Predictions</span>
        </NavLink>
        <NavLink to="/admin/alerts" className={navClass} onClick={onClose}>
          <AlertTriangle size={20} />
          <span className="font-medium">Alerts</span>
        </NavLink>
        <NavLink to="/admin/chat" className={navClass} onClick={onClose}>
          <MessageSquare size={20} />
          <span className="font-medium">AI Assistant</span>
        </NavLink>
      </nav>

      <div className="p-4 border-t border-[#4a3b2c]">
        <NavLink to="/admin/settings" className={navClass} onClick={onClose}>
          <Settings size={20} />
          <span className="font-medium">Settings</span>
        </NavLink>
        <button onClick={logout} className="w-full flex items-center gap-3 px-4 py-3 text-red-400 hover:bg-red-400/10 rounded-xl transition-colors mt-1">
          <LogOut size={20} />
          <span className="font-medium">Logout</span>
        </button>
      </div>
    </div>
  );
}
