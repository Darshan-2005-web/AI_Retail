import React from 'react';
import Alerts from './Alerts';

export default function AlertsPage() {
  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-serif font-bold text-[#2c241b] tracking-tight">Inventory Alerts</h1>
        <p className="text-[#6b5b4b] mt-1 font-light">Smart notifications for low stock, overstock, and critical inventory levels.</p>
      </div>
      <div className="grid grid-cols-1 gap-8">
        <Alerts />
      </div>
    </div>
  );
}
