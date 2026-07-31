import React from 'react';
import { Calendar, Star } from 'lucide-react';

const FESTIVALS = [
  { month: 0, name: 'Makar Sankranti / Pongal', keywords: ['kites', 'sweets', 'sesame', 'clothing'] },
  { month: 2, name: 'Holi', keywords: ['colors', 'sweets', 'water guns', 'white clothing', 'snacks'] },
  { month: 7, name: 'Raksha Bandhan', keywords: ['rakhi', 'sweets', 'gifts', 'chocolates'] },
  { month: 9, name: 'Diwali', keywords: ['diyas', 'lights', 'sweets', 'electronics', 'firecrackers', 'gifts'] },
  { month: 11, name: 'Christmas', keywords: ['cakes', 'decorations', 'gifts', 'trees'] }
];

export default function FestivalInsights({ products }: { products: any[] }) {
  const currentMonth = new Date().getMonth();
  // Find next festival
  let upcoming = FESTIVALS.find(f => f.month >= currentMonth) || FESTIVALS[0];

  // Find matching products in inventory and sort by sales (most brought item preferred)
  const recommendedProducts = products
    .filter(p => upcoming.keywords.some(k => p.category.toLowerCase().includes(k) || p.name.toLowerCase().includes(k)))
    .sort((a, b) => (b.sales || 0) - (a.sales || 0));

  return (
    <div className="bg-gradient-to-br from-[#2c241b] to-[#4a3b2c] p-6 rounded-2xl shadow-sm text-[#fcfbf9] col-span-1 lg:col-span-3 mb-8">
      <div className="flex items-center gap-3 mb-4">
        <Calendar className="text-[#e6d5c3]" />
        <h2 className="text-xl font-serif font-bold">Seasonal & Festival AI Insights</h2>
      </div>
      <p className="text-[#e6d5c3] mb-4 font-light">
        Upcoming Festival: <span className="font-bold text-white text-lg">{upcoming.name}</span>
      </p>
      <div className="bg-white/5 p-4 rounded-xl border border-white/10">
        <h3 className="font-semibold mb-2 flex items-center gap-2">
          <Star size={16} className="text-[#8b5a2b]" />
          Recommended Categories to Stock
        </h3>
        <div className="flex flex-wrap gap-2 mb-4">
          {upcoming.keywords.map(k => (
            <span key={k} className="bg-white/10 px-3 py-1 rounded-full text-sm capitalize">{k}</span>
          ))}
        </div>

        {recommendedProducts.length > 0 ? (
          <div>
            <p className="text-sm text-[#e6d5c3] mb-2 font-light">Preferred items from your inventory (sorted by popularity):</p>
            <div className="flex flex-wrap gap-2">
              {recommendedProducts.map(p => (
                <span key={p.id} className="bg-[#8b5a2b]/20 border border-[#8b5a2b]/40 px-3 py-1 rounded-lg text-sm font-medium text-[#fcfbf9]">
                  {p.name} (Sales: {p.sales || 0}, Stock: {p.current_stock})
                </span>
              ))}
            </div>
          </div>
        ) : (
          <p className="text-sm text-[#e6d5c3] font-light">
            You currently have 0 items matching these high-demand categories. Consider sourcing them soon!
          </p>
        )}
      </div>
    </div>
  );
}
