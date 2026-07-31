import React from 'react';
import PredictionChart from './PredictionChart';

export default function PredictionsPage() {
  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-serif font-bold text-[#2c241b] tracking-tight">Demand Predictions</h1>
        <p className="text-[#6b5b4b] mt-1 font-light">AI-powered forecasting based on historical sales data.</p>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <PredictionChart />
        
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-[#e6d5c3] lg:col-span-2">
          <h2 className="text-lg font-serif font-bold text-[#2c241b] mb-4">Model Accuracy & Tuning</h2>
          <p className="text-sm text-[#6b5b4b] mb-4 font-light">
            The machine learning model uses a tuned Random Forest Regressor with GridSearchCV to find the optimal hyperparameters. It analyzes temporal features (day of week, month, weekends) and lag features (previous days' sales, rolling means) to predict future demand with high accuracy.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 bg-[#f4ebe1] rounded-xl border border-[#e6d5c3]">
              <p className="text-xs text-[#6b5b4b] font-medium uppercase tracking-wider mb-1">Current Model</p>
              <p className="text-lg font-bold text-[#2c241b]">Random Forest</p>
            </div>
            <div className="p-4 bg-[#f4ebe1] rounded-xl border border-[#e6d5c3]">
              <p className="text-xs text-[#6b5b4b] font-medium uppercase tracking-wider mb-1">Cross-Validation</p>
              <p className="text-lg font-bold text-[#2c241b]">3-Fold</p>
            </div>
            <div className="p-4 bg-[#f4ebe1] rounded-xl border border-[#e6d5c3]">
              <p className="text-xs text-[#6b5b4b] font-medium uppercase tracking-wider mb-1">Forecast Horizon</p>
              <p className="text-lg font-bold text-[#2c241b]">7 Days</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
