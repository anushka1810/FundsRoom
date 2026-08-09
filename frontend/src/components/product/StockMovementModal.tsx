import React, { useState } from 'react';
import { logStockMovement } from '../../api/product.api';
import type { StockMovementFormData } from '../../types/product';

interface Props {
  productId: string;
  productName: string;
  onClose: () => void;
  onSuccess: () => void;
}

const StockMovementModal: React.FC<Props> = ({ productId, productName, onClose, onSuccess }) => {
  const [formData, setFormData] = useState<StockMovementFormData>({
    quantity: 1,
    movementType: 'IN',
    reason: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.quantity <= 0) {
      setError('Quantity must be greater than zero');
      return;
    }
    if (!formData.reason.trim()) {
      setError('Reason is required');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await logStockMovement(productId, formData);
      if (res.success) {
        onSuccess();
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to log stock movement');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden flex flex-col border border-slate-200">
        <div className="px-6 py-5 border-b border-slate-100 flex justify-between items-center bg-white">
          <h3 className="text-xl font-bold tracking-tight text-slate-900">
            Log Stock Movement
          </h3>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-700 bg-slate-50 hover:bg-slate-100 p-2 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-slate-200"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
          </button>
        </div>
        
        <div className="p-6">
          <p className="text-sm text-slate-500 mb-6 bg-slate-50 p-3 rounded-lg border border-slate-100">
            Product: <span className="font-semibold text-slate-900 ml-1">{productName}</span>
          </p>
          
          {error && (
            <div className="mb-6 p-4 bg-red-50 border-l-4 border-red-500 text-red-700 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2.5">
                Movement Type
              </label>
              <div className="flex gap-4">
                <label className={`flex-1 flex items-center justify-center gap-2 p-3 rounded-xl border cursor-pointer transition-all ${formData.movementType === 'IN' ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'}`}>
                  <input
                    type="radio"
                    name="movementType"
                    value="IN"
                    checked={formData.movementType === 'IN'}
                    onChange={() => setFormData({ ...formData, movementType: 'IN' })}
                    className="sr-only"
                  />
                  <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${formData.movementType === 'IN' ? 'border-emerald-500' : 'border-slate-300'}`}>
                    {formData.movementType === 'IN' && <div className="w-2 h-2 rounded-full bg-emerald-500" />}
                  </div>
                  <span className="text-sm font-medium">Stock IN (Receive)</span>
                </label>
                <label className={`flex-1 flex items-center justify-center gap-2 p-3 rounded-xl border cursor-pointer transition-all ${formData.movementType === 'OUT' ? 'bg-amber-50 border-amber-200 text-amber-800' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'}`}>
                  <input
                    type="radio"
                    name="movementType"
                    value="OUT"
                    checked={formData.movementType === 'OUT'}
                    onChange={() => setFormData({ ...formData, movementType: 'OUT' })}
                    className="sr-only"
                  />
                  <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${formData.movementType === 'OUT' ? 'border-amber-500' : 'border-slate-300'}`}>
                    {formData.movementType === 'OUT' && <div className="w-2 h-2 rounded-full bg-amber-500" />}
                  </div>
                  <span className="text-sm font-medium">Stock OUT (Issue)</span>
                </label>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Quantity
              </label>
              <input
                type="number"
                min="1"
                value={formData.quantity}
                onChange={(e) => setFormData({ ...formData, quantity: parseInt(e.target.value) || 0 })}
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 focus:bg-white transition-all text-sm text-slate-900"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Reason / Note
              </label>
              <input
                type="text"
                value={formData.reason}
                onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                placeholder="e.g., Received from supplier..."
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 focus:bg-white transition-all text-sm text-slate-900"
                required
              />
            </div>

            <div className="pt-6 flex justify-end gap-3 border-t border-slate-100">
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2.5 bg-white border border-slate-200 text-slate-700 font-medium rounded-xl hover:bg-slate-50 transition-colors focus:ring-4 focus:ring-slate-100"
                disabled={loading}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="px-5 py-2.5 bg-indigo-600 text-white font-medium rounded-xl hover:bg-indigo-700 transition-all shadow-sm focus:ring-4 focus:ring-indigo-500/30 disabled:opacity-50 min-w-[140px]"
              >
                {loading ? 'Saving...' : 'Save Movement'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default StockMovementModal;
