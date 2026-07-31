import React, { useEffect, useRef, useState } from 'react';
import { collection, onSnapshot, query, where, doc, updateDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from '../contexts/AuthContext';
import { MoreHorizontal, ArrowUpRight, ArrowDownRight, Plus, Minus } from 'lucide-react';
import gsap from 'gsap';
import ActionModal from './ActionModal';

interface Product {
  id: string;
  name: string;
  category: string;
  current_stock: number;
  reorder_level: number;
  unit_price: number;
  sales?: number;
  lastRestockedAt?: string;
  lastEmptyAt?: string;
}

export default function InventoryTable() {
  const tableRef = useRef<HTMLDivElement>(null);
  const { currentUser } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalType, setModalType] = useState<'restock' | 'sell'>('restock');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  useEffect(() => {
    if (tableRef.current) {
      gsap.fromTo(
        tableRef.current,
        { opacity: 0, y: 30 },
        { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out', delay: 0.6 }
      );
    }
  }, []);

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

  const handleGenerateReport = () => {
    const csvContent = "data:text/csv;charset=utf-8," 
      + "Product Name,Category,Current Stock,Reorder Level,Unit Price,Total Sales,Status\n"
      + products.map(p => {
          const status = p.current_stock < p.reorder_level ? 'Low Stock' : p.current_stock > p.reorder_level * 3 ? 'Overstocked' : 'Optimal';
          return `${p.name},${p.category},${p.current_stock},${p.reorder_level},${p.unit_price},${p.sales || 0},${status}`;
        }).join("\n");
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "inventory_detailed_report.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const calculateReorderLevel = (product: Product, newStock: number, newSales: number, newLastRestockedAt?: string, newLastEmptyAt?: string) => {
    const now = new Date();
    // @ts-ignore - createdAt might not be on the interface but exists in DB
    const restockedAt = newLastRestockedAt ? new Date(newLastRestockedAt) : (product.lastRestockedAt ? new Date(product.lastRestockedAt) : (product.createdAt ? new Date(product.createdAt) : now));
    
    let daysActive = (now.getTime() - restockedAt.getTime()) / (1000 * 3600 * 24);
    
    const emptyAtStr = newLastEmptyAt || product.lastEmptyAt;
    if (emptyAtStr) {
      const emptyAt = new Date(emptyAtStr);
      if (emptyAt > restockedAt) {
        daysActive = (emptyAt.getTime() - restockedAt.getTime()) / (1000 * 3600 * 24);
      }
    }
    
    daysActive = Math.max(daysActive, 1);
    
    const dailySalesRate = newSales / daysActive;
    const leadTimeDays = 7;
    const safetyStock = dailySalesRate * 3;
    
    let newReorderLevel = Math.ceil((dailySalesRate * leadTimeDays) + safetyStock);
    
    if (newSales === 0) {
      newReorderLevel = Math.max(5, Math.ceil(newStock * 0.2));
    }
    
    return newReorderLevel;
  };

  const handleRestock = (product: Product) => {
    setSelectedProduct(product);
    setModalType('restock');
    setModalOpen(true);
  };

  const handleSell = (product: Product) => {
    setSelectedProduct(product);
    setModalType('sell');
    setModalOpen(true);
  };

  const handleConfirmAction = async (qty: number) => {
    if (!selectedProduct) return;
    
    if (modalType === 'restock') {
      const newStock = selectedProduct.current_stock + qty;
      const now = new Date().toISOString();
      const newReorderLevel = calculateReorderLevel(selectedProduct, newStock, selectedProduct.sales || 0, now, undefined);

      try {
        await updateDoc(doc(db, 'products', selectedProduct.id), {
          current_stock: newStock,
          lastRestockedAt: now,
          reorder_level: newReorderLevel,
          sales: selectedProduct.sales || 0
        });
      } catch (error) {
        console.error("Error restocking product:", error);
      }
    } else {
      const actualQty = Math.min(qty, selectedProduct.current_stock);
      if (actualQty <= 0) return;

      const newStock = selectedProduct.current_stock - actualQty;
      const newSales = (selectedProduct.sales || 0) + actualQty;
      const now = new Date().toISOString();
      const newLastEmptyAt = newStock === 0 ? now : undefined;
      
      const newReorderLevel = calculateReorderLevel(selectedProduct, newStock, newSales, undefined, newLastEmptyAt);

      try {
        await updateDoc(doc(db, 'products', selectedProduct.id), {
          current_stock: newStock,
          sales: newSales,
          reorder_level: newReorderLevel,
          ...(newLastEmptyAt ? { lastEmptyAt: newLastEmptyAt } : {})
        });
      } catch (error) {
        console.error("Error selling product:", error);
      }
    }
  };

  return (
    <>
      <div ref={tableRef} className="bg-white rounded-2xl shadow-sm border border-[#e6d5c3] overflow-hidden">
        <div className="p-6 border-b border-[#e6d5c3] flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h2 className="text-lg font-serif font-bold text-[#2c241b]">Inventory Status</h2>
            <p className="text-sm text-[#6b5b4b]">Real-time stock levels and AI recommendations</p>
          </div>
          <button 
            onClick={handleGenerateReport}
            className="bg-[#2c241b] hover:bg-[#4a3b2c] text-[#fcfbf9] px-4 py-2 rounded-xl text-sm font-medium transition-colors shadow-sm shadow-[#2c241b]/20 shrink-0"
          >
            Generate Report
          </button>
        </div>
      
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left text-[#6b5b4b] whitespace-nowrap">
          <thead className="text-xs text-[#2c241b] uppercase bg-[#f4ebe1] border-b border-[#e6d5c3]">
            <tr>
              <th scope="col" className="px-6 py-4 font-semibold">Product Name</th>
              <th scope="col" className="px-6 py-4 font-semibold">Category</th>
              <th scope="col" className="px-6 py-4 font-semibold">Current Stock</th>
              <th scope="col" className="px-6 py-4 font-semibold">Reorder Level</th>
              <th scope="col" className="px-6 py-4 font-semibold">Unit Price</th>
              <th scope="col" className="px-6 py-4 font-semibold">Status</th>
              <th scope="col" className="px-6 py-4 font-semibold text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {products.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-6 py-8 text-center text-[#6b5b4b]">
                  No products found. Add items in the Inventory tab.
                </td>
              </tr>
            ) : products.map((product) => (
              <tr key={product.id} className="bg-white border-b border-[#f4ebe1] hover:bg-[#f4ebe1]/50 transition-colors">
                <td className="px-6 py-4 font-medium text-[#2c241b] flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-[#8b5a2b]/10 flex items-center justify-center text-[#8b5a2b] font-bold shrink-0">
                    {product.name.charAt(0).toUpperCase()}
                  </div>
                  {product.name}
                </td>
                <td className="px-6 py-4">{product.category}</td>
                <td className="px-6 py-4">
                  <span className={`font-semibold ${product.current_stock < product.reorder_level ? 'text-red-600' : 'text-[#2c241b]'}`}>
                    {product.current_stock}
                  </span>
                </td>
                <td className="px-6 py-4 text-[#6b5b4b]">{product.reorder_level}</td>
                <td className="px-6 py-4 font-medium">₹{product.unit_price.toFixed(2)}</td>
                <td className="px-6 py-4">
                  {product.current_stock < product.reorder_level ? (
                    <span className="bg-red-50 text-red-700 text-xs font-medium px-2.5 py-1 rounded-full flex items-center gap-1 w-max border border-red-100">
                      <ArrowDownRight size={14} /> Low Stock
                    </span>
                  ) : product.current_stock > product.reorder_level * 3 ? (
                    <span className="bg-blue-50 text-blue-700 text-xs font-medium px-2.5 py-1 rounded-full flex items-center gap-1 w-max border border-blue-100">
                      <ArrowUpRight size={14} /> Overstocked
                    </span>
                  ) : (
                    <span className="bg-emerald-50 text-emerald-700 text-xs font-medium px-2.5 py-1 rounded-full flex items-center gap-1 w-max border border-emerald-100">
                      Optimal
                    </span>
                  )}
                </td>
                <td className="px-6 py-4 text-right">
                  <div className="flex items-center justify-end gap-2">
                    <button 
                      onClick={() => handleRestock(product)}
                      className="flex items-center gap-1 px-3 py-1.5 text-[#8b5a2b] hover:bg-[#8b5a2b]/10 rounded-lg transition-colors font-medium"
                      title="Restock"
                    >
                      <Plus size={16} />
                      <span className="hidden sm:inline">Restock</span>
                    </button>
                    <button 
                      onClick={() => handleSell(product)}
                      className="flex items-center gap-1 px-3 py-1.5 text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors font-medium"
                      title="Record Sale"
                    >
                      <Minus size={16} />
                      <span className="hidden sm:inline">Sell</span>
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>

      <ActionModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onConfirm={handleConfirmAction}
        title={modalType === 'restock' ? 'Restock Product' : 'Record Sale'}
        productName={selectedProduct?.name || ''}
        actionLabel={modalType === 'restock' ? 'Restock' : 'Sell'}
      />
    </>
  );
}
