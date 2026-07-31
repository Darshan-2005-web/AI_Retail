import React, { useState, useEffect, useRef } from 'react';
import { collection, addDoc, onSnapshot, query, where, doc, updateDoc, deleteDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from '../contexts/AuthContext';
import { Plus, Package, Minus, Trash2, Upload, Loader2 } from 'lucide-react';
import ActionModal from './ActionModal';
import ConfirmModal from './ConfirmModal';
import * as XLSX from 'xlsx';
import Papa from 'papaparse';

interface Product {
  id: string;
  name: string;
  category: string;
  current_stock: number;
  reorder_level: number;
  unit_price: number;
  sales: number;
  lastRestockedAt?: string;
  lastEmptyAt?: string;
  createdAt?: string;
}

export default function Inventory() {
  const { currentUser } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    category: '',
    current_stock: '',
    unit_price: '',
    sales: '0'
  });
  
  const [modalOpen, setModalOpen] = useState(false);
  const [modalType, setModalType] = useState<'restock' | 'sell'>('restock');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [productToDelete, setProductToDelete] = useState<string | null>(null);

  const [isImporting, setIsImporting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const processImportData = async (data: any[]) => {
    if (!currentUser) return;
    setIsImporting(true);
    
    try {
      for (const row of data) {
        const name = row['Name'] || row['Product Name'] || row['Product'] || row['name'] || '';
        if (!name) continue; // Skip empty rows or rows without a name

        const category = row['Category'] || row['category'] || 'Uncategorized';
        const current_stock = Number(row['Current Stock'] || row['Stock'] || row['Quantity'] || row['current_stock'] || 0);
        const reorder_level = Number(row['Reorder Level'] || row['Min Stock'] || row['reorder_level'] || 10);
        const unit_price = Number(row['Unit Price'] || row['Price'] || row['unit_price'] || 0);

        await addDoc(collection(db, 'products'), {
          name,
          category,
          current_stock,
          reorder_level,
          unit_price,
          sales: 0,
          userId: currentUser.uid,
          createdAt: new Date().toISOString()
        });
      }
      alert('Import successful!');
    } catch (error) {
      console.error('Error importing data:', error);
      alert('Error importing data. Please check the console for details.');
    } finally {
      setIsImporting(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const fileExt = file.name.split('.').pop()?.toLowerCase();

    if (fileExt === 'csv') {
      Papa.parse(file, {
        header: true,
        skipEmptyLines: true,
        complete: (results) => {
          processImportData(results.data);
        },
        error: (error) => {
          console.error('Error parsing CSV:', error);
          alert('Error parsing CSV file.');
        }
      });
    } else if (fileExt === 'xlsx' || fileExt === 'xls') {
      const reader = new FileReader();
      reader.onload = (evt) => {
        try {
          const bstr = evt.target?.result;
          const wb = XLSX.read(bstr, { type: 'binary' });
          const wsname = wb.SheetNames[0];
          const ws = wb.Sheets[wsname];
          const data = XLSX.utils.sheet_to_json(ws);
          processImportData(data);
        } catch (error) {
          console.error('Error parsing Excel:', error);
          alert('Error parsing Excel file.');
        }
      };
      reader.readAsBinaryString(file);
    } else {
      alert('Unsupported file format. Please upload a CSV or Excel file.');
    }
  };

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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;

    const initialStock = parseInt(formData.current_stock);
    const now = new Date().toISOString();

    try {
      await addDoc(collection(db, 'products'), {
        name: formData.name,
        category: formData.category,
        current_stock: initialStock,
        reorder_level: Math.max(5, Math.ceil(initialStock * 0.2)), // Default initial reorder level
        unit_price: parseFloat(formData.unit_price) || 0,
        sales: parseInt(formData.sales) || 0,
        userId: currentUser.uid,
        createdAt: now,
        lastRestockedAt: now,
        lastEmptyAt: initialStock === 0 ? now : null
      });
      setIsAdding(false);
      setFormData({ name: '', category: '', current_stock: '', unit_price: '', sales: '0' });
    } catch (error) {
      console.error("Error adding product: ", error);
    }
  };

  const calculateReorderLevel = (product: Product, newStock: number, newSales: number, newLastRestockedAt?: string, newLastEmptyAt?: string) => {
    const now = new Date();
    // @ts-ignore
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

  const handleDeleteClick = (id: string) => {
    setProductToDelete(id);
    setDeleteModalOpen(true);
  };

  const confirmDelete = async () => {
    if (productToDelete) {
      try {
        await deleteDoc(doc(db, 'products', productToDelete));
      } catch (error) {
        console.error("Error deleting product:", error);
      }
    }
  };

  return (
    <div>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-serif font-bold text-[#2c241b] tracking-tight">Inventory Management</h1>
          <p className="text-[#6b5b4b] mt-1 font-light">Manage your products, stock levels, and pricing.</p>
        </div>
        <div className="flex items-center gap-3">
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileUpload}
            accept=".csv, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/vnd.ms-excel"
            className="hidden"
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={isImporting}
            className="bg-white border border-[#e6d5c3] hover:bg-[#f4ebe1] text-[#2c241b] px-4 py-2 rounded-xl text-sm font-medium transition-colors shadow-sm flex items-center gap-2 shrink-0 disabled:opacity-50"
          >
            {isImporting ? <Loader2 size={18} className="animate-spin" /> : <Upload size={18} />}
            {isImporting ? 'Importing...' : 'Import'}
          </button>
          <button 
            onClick={() => setIsAdding(!isAdding)}
            className="bg-[#2c241b] hover:bg-[#4a3b2c] text-[#fcfbf9] px-4 py-2 rounded-xl text-sm font-medium transition-colors shadow-sm shadow-[#2c241b]/20 flex items-center gap-2 shrink-0"
          >
            <Plus size={18} />
            Add Product
          </button>
        </div>
      </div>

      {isAdding && (
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-[#e6d5c3] mb-8">
          <h2 className="text-lg font-serif font-bold text-[#2c241b] mb-4">Add New Product</h2>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#6b5b4b] mb-1">Product Name</label>
              <input required type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full border border-[#e6d5c3] rounded-lg p-2 text-sm focus:ring-2 focus:ring-[#8b5a2b] outline-none" placeholder="e.g. Wireless Mouse" />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#6b5b4b] mb-1">Category</label>
              <input required type="text" value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})} className="w-full border border-[#e6d5c3] rounded-lg p-2 text-sm focus:ring-2 focus:ring-[#8b5a2b] outline-none" placeholder="e.g. Electronics" />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#6b5b4b] mb-1">Current Stock</label>
              <input required type="number" min="0" value={formData.current_stock} onChange={e => setFormData({...formData, current_stock: e.target.value})} className="w-full border border-[#e6d5c3] rounded-lg p-2 text-sm focus:ring-2 focus:ring-[#8b5a2b] outline-none" placeholder="0" />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#6b5b4b] mb-1">Unit Price (₹)</label>
              <input required type="number" step="0.01" min="0" value={formData.unit_price} onChange={e => setFormData({...formData, unit_price: e.target.value})} className="w-full border border-[#e6d5c3] rounded-lg p-2 text-sm focus:ring-2 focus:ring-[#8b5a2b] outline-none" placeholder="2999.00" />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#6b5b4b] mb-1">Total Sales</label>
              <input required type="number" min="0" value={formData.sales} onChange={e => setFormData({...formData, sales: e.target.value})} className="w-full border border-[#e6d5c3] rounded-lg p-2 text-sm focus:ring-2 focus:ring-[#8b5a2b] outline-none" placeholder="0" />
            </div>
            <div className="lg:col-span-5 flex justify-end gap-2 mt-2">
              <button type="button" onClick={() => setIsAdding(false)} className="px-4 py-2 text-sm font-medium text-[#6b5b4b] hover:bg-[#f4ebe1] rounded-lg transition-colors">Cancel</button>
              <button type="submit" className="px-4 py-2 text-sm font-medium text-[#fcfbf9] bg-[#2c241b] hover:bg-[#4a3b2c] rounded-lg transition-colors">Save Product</button>
            </div>
          </form>
        </div>
      )}

      <div className="bg-white rounded-2xl shadow-sm border border-[#e6d5c3] overflow-hidden">
        {products.length === 0 ? (
          <div className="p-12 text-center flex flex-col items-center">
            <div className="w-16 h-16 bg-[#f4ebe1] rounded-full flex items-center justify-center mb-4">
              <Package className="text-[#6b5b4b]" size={32} />
            </div>
            <h3 className="text-lg font-serif font-medium text-[#2c241b]">No products found</h3>
            <p className="text-[#6b5b4b] mt-1 max-w-sm font-light">Get started by adding your first product to track inventory and generate AI predictions.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left text-[#6b5b4b] whitespace-nowrap">
              <thead className="text-xs text-[#2c241b] uppercase bg-[#f4ebe1] border-b border-[#e6d5c3]">
                <tr>
                  <th scope="col" className="px-6 py-4 font-semibold">Product Name</th>
                  <th scope="col" className="px-6 py-4 font-semibold">Category</th>
                  <th scope="col" className="px-6 py-4 font-semibold">Current Stock</th>
                  <th scope="col" className="px-6 py-4 font-semibold">Reorder Level</th>
                  <th scope="col" className="px-6 py-4 font-semibold">Unit Price</th>
                  <th scope="col" className="px-6 py-4 font-semibold">Total Sales</th>
                  <th scope="col" className="px-6 py-4 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map((product) => (
                  <tr key={product.id} className="bg-white border-b border-[#f4ebe1] hover:bg-[#f4ebe1]/50 transition-colors">
                    <td className="px-6 py-4 font-medium text-[#2c241b]">{product.name}</td>
                    <td className="px-6 py-4">{product.category}</td>
                    <td className="px-6 py-4">
                      <span className={`font-semibold ${product.current_stock <= product.reorder_level ? 'text-red-600' : 'text-[#2c241b]'}`}>
                        {product.current_stock}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-[#6b5b4b]">
                      {product.reorder_level}
                      <span className="text-[10px] ml-2 bg-[#8b5a2b]/10 text-[#8b5a2b] px-1.5 py-0.5 rounded">AI</span>
                    </td>
                    <td className="px-6 py-4 font-medium">₹{product.unit_price.toFixed(2)}</td>
                    <td className="px-6 py-4 font-medium text-emerald-600">{product.sales || 0}</td>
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
                        <button
                          onClick={() => handleDeleteClick(product.id)}
                          className="p-1.5 text-[#6b5b4b] hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors ml-1"
                          title="Delete"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <ActionModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onConfirm={handleConfirmAction}
        title={modalType === 'restock' ? 'Restock Product' : 'Record Sale'}
        productName={selectedProduct?.name || ''}
        actionLabel={modalType === 'restock' ? 'Restock' : 'Sell'}
      />

      <ConfirmModal
        isOpen={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        onConfirm={confirmDelete}
        title="Delete Product"
        message="Are you sure you want to delete this product? This action cannot be undone."
        confirmLabel="Delete"
      />
    </div>
  );
}
