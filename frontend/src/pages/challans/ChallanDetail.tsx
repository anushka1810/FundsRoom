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
    <div className="p-6 max-w-5xl mx-auto">
      <div className="flex justify-between items-start mb-6">
        <div>
          <button onClick={() => navigate('/challans')} className="text-blue-600 hover:underline mb-2 text-sm inline-block">
            &larr; Back to Challans
          </button>
          <h1 className="text-3xl font-bold text-gray-800 flex items-center gap-3">
            Challan {challan.challanNumber}
            <span className={`px-3 py-1 text-sm font-semibold rounded-full border ${getStatusBadgeColor(challan.status)}`}>
              {challan.status}
            </span>
          </h1>
        </div>
        
        <div className="flex gap-2">
          {challan.status === 'DRAFT' && (
            <button
              onClick={handleConfirm}
              disabled={actionLoading}
              className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg font-medium transition-colors disabled:opacity-50"
            >
              {actionLoading ? 'Processing...' : 'Confirm'}
            </button>
          )}
          {challan.status !== 'CANCELLED' && (
            <button
              onClick={handleCancel}
              disabled={actionLoading}
              className="bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 px-4 py-2 rounded-lg font-medium transition-colors disabled:opacity-50"
            >
              {actionLoading ? 'Processing...' : 'Cancel'}
            </button>
          )}
        </div>
      </div>

      {conflictError && (
        <div className="mb-6 p-4 bg-red-100 border-l-4 border-red-600 text-red-800 rounded-md shadow-sm flex items-start">
          <svg className="w-6 h-6 mr-2 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path>
          </svg>
          <div>
            <h3 className="font-bold text-lg">Stock Conflict</h3>
            <p>{conflictError}</p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 md:col-span-2">
          <h2 className="text-lg font-semibold mb-4 text-gray-800 border-b pb-2">Customer Details</h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <span className="block text-sm text-gray-500">Name</span>
              <span className="font-medium">{challan.customer?.name}</span>
            </div>
            <div>
              <span className="block text-sm text-gray-500">Mobile</span>
              <span className="font-medium">{challan.customer?.mobile}</span>
            </div>
            <div>
              <span className="block text-sm text-gray-500">Business Name</span>
              <span className="font-medium">{challan.customer?.businessName || '-'}</span>
            </div>
            <div>
              <span className="block text-sm text-gray-500">Email</span>
              <span className="font-medium">{challan.customer?.email || '-'}</span>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h2 className="text-lg font-semibold mb-4 text-gray-800 border-b pb-2">Order Info</h2>
          <div className="space-y-4">
            <div>
              <span className="block text-sm text-gray-500">Created At</span>
              <span className="font-medium">{new Date(challan.createdAt).toLocaleString()}</span>
            </div>
            <div>
              <span className="block text-sm text-gray-500">Total Quantity</span>
              <span className="font-medium text-lg">{challan.totalQuantity} items</span>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="p-4 border-b border-gray-200 bg-gray-50">
          <h2 className="text-lg font-semibold text-gray-800">Line Items</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-gray-200 text-gray-600 text-sm uppercase tracking-wider bg-white">
                <th className="p-4 font-medium">Product Name</th>
                <th className="p-4 font-medium">SKU</th>
                <th className="p-4 font-medium text-right">Unit Price</th>
                <th className="p-4 font-medium text-right">Quantity</th>
                <th className="p-4 font-medium text-right">Line Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 bg-white">
              {challan.items?.map((item) => {
                const lineTotal = Number(item.unitPriceSnapshot) * item.quantity;
                grandTotal += lineTotal;
                return (
                  <tr key={item.id} className="hover:bg-gray-50">
                    <td className="p-4 text-gray-800 font-medium">{item.productNameSnapshot}</td>
                    <td className="p-4 text-gray-600">{item.productSkuSnapshot}</td>
                    <td className="p-4 text-gray-800 text-right">₹{Number(item.unitPriceSnapshot).toFixed(2)}</td>
                    <td className="p-4 text-gray-800 text-right font-medium">{item.quantity}</td>
                    <td className="p-4 text-gray-800 text-right font-medium">₹{lineTotal.toFixed(2)}</td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot className="bg-gray-50">
              <tr>
                <td colSpan={4} className="p-4 text-right font-bold text-gray-800 uppercase">
                  Grand Total:
                </td>
                <td className="p-4 text-right font-bold text-lg text-blue-700">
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
