import React, { useEffect, useRef, useState } from 'react';
import PredictionChart from './PredictionChart';
import Alerts from './Alerts';
import InventoryTable from './InventoryTable';
import FestivalInsights from './FestivalInsights';
import { Package, TrendingUp, AlertTriangle, IndianRupee, Loader2, CheckCircle2 } from 'lucide-react';
import gsap from 'gsap';
import { collection, query, where, onSnapshot, doc, updateDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from '../contexts/AuthContext';

export default function Dashboard() {
  const statsRef = useRef<HTMLDivElement>(null);
  const [isPipelineRunning, setIsPipelineRunning] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  
  const { currentUser } = useAuth();
  const [products, setProducts] = useState<any[]>([]);

  useEffect(() => {
    if (!currentUser) return;
    const q = query(collection(db, 'products'), where('userId', '==', currentUser.uid));
    const unsub = onSnapshot(q, (snap) => {
      const data = snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setProducts(data);
    });
    return () => unsub();
  }, [currentUser]);

  const totalProducts = products.length;
  const lowStockAlerts = products.filter(p => p.current_stock <= p.reorder_level).length;
  const capitalTiedUp = products.reduce((acc, p) => acc + (p.current_stock * p.unit_price), 0);
  const predictedDemand = 0; // Using 0 until ML pipeline generates real predictions

  useEffect(() => {
    if (statsRef.current) {
      gsap.fromTo(
        statsRef.current.children,
        { opacity: 0, y: 20 },
        { opacity: 1, y: 0, duration: 0.6, stagger: 0.1, ease: 'power2.out' }
      );
    }
  }, []);

  const handleRunPipeline = async () => {
    setIsPipelineRunning(true);
    
    try {
      const now = new Date();
      
      for (const product of products) {
        const restockedAt = product.lastRestockedAt ? new Date(product.lastRestockedAt) : (product.createdAt ? new Date(product.createdAt) : now);
        let daysActive = (now.getTime() - restockedAt.getTime()) / (1000 * 3600 * 24);
        
        if (product.lastEmptyAt) {
          const emptyAt = new Date(product.lastEmptyAt);
          if (emptyAt > restockedAt) {
            daysActive = (emptyAt.getTime() - restockedAt.getTime()) / (1000 * 3600 * 24);
          }
        }
        
        daysActive = Math.max(daysActive, 1); // Prevent division by zero
        
        const dailySalesRate = (product.sales || 0) / daysActive;
        const leadTimeDays = 7; // Assume 7 days to get new stock
        const safetyStock = dailySalesRate * 3; // 3 days of safety stock
        
        let newReorderLevel = Math.ceil((dailySalesRate * leadTimeDays) + safetyStock);
        
        // If no sales yet, keep a sensible default based on initial stock or current stock
        if ((product.sales || 0) === 0) {
          newReorderLevel = Math.max(5, Math.ceil(product.current_stock * 0.2));
        }
        
        // Only update if it changed
        if (newReorderLevel !== product.reorder_level || product.sales === undefined) {
          await updateDoc(doc(db, 'products', product.id), {
            reorder_level: newReorderLevel,
            sales: product.sales || 0
          });
        }
      }
      
      setToastMessage('ML Pipeline completed successfully! Reorder levels updated.');
    } catch (error) {
      console.error("Error running ML pipeline:", error);
      setToastMessage('Error running ML pipeline.');
    } finally {
      setIsPipelineRunning(false);
      setTimeout(() => setToastMessage(''), 4000);
    }
  };

  const handleExportCSV = () => {
    // Generate a simple CSV content
    const csvContent = "data:text/csv;charset=utf-8," 
      + "Date,Total Products,Predicted Demand,Low Stock Alerts,Capital Tied Up\n"
      + `${new Date().toISOString().split('T')[0]},${totalProducts},${predictedDemand}%,${lowStockAlerts},₹${capitalTiedUp}`;
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "inventory_report.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    setToastMessage('CSV Exported Successfully!');
    setTimeout(() => setToastMessage(''), 4000);
  };

  return (
    <>
      {toastMessage && (
        <div className="fixed top-24 right-8 z-50 bg-emerald-600 text-white px-6 py-3 rounded-xl shadow-lg flex items-center gap-3 animate-in fade-in slide-in-from-top-4">
          <CheckCircle2 size={20} />
          <span className="font-medium">{toastMessage}</span>
        </div>
      )}

      <div className="mb-8 flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
        <div>
          <h1 className="text-3xl font-serif font-bold text-[#2c241b] tracking-tight">AI Inventory Dashboard</h1>
          <p className="text-[#6b5b4b] mt-1 font-light">Predictive analytics and automated restocking recommendations.</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <button 
            onClick={handleExportCSV}
            className="bg-white border border-[#e6d5c3] text-[#2c241b] hover:bg-[#f4ebe1] px-4 py-2 rounded-xl text-sm font-medium transition-colors shadow-sm shrink-0"
          >
            Export CSV
          </button>
          <button 
            onClick={handleRunPipeline}
            disabled={isPipelineRunning}
            className="bg-[#2c241b] hover:bg-[#4a3b2c] disabled:bg-[#6b5b4b] text-[#fcfbf9] px-4 py-2 rounded-xl text-sm font-medium transition-colors shadow-sm shadow-[#2c241b]/20 flex items-center gap-2 shrink-0"
          >
            {isPipelineRunning ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                Running Pipeline...
              </>
            ) : (
              'Run ML Pipeline'
            )}
          </button>
        </div>
      </div>

      <FestivalInsights products={products} />

      {/* Stats Cards */}
      <div ref={statsRef} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-[#e6d5c3] flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-[#8b5a2b]/10 flex items-center justify-center text-[#8b5a2b]">
            <Package size={24} />
          </div>
          <div>
            <p className="text-sm font-medium text-[#6b5b4b]">Total Products</p>
            <h3 className="text-2xl font-serif font-bold text-[#2c241b]">{totalProducts}</h3>
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-[#e6d5c3] flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-600">
            <TrendingUp size={24} />
          </div>
          <div>
            <p className="text-sm font-medium text-[#6b5b4b]">Predicted Demand (7d)</p>
            <h3 className="text-2xl font-serif font-bold text-[#2c241b]">+{predictedDemand}%</h3>
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-[#e6d5c3] flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-red-50 flex items-center justify-center text-red-600">
            <AlertTriangle size={24} />
          </div>
          <div>
            <p className="text-sm font-medium text-[#6b5b4b]">Low Stock Alerts</p>
            <h3 className="text-2xl font-serif font-bold text-[#2c241b]">{lowStockAlerts}</h3>
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-[#e6d5c3] flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-amber-50 flex items-center justify-center text-amber-600">
            <IndianRupee size={24} />
          </div>
          <div>
            <p className="text-sm font-medium text-[#6b5b4b]">Capital Tied Up</p>
            <h3 className="text-2xl font-serif font-bold text-[#2c241b]">
              {new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(capitalTiedUp)}
            </h3>
          </div>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
        <PredictionChart />
        <Alerts />
      </div>

      <div className="grid grid-cols-1 gap-8">
        <InventoryTable />
      </div>
    </>
  );
}
