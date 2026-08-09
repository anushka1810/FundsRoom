import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getChallanById, confirmChallan, cancelChallan } from '../../api/challan.api';
import type { Challan } from '../../types/challan';

const ChallanDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [challan, setChallan] = useState<Challan | null>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [conflictError, setConflictError] = useState<string | null>(null);

  const fetchChallan = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await getChallanById(id as string);
      if (res.success) {
        setChallan(res.data);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load challan details');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) {
      fetchChallan();
    }
  }, [id]);

  const handleConfirm = async () => {
    if (!confirm('Are you sure you want to confirm this challan? This will deduct stock.')) return;
    setActionLoading(true);
    setConflictError(null);
    try {
      const res = await confirmChallan(id as string);
      if (res.success) {
        await fetchChallan(); // refresh
      }
    } catch (err: any) {
      if (err.response?.status === 409) {
        setConflictError(err.response?.data?.message || 'Insufficient stock to confirm this challan.');
      } else {
        setError(err.response?.data?.message || 'Failed to confirm challan');
      }
    } finally {
      setActionLoading(false);
    }
  };

  const handleCancel = async () => {
    if (!confirm('Are you sure you want to cancel this challan?')) return;
    setActionLoading(true);
    try {
      const res = await cancelChallan(id as string);
      if (res.success) {
        await fetchChallan();
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to cancel challan');
    } finally {
      setActionLoading(false);
    }
  };

  if (loading && !challan) {
    return (
      <div className="p-6 flex justify-center items-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        <span className="ml-2">Loading...</span>
      </div>
    );
  }

  if (error || !challan) {
    return <div className="p-6 text-red-500">{error || 'Challan not found'}</div>;
  }

  const getStatusBadgeColor = (status: string) => {
    switch (status) {
      case 'DRAFT': return 'bg-gray-100 text-gray-800 border-gray-200';
      case 'CONFIRMED': return 'bg-green-100 text-green-800 border-green-200';
      case 'CANCELLED': return 'bg-red-100 text-red-800 border-red-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  let grandTotal = 0;

  return (
    <div className="w-full max-w-5xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <button onClick={() => navigate('/challans')} className="text-blue-600 hover:text-blue-700 font-medium mb-3 text-sm flex items-center gap-1 transition-colors">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"></path></svg>
            Back to Challans
          </button>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 flex items-center gap-3">
            Challan #{challan.challanNumber}
            <span className={`px-3 py-1 text-sm font-semibold rounded-md border ${getStatusBadgeColor(challan.status)}`}>
              {challan.status}
            </span>
          </h1>
        </div>
        
        <div className="flex gap-3">
          {challan.status === 'DRAFT' && (
            <button
              onClick={handleConfirm}
              disabled={actionLoading}
              className="bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2.5 rounded-xl font-medium transition-all shadow-sm focus:ring-4 focus:ring-emerald-500/30 disabled:opacity-50 flex items-center justify-center gap-2 min-w-[120px]"
            >
              {actionLoading ? 'Processing...' : (
                <>
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>
                  Confirm
                </>
              )}
            </button>
          )}
          {challan.status !== 'CANCELLED' && (
            <button
              onClick={handleCancel}
              disabled={actionLoading}
              className="bg-white hover:bg-red-50 text-red-600 border border-slate-200 hover:border-red-200 px-5 py-2.5 rounded-xl font-medium transition-all shadow-sm focus:ring-4 focus:ring-red-500/10 disabled:opacity-50 flex items-center justify-center gap-2 min-w-[120px]"
            >
              {actionLoading ? 'Processing...' : (
                <>
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                  Cancel
                </>
              )}
            </button>
          )}
        </div>
      </div>

      {conflictError && (
        <div className="mb-8 p-5 bg-red-50 border border-red-200 text-red-800 rounded-2xl shadow-sm flex items-start">
          <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center mr-4 flex-shrink-0">
            <svg className="w-5 h-5 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path></svg>
          </div>
          <div>
            <h3 className="font-bold text-red-900 mb-1">Stock Conflict</h3>
            <p className="text-red-700/90">{conflictError}</p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden md:col-span-2">
          <div className="p-6 border-b border-slate-100">
            <h2 className="text-lg font-bold text-slate-900">Customer Details</h2>
          </div>
          <div className="p-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-6 gap-x-8">
              <div>
                <span className="block text-sm font-medium text-slate-500 mb-1">Name</span>
                <span className="text-base text-slate-900 font-medium">{challan.customer?.name}</span>
              </div>
              <div>
                <span className="block text-sm font-medium text-slate-500 mb-1">Mobile</span>
                <span className="text-base text-slate-900 font-medium">{challan.customer?.mobile}</span>
              </div>
              <div>
                <span className="block text-sm font-medium text-slate-500 mb-1">Business Name</span>
                <span className="text-base text-slate-900 font-medium">{challan.customer?.businessName || '-'}</span>
              </div>
              <div>
                <span className="block text-sm font-medium text-slate-500 mb-1">Email</span>
                <span className="text-base text-slate-900 font-medium">{challan.customer?.email || '-'}</span>
              </div>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-6 border-b border-slate-100">
            <h2 className="text-lg font-bold text-slate-900">Order Info</h2>
          </div>
          <div className="p-6 space-y-6">
            <div>
              <span className="block text-sm font-medium text-slate-500 mb-1">Created At</span>
              <span className="text-base text-slate-900 font-medium">{new Date(challan.createdAt).toLocaleString(undefined, {
                year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
              })}</span>
            </div>
            <div>
              <span className="block text-sm font-medium text-slate-500 mb-1">Total Quantity</span>
              <span className="text-2xl font-bold text-slate-900">{challan.totalQuantity} <span className="text-base font-medium text-slate-500">items</span></span>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-6 border-b border-slate-100 bg-white">
          <h2 className="text-lg font-bold text-slate-900">Line Items</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse whitespace-nowrap">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 text-xs uppercase tracking-wider font-semibold">
                <th className="p-4 pl-6">Product Name</th>
                <th className="p-4">SKU</th>
                <th className="p-4 text-right">Unit Price</th>
                <th className="p-4 text-right">Quantity</th>
                <th className="p-4 text-right pr-6">Line Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {challan.items?.map((item) => {
                const lineTotal = Number(item.unitPriceSnapshot) * item.quantity;
                grandTotal += lineTotal;
                return (
                  <tr key={item.id} className="hover:bg-slate-50 transition-colors">
                    <td className="p-4 pl-6 text-slate-900 font-medium">{item.productNameSnapshot}</td>
                    <td className="p-4 text-slate-600 font-mono text-sm">{item.productSkuSnapshot}</td>
                    <td className="p-4 text-slate-700 text-right font-medium">₹{Number(item.unitPriceSnapshot).toFixed(2)}</td>
                    <td className="p-4 text-slate-900 text-right font-bold">{item.quantity}</td>
                    <td className="p-4 pr-6 text-slate-900 text-right font-bold">₹{lineTotal.toFixed(2)}</td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot className="bg-slate-50/80 border-t-2 border-slate-200">
              <tr>
                <td colSpan={4} className="p-5 text-right font-bold text-slate-600 uppercase tracking-wider text-sm">
                  Grand Total
                </td>
                <td className="p-5 pr-6 text-right font-bold text-2xl text-blue-600">
                  ₹{grandTotal.toFixed(2)}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ChallanDetail;
