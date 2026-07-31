import React, { useState, useEffect, useRef } from 'react';
import { Bell, Search, UserCircle, Package, AlertTriangle, Menu } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase';
import { useNavigate } from 'react-router-dom';

interface Product {
  id: string;
  name: string;
  category: string;
  current_stock: number;
  reorder_level: number;
  sales?: number;
}

interface HeaderProps {
  onMenuClick?: () => void;
}

export default function Header({ onMenuClick }: HeaderProps) {
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearch, setShowSearch] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [products, setProducts] = useState<Product[]>([]);
  const searchRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!currentUser) return;
    const q = query(collection(db, 'products'), where('userId', '==', currentUser.uid));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const productsData: Product[] = [];
      snapshot.forEach((doc) => {
        productsData.push({ id: doc.id, ...doc.data() } as Product);
      });
      setProducts(productsData);
    });
    return () => unsubscribe();
  }, [currentUser]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowSearch(false);
      }
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setShowNotifications(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const searchResults = products.filter(p => 
    p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    p.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const lowStockAlerts = products.filter(p => p.current_stock <= p.reorder_level);

  return (
    <header className="h-20 bg-[#fcfbf9] border-b border-[#e6d5c3] flex items-center justify-between px-4 sm:px-8 sticky top-0 z-10 font-sans">
      <div className="flex items-center gap-4 flex-1">
        <button 
          onClick={onMenuClick}
          className="lg:hidden p-2 text-[#6b5b4b] hover:text-[#2c241b] hover:bg-[#f4ebe1] rounded-lg transition-colors"
        >
          <Menu size={24} />
        </button>
        
        <div className="relative flex-1 max-w-md hidden sm:block" ref={searchRef}>
          <div className="flex items-center gap-4 bg-[#f4ebe1] px-4 py-2.5 rounded-xl w-full focus-within:ring-2 focus-within:ring-[#8b5a2b] transition-all">
            <Search className="text-[#6b5b4b]" size={20} />
            <input 
              type="text" 
              placeholder="Search inventory..." 
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setShowSearch(true);
              }}
              onFocus={() => setShowSearch(true)}
              className="bg-transparent border-none outline-none w-full text-sm placeholder:text-[#6b5b4b] text-[#2c241b]"
            />
          </div>

          {showSearch && searchQuery && (
            <div className="absolute top-full left-0 mt-2 w-full bg-[#fcfbf9] border border-[#e6d5c3] rounded-xl shadow-xl py-2 z-50 max-h-96 overflow-y-auto">
              {searchResults.length > 0 ? (
                searchResults.map(product => (
                  <div 
                    key={product.id} 
                    onClick={() => {
                      navigate('/admin/inventory');
                      setShowSearch(false);
                      setSearchQuery('');
                    }}
                    className="px-4 py-3 hover:bg-[#f4ebe1] cursor-pointer flex items-center gap-3 border-b border-[#f4ebe1] last:border-0"
                  >
                    <div className="w-8 h-8 rounded-lg bg-[#8b5a2b]/10 text-[#8b5a2b] flex items-center justify-center">
                      <Package size={16} />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-[#2c241b]">{product.name}</p>
                      <p className="text-xs text-[#6b5b4b]">{product.category} • Stock: {product.current_stock}</p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="px-4 py-3 text-sm text-[#6b5b4b] text-center">
                  No products found matching "{searchQuery}"
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center gap-4 sm:gap-6">
        <div className="relative" ref={notifRef}>
          <button 
            onClick={() => setShowNotifications(!showNotifications)}
            className="relative p-2 text-[#6b5b4b] hover:text-[#2c241b] transition-colors"
          >
            <Bell size={24} />
            {lowStockAlerts.length > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-[#fcfbf9]"></span>
            )}
          </button>

          {showNotifications && (
            <div className="absolute top-full right-0 mt-2 w-80 bg-[#fcfbf9] border border-[#e6d5c3] rounded-xl shadow-xl py-2 z-50 max-h-96 overflow-y-auto">
              <div className="px-4 py-2 border-b border-[#e6d5c3]">
                <h3 className="text-sm font-bold text-[#2c241b]">Notifications</h3>
              </div>
              {lowStockAlerts.length > 0 ? (
                lowStockAlerts.map(alert => (
                  <div 
                    key={alert.id}
                    onClick={() => {
                      navigate('/admin/alerts');
                      setShowNotifications(false);
                    }}
                    className="px-4 py-3 hover:bg-[#f4ebe1] cursor-pointer flex items-start gap-3 border-b border-[#f4ebe1] last:border-0"
                  >
                    <div className="w-8 h-8 rounded-lg bg-red-50 text-red-600 flex items-center justify-center shrink-0 mt-0.5">
                      <AlertTriangle size={16} />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-[#2c241b]">Low Stock: {alert.name}</p>
                      <p className="text-xs text-[#6b5b4b] mt-0.5">Current stock ({alert.current_stock}) is below reorder level ({alert.reorder_level}).</p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="px-4 py-6 text-sm text-[#6b5b4b] text-center">
                  You're all caught up!
                </div>
              )}
            </div>
          )}
        </div>

        <div className="flex items-center gap-3 pl-4 sm:pl-6 border-l border-[#e6d5c3]">
          <div className="text-right hidden md:block">
            <p className="text-sm font-semibold text-[#2c241b]">{currentUser?.displayName || 'User'}</p>
            <p className="text-xs text-[#6b5b4b]">{currentUser?.email || 'Retail Manager'}</p>
          </div>
          {currentUser?.photoURL ? (
            <img src={currentUser.photoURL} alt="Profile" className="w-10 h-10 rounded-full border border-[#e6d5c3]" referrerPolicy="no-referrer" />
          ) : (
            <UserCircle size={40} className="text-[#8b5a2b]" />
          )}
        </div>
      </div>
    </header>
  );
}
