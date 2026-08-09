import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { createChallan } from '../../api/challan.api';
import { getCustomers } from '../../api/customer.api';
import { getProducts } from '../../api/product.api';
import type { ChallanFormData } from '../../types/challan';
import type { Customer } from '../../types/customer';
import type { Product } from '../../types/product';

const ChallanForm: React.FC = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState<ChallanFormData>({
    customerId: '',
    items: [{ productId: '', quantity: 1 }],
  });

  const [customers, setCustomers] = useState<Customer[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [custRes, prodRes] = await Promise.all([
          getCustomers({ limit: 100 }), // Assuming a sufficiently large limit for dropdown
          getProducts({ limit: 100 })
        ]);
        if (custRes.success) setCustomers(custRes.data.data);
        if (prodRes.success) setProducts(prodRes.data.data);
      } catch (err: any) {
        setError('Failed to load customers or products.');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleAddItem = () => {
    setFormData(prev => ({
      ...prev,
      items: [...prev.items, { productId: '', quantity: 1 }]
    }));
  };

  const handleRemoveItem = (index: number) => {
    if (formData.items.length <= 1) return;
    setFormData(prev => ({
      ...prev,
      items: prev.items.filter((_, i) => i !== index)
    }));
  };

  const handleItemChange = (index: number, field: 'productId' | 'quantity', value: string | number) => {
    setFormData(prev => {
      const newItems = [...prev.items];
      newItems[index] = { ...newItems[index], [field]: value };
      return { ...prev, items: newItems };
    });
  };

  const runningTotalQuantity = formData.items.reduce((sum, item) => sum + (Number(item.quantity) || 0), 0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.customerId) {
      setError('Please select a customer.');
      return;
    }
    if (formData.items.some(item => !item.productId || item.quantity <= 0)) {
      setError('All items must have a product selected and a quantity greater than 0.');
      return;
    }

    setSaving(true);
    setError(null);

    try {
      const res = await createChallan(formData);
      if (res.success) {
        navigate(`/challans/${res.data.id}`);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to create challan');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="p-6 flex justify-center items-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        <span className="ml-2">Loading...</span>
      </div>
    );
  }

  return (
    <div className="w-full max-w-5xl mx-auto">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Create New Challan</h1>
          <p className="text-slate-500 mt-1">Select a customer and add products to create a delivery challan.</p>
        </div>
        <button
          onClick={() => navigate('/challans')}
          className="text-slate-600 hover:text-slate-900 font-medium px-4 py-2 rounded-lg hover:bg-slate-100 transition-colors"
        >
          Cancel
        </button>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 sm:p-8">
        {error && (
          <div className="mb-6 p-4 bg-red-50 border-l-4 border-red-500 text-red-700 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-8">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Customer <span className="text-red-500">*</span>
            </label>
            <select
              value={formData.customerId}
              onChange={(e) => setFormData(prev => ({ ...prev, customerId: e.target.value }))}
              className="w-full md:w-1/2 px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all text-sm font-medium text-slate-900"
              required
            >
              <option value="">-- Select a Customer --</option>
              {customers.map(c => (
                <option key={c.id} value={c.id}>{c.name} ({c.mobile})</option>
              ))}
            </select>
          </div>

          <div className="border-t border-slate-100 pt-8">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-bold text-slate-900">Line Items</h3>
              <div className="text-sm font-medium text-slate-600 bg-slate-100 px-3 py-1.5 rounded-lg border border-slate-200">
                Total Quantity: <span className="text-slate-900 font-bold ml-1">{runningTotalQuantity}</span>
              </div>
            </div>
            
            <div className="space-y-4">
              {formData.items.map((item, index) => (
                <div key={index} className="flex flex-col md:flex-row gap-4 items-start md:items-end p-5 bg-slate-50 rounded-xl border border-slate-200/60 relative group transition-all hover:border-blue-200 hover:bg-blue-50/30">
                  <div className="flex-1 w-full">
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">Product</label>
                    <select
                      value={item.productId}
                      onChange={(e) => handleItemChange(index, 'productId', e.target.value)}
                      className="w-full px-3 py-2.5 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all text-sm font-medium text-slate-900"
                      required
                    >
                      <option value="">-- Select Product --</option>
                      {products.map(p => (
                        <option key={p.id} value={p.id}>{p.name} (SKU: {p.sku})</option>
                      ))}
                    </select>
                  </div>
                  <div className="w-full md:w-32">
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">Quantity</label>
                    <input
                      type="number"
                      min="1"
                      value={item.quantity}
                      onChange={(e) => handleItemChange(index, 'quantity', parseInt(e.target.value) || 0)}
                      className="w-full px-3 py-2.5 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all text-sm font-medium text-slate-900"
                      required
                    />
                  </div>
                  <div className="w-full md:w-auto flex justify-end">
                    <button
                      type="button"
                      onClick={() => handleRemoveItem(index)}
                      disabled={formData.items.length <= 1}
                      className="px-3 py-2.5 text-red-600 hover:bg-red-100 rounded-lg disabled:opacity-30 disabled:hover:bg-transparent transition-colors text-sm font-medium flex items-center justify-center min-w-[44px]"
                      title="Remove Item"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6">
              <button
                type="button"
                onClick={handleAddItem}
                className="text-blue-600 hover:text-blue-700 font-medium text-sm transition-colors flex items-center gap-1.5 px-2 py-1 rounded hover:bg-blue-50"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4"></path></svg>
                Add Another Item
              </button>
            </div>
          </div>

          <div className="pt-8 border-t border-slate-100 flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2.5 px-6 rounded-xl transition-all shadow-sm focus:ring-4 focus:ring-blue-500/30 disabled:opacity-50 min-w-[160px] flex justify-center"
            >
              {saving ? (
                <span className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                  Creating...
                </span>
              ) : 'Create Challan'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ChallanForm;
