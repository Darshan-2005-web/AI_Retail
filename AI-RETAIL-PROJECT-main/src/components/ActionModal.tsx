import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';

interface ActionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (amount: number) => void;
  title: string;
  productName: string;
  actionLabel: string;
}

export default function ActionModal({ isOpen, onClose, onConfirm, title, productName, actionLabel }: ActionModalProps) {
  const [amount, setAmount] = useState('');

  useEffect(() => {
    if (isOpen) {
      setAmount('');
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const qty = parseInt(amount);
    if (!isNaN(qty) && qty > 0) {
      onConfirm(qty);
      onClose();
    }
  };

  return createPortal(
    <div className="fixed inset-0 bg-[#2c241b]/50 flex items-center justify-center z-[100] p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden border border-[#e6d5c3]">
        <div className="flex items-center justify-between p-6 border-b border-[#e6d5c3]">
          <h3 className="text-lg font-serif font-bold text-[#2c241b]">{title}</h3>
          <button 
            onClick={onClose}
            className="text-[#6b5b4b] hover:text-[#2c241b] transition-colors"
          >
            <X size={20} />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-6">
          <div className="mb-6">
            <label className="block text-sm font-medium text-[#6b5b4b] mb-2">
              How many units of <span className="font-bold text-[#2c241b]">{productName}</span> are you {actionLabel.toLowerCase()}ing?
            </label>
            <input
              type="number"
              min="1"
              required
              autoFocus
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full border border-[#e6d5c3] rounded-lg p-3 text-sm focus:ring-2 focus:ring-[#8b5a2b] outline-none"
              placeholder="Enter quantity"
            />
          </div>
          <div className="flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-[#6b5b4b] hover:bg-[#f4ebe1] rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!amount || parseInt(amount) <= 0}
              className="px-4 py-2 text-sm font-medium text-[#fcfbf9] bg-[#2c241b] hover:bg-[#4a3b2c] rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Confirm {actionLabel}
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
}
