import React from 'react';
import { createPortal } from 'react-dom';
import { AlertTriangle, X } from 'lucide-react';

interface ConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmLabel?: string;
}

export default function ConfirmModal({ 
  isOpen, 
  onClose, 
  onConfirm, 
  title, 
  message,
  confirmLabel = 'Confirm'
}: ConfirmModalProps) {
  if (!isOpen) return null;

  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-[#2c241b]/50 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95 duration-200 border border-[#e6d5c3]">
        <div className="flex justify-between items-center p-6 border-b border-[#e6d5c3]">
          <h3 className="text-lg font-serif font-bold text-[#2c241b] flex items-center gap-2">
            <AlertTriangle className="text-red-600" size={20} />
            {title}
          </h3>
          <button 
            onClick={onClose}
            className="text-[#6b5b4b] hover:text-[#2c241b] hover:bg-[#f4ebe1] p-1 rounded-lg transition-colors"
          >
            <X size={20} />
          </button>
        </div>
        
        <div className="p-6">
          <p className="text-[#6b5b4b] font-light">{message}</p>
        </div>
        
        <div className="p-6 border-t border-[#e6d5c3] bg-[#fcfbf9] flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-[#6b5b4b] hover:bg-[#e6d5c3] bg-[#f4ebe1] rounded-xl transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={() => {
              onConfirm();
              onClose();
            }}
            className="px-4 py-2 text-sm font-medium text-[#fcfbf9] bg-red-700 hover:bg-red-800 rounded-xl shadow-sm transition-colors"
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
