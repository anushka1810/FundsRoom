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
    <div className="p-6 max-w-5xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <div>
          <button onClick={() => navigate('/customers')} className="text-blue-600 hover:underline mb-2 text-sm">
            &larr; Back to Customers
          </button>
          <h1 className="text-3xl font-bold text-gray-800">{customer.name}</h1>
        </div>
        <button
          onClick={() => navigate(`/customers/${customer.id}/edit`)}
          className="bg-gray-100 hover:bg-gray-200 text-gray-800 px-4 py-2 rounded-lg font-medium transition-colors border border-gray-300"
        >
          Edit Customer
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 space-y-6">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h2 className="text-xl font-semibold mb-4 border-b pb-2">Customer Details</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <span className="block text-sm text-gray-500">Mobile</span>
                <span className="font-medium">{customer.mobile}</span>
              </div>
              <div>
                <span className="block text-sm text-gray-500">Email</span>
                <span className="font-medium">{customer.email || '-'}</span>
              </div>
              <div>
                <span className="block text-sm text-gray-500">Business Name</span>
                <span className="font-medium">{customer.businessName || '-'}</span>
              </div>
              <div>
                <span className="block text-sm text-gray-500">GST Number</span>
                <span className="font-medium">{customer.gstNumber || '-'}</span>
              </div>
              <div>
                <span className="block text-sm text-gray-500">Type</span>
                <span className="font-medium capitalize">{customer.customerType.toLowerCase()}</span>
              </div>
              <div>
                <span className="block text-sm text-gray-500">Status</span>
                <span className="font-medium">{customer.status}</span>
              </div>
              <div>
                <span className="block text-sm text-gray-500">Follow Up Date</span>
                <span className="font-medium">
                  {customer.followUpDate ? new Date(customer.followUpDate).toLocaleDateString() : '-'}
                </span>
              </div>
              <div className="sm:col-span-2">
                <span className="block text-sm text-gray-500">Address</span>
                <span className="font-medium">{customer.address || '-'}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h2 className="text-xl font-semibold mb-4 border-b pb-2">Notes & Activity</h2>
            
            <form onSubmit={handleAddNote} className="mb-6">
              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Add a new note..."
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none mb-2"
                required
              />
              {noteError && <p className="text-red-500 text-sm mb-2">{noteError}</p>}
              <button
                type="submit"
                disabled={addingNote || !note.trim()}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-lg font-medium disabled:opacity-50 transition-colors"
              >
                {addingNote ? 'Adding...' : 'Add Note'}
              </button>
            </form>

            <div className="space-y-4 max-h-96 overflow-y-auto pr-2">
              {sortedNotes.length === 0 ? (
                <p className="text-gray-500 text-center text-sm">No notes added yet.</p>
              ) : (
                sortedNotes.map((n) => (
                  <div key={n.id} className="bg-gray-50 p-3 rounded border border-gray-100">
                    <p className="text-gray-800 text-sm whitespace-pre-wrap">{n.note}</p>
                    <p className="text-gray-400 text-xs mt-2 text-right">
                      {new Date(n.createdAt).toLocaleString()}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CustomerDetail;
