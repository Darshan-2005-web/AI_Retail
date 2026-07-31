import React, { useEffect, useRef, useState } from 'react';
import { AlertTriangle, TrendingDown, TrendingUp } from 'lucide-react';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from '../contexts/AuthContext';
import gsap from 'gsap';

export default function Alerts() {
  const containerRef = useRef<HTMLDivElement>(null);
  const { currentUser } = useAuth();
  const [alerts, setAlerts] = useState<any[]>([]);

  useEffect(() => {
    if (!currentUser) return;
    const q = query(collection(db, 'products'), where('userId', '==', currentUser.uid));
    const unsub = onSnapshot(q, (snap) => {
      const newAlerts: any[] = [];
      snap.forEach(doc => {
        const p = doc.data();
        if (p.current_stock === 0) {
          newAlerts.push({ id: doc.id, product: p.name, type: 'Critical Stock', current: p.current_stock, threshold: p.reorder_level, recommendation: 'Restock immediately to avoid lost sales.' });
        } else if (p.current_stock <= p.reorder_level) {
          newAlerts.push({ id: doc.id, product: p.name, type: 'Low Stock', current: p.current_stock, threshold: p.reorder_level, recommendation: 'Order from supplier soon.' });
        } else if (p.current_stock > p.reorder_level * 3) {
          newAlerts.push({ id: doc.id, product: p.name, type: 'Overstocked', current: p.current_stock, threshold: p.reorder_level, recommendation: 'Consider a discount or promotion.' });
        }
      });
      setAlerts(newAlerts);
    });
    return () => unsub();
  }, [currentUser]);

  useEffect(() => {
    if (containerRef.current && alerts.length > 0) {
      gsap.fromTo(
        containerRef.current.children,
        { opacity: 0, x: 20 },
        { opacity: 1, x: 0, duration: 0.6, stagger: 0.1, ease: 'power2.out', delay: 0.4 }
      );
    }
  }, [alerts.length]);

  return (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-[#e6d5c3] col-span-1">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-lg font-serif font-bold text-[#2c241b] flex items-center gap-2">
          <AlertTriangle className="text-amber-500" size={20} />
          Smart Alerts
        </h2>
        <span className="bg-red-50 text-red-700 text-xs font-semibold px-2.5 py-0.5 rounded-full border border-red-100">
          {alerts.length} New
        </span>
      </div>

      <div ref={containerRef} className="space-y-4 max-h-96 overflow-y-auto pr-2">
        {alerts.length === 0 ? (
          <div className="text-center py-8 text-[#6b5b4b] text-sm font-light">
            <p>No active alerts.</p>
            <p>Your inventory is well-balanced!</p>
          </div>
        ) : (
          alerts.map((alert) => (
            <div 
              key={alert.id} 
              className={`p-4 rounded-xl border ${
                alert.type === 'Critical Stock' ? 'bg-red-50 border-red-100' :
                alert.type === 'Low Stock' ? 'bg-amber-50 border-amber-100' :
                'bg-blue-50 border-blue-100'
              }`}
            >
              <div className="flex justify-between items-start mb-2">
                <h3 className="font-semibold text-[#2c241b]">{alert.product}</h3>
                {alert.type === 'Overstocked' ? (
                  <TrendingUp className="text-blue-500" size={18} />
                ) : (
                  <TrendingDown className={alert.type === 'Critical Stock' ? 'text-red-500' : 'text-amber-500'} size={18} />
                )}
              </div>
              
              <p className="text-sm text-[#6b5b4b] mb-3">
                <span className="font-medium">{alert.type}</span>: Current stock is {alert.current} (Threshold: {alert.threshold})
              </p>
              
              <div className="bg-white/60 px-3 py-2 rounded-lg text-sm font-medium text-[#4a3b2c] border border-white/40 shadow-sm">
                💡 {alert.recommendation}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
