import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getCustomerById, addCustomerNote } from '../../api/customer.api';
import type { Customer } from '../../types/customer';

const CustomerDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [note, setNote] = useState('');
  const [addingNote, setAddingNote] = useState(false);
  const [noteError, setNoteError] = useState<string | null>(null);

  useEffect(() => {
    if (id) {
      fetchCustomer();
    }
  }, [id]);

  const fetchCustomer = async () => {
    try {
      setLoading(true);
      const res = await getCustomerById(id as string);
      if (res.success) {
        setCustomer(res.data);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load customer');
    } finally {
      setLoading(false);
    }
  };

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!note.trim()) return;

    try {
      setAddingNote(true);
      setNoteError(null);
      const res = await addCustomerNote(id as string, note);
      if (res.success) {
        setNote('');
        // Refresh customer to get updated notes
        await fetchCustomer();
      }
    } catch (err: any) {
      setNoteError(err.response?.data?.message || 'Failed to add note');
    } finally {
      setAddingNote(false);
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

  if (error || !customer) {
    return <div className="p-6 text-red-500">{error || 'Customer not found'}</div>;
  }

  const sortedNotes = [...(customer.notes || [])].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  return (
    <div className="w-full max-w-5xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <button onClick={() => navigate('/customers')} className="text-blue-600 hover:text-blue-700 font-medium mb-3 text-sm flex items-center gap-1 transition-colors">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"></path></svg>
            Back to Customers
          </button>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">{customer.name}</h1>
        </div>
        <button
          onClick={() => navigate(`/customers/${customer.id}/edit`)}
          className="bg-white hover:bg-slate-50 text-slate-700 px-5 py-2.5 rounded-xl font-medium transition-all shadow-sm border border-slate-200 focus:ring-4 focus:ring-slate-100 flex items-center justify-center gap-2"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"></path></svg>
          Edit Customer
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="p-6 sm:p-8 border-b border-slate-100">
              <h2 className="text-xl font-bold text-slate-900">Customer Details</h2>
            </div>
            <div className="p-6 sm:p-8">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-6 gap-x-8">
                <div>
                  <span className="block text-sm font-medium text-slate-500 mb-1">Mobile</span>
                  <span className="text-base text-slate-900 font-medium">{customer.mobile}</span>
                </div>
                <div>
                  <span className="block text-sm font-medium text-slate-500 mb-1">Email</span>
                  <span className="text-base text-slate-900 font-medium">{customer.email || '-'}</span>
                </div>
                <div>
                  <span className="block text-sm font-medium text-slate-500 mb-1">Business Name</span>
                  <span className="text-base text-slate-900 font-medium">{customer.businessName || '-'}</span>
                </div>
                <div>
                  <span className="block text-sm font-medium text-slate-500 mb-1">GST Number</span>
                  <span className="text-base text-slate-900 font-medium">{customer.gstNumber || '-'}</span>
                </div>
                <div>
                  <span className="block text-sm font-medium text-slate-500 mb-1">Type</span>
                  <span className="text-base text-slate-900 font-medium capitalize">{customer.customerType.toLowerCase()}</span>
                </div>
                <div>
                  <span className="block text-sm font-medium text-slate-500 mb-1">Status</span>
                  <span className="inline-flex px-2.5 py-1 text-xs font-semibold rounded-md bg-slate-100 text-slate-800 border border-slate-200">
                    {customer.status}
                  </span>
                </div>
                <div>
                  <span className="block text-sm font-medium text-slate-500 mb-1">Follow Up Date</span>
                  <span className="text-base text-slate-900 font-medium">
                    {customer.followUpDate ? new Date(customer.followUpDate).toLocaleDateString() : '-'}
                  </span>
                </div>
                <div className="sm:col-span-2">
                  <span className="block text-sm font-medium text-slate-500 mb-1">Address</span>
                  <span className="text-base text-slate-900 font-medium">{customer.address || '-'}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-8">
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="p-6 border-b border-slate-100">
              <h2 className="text-xl font-bold text-slate-900">Notes & Activity</h2>
            </div>
            
            <div className="p-6">
              <form onSubmit={handleAddNote} className="mb-8">
                <textarea
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Add a new note..."
                  rows={3}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 focus:bg-white transition-all text-sm text-slate-900 mb-3 resize-none"
                  required
                />
                {noteError && <p className="text-red-600 text-sm mb-3 bg-red-50 p-2 rounded-md">{noteError}</p>}
                <button
                  type="submit"
                  disabled={addingNote || !note.trim()}
                  className="w-full bg-slate-900 hover:bg-slate-800 text-white py-2.5 rounded-xl font-medium disabled:opacity-50 transition-all shadow-sm focus:ring-4 focus:ring-slate-900/30"
                >
                  {addingNote ? 'Adding...' : 'Add Note'}
                </button>
              </form>

              <div className="space-y-4 max-h-96 overflow-y-auto pr-2 custom-scrollbar">
                {sortedNotes.length === 0 ? (
                  <div className="text-center py-8">
                    <p className="text-slate-500 text-sm font-medium">No notes added yet.</p>
                  </div>
                ) : (
                  sortedNotes.map((n) => (
                    <div key={n.id} className="bg-slate-50 p-4 rounded-xl border border-slate-100 relative group">
                      <p className="text-slate-800 text-sm whitespace-pre-wrap leading-relaxed">{n.note}</p>
                      <p className="text-slate-400 text-xs mt-3 font-medium">
                        {new Date(n.createdAt).toLocaleString(undefined, {
                          month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
                        })}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CustomerDetail;
