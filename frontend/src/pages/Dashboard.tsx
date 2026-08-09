import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { getCustomers } from '../api/customer.api';
import { getProducts } from '../api/product.api';
import { getChallans } from '../api/challan.api';

const Dashboard = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalCustomers: 0,
    totalProducts: 0,
    lowStockProducts: 0,
    draftChallans: 0,
    confirmedChallans: 0,
    cancelledChallans: 0,
  });

  useEffect(() => {
    const fetchStats = async () => {
      setLoading(true);
      try {
        const role = user?.role;
        // Role-based visibility flags
        const canSeeCustomers = role === 'ADMIN' || role === 'SALES';
        const canSeeProducts = role === 'ADMIN' || role === 'WAREHOUSE';
        const canSeeChallans = role === 'ADMIN' || role === 'SALES';

        // Conditional fetches
        let custPromise: Promise<any> = Promise.resolve(null);
        if (canSeeCustomers) {
          custPromise = getCustomers({ limit: 1 }).catch(() => null);
        }

        let prodPromise: Promise<any> = Promise.resolve(null);
        let lowStockPromise: Promise<any> = Promise.resolve(null);
        if (canSeeProducts) {
          prodPromise = getProducts({ limit: 1 }).catch(() => null);
          lowStockPromise = getProducts({ limit: 1, lowStockOnly: true }).catch(() => null);
        }

        let draftPromise: Promise<any> = Promise.resolve(null);
        let confirmedPromise: Promise<any> = Promise.resolve(null);
        let cancelledPromise: Promise<any> = Promise.resolve(null);
        if (canSeeChallans) {
          draftPromise = getChallans({ limit: 1, status: 'DRAFT' }).catch(() => null);
          confirmedPromise = getChallans({ limit: 1, status: 'CONFIRMED' }).catch(() => null);
          cancelledPromise = getChallans({ limit: 1, status: 'CANCELLED' }).catch(() => null);
        }

        const [
          custRes,
          prodRes,
          lowStockRes,
          draftRes,
          confirmedRes,
          cancelledRes
        ] = await Promise.all([
          custPromise,
          prodPromise,
          lowStockPromise,
          draftPromise,
          confirmedPromise,
          cancelledPromise
        ]);

        setStats({
          totalCustomers: custRes?.success ? custRes.data.total : 0,
          totalProducts: prodRes?.success ? prodRes.data.total : 0,
          lowStockProducts: lowStockRes?.success ? lowStockRes.data.total : 0,
          draftChallans: draftRes?.success ? draftRes.data.total : 0,
          confirmedChallans: confirmedRes?.success ? confirmedRes.data.total : 0,
          cancelledChallans: cancelledRes?.success ? cancelledRes.data.total : 0,
        });
      } catch (error) {
        console.error('Error fetching dashboard stats:', error);
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      fetchStats();
    }
  }, [user]);

  const canSeeCustomers = user?.role === 'ADMIN' || user?.role === 'SALES';
  const canSeeProducts = user?.role === 'ADMIN' || user?.role === 'WAREHOUSE';
  const canSeeChallans = user?.role === 'ADMIN' || user?.role === 'SALES';

  if (loading) {
    return (
      <div className="p-6">
        <h1 className="text-2xl font-bold text-gray-800 mb-6">Dashboard</h1>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 animate-pulse">
              <div className="h-4 bg-gray-200 rounded w-1/2 mb-4"></div>
              <div className="h-8 bg-gray-200 rounded w-1/3"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="w-full">
      <div className="mb-8">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Dashboard Overview</h1>
        <p className="text-slate-500 mt-1">Here's what's happening with your business today.</p>
      </div>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {canSeeCustomers && (
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 flex flex-col justify-between hover:shadow-md transition-shadow group cursor-pointer">
            <h3 className="text-slate-500 font-medium text-sm">Total Customers</h3>
            <div className="mt-4 flex items-center justify-between">
              <span className="text-4xl font-bold text-slate-900">{stats.totalCustomers}</span>
              <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-colors">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"></path></svg>
              </div>
            </div>
          </div>
        )}

        {canSeeProducts && (
          <>
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 flex flex-col justify-between hover:shadow-md transition-shadow group cursor-pointer">
              <h3 className="text-slate-500 font-medium text-sm">Total Products</h3>
              <div className="mt-4 flex items-center justify-between">
                <span className="text-4xl font-bold text-slate-900">{stats.totalProducts}</span>
                <div className="w-12 h-12 rounded-xl bg-indigo-50 flex items-center justify-center text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"></path></svg>
                </div>
              </div>
            </div>
            
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 flex flex-col justify-between hover:shadow-md transition-shadow group cursor-pointer">
              <h3 className="text-slate-500 font-medium text-sm">Low Stock Alerts</h3>
              <div className="mt-4 flex items-center justify-between">
                <span className={`text-4xl font-bold ${stats.lowStockProducts > 0 ? 'text-amber-600' : 'text-slate-900'}`}>
                  {stats.lowStockProducts}
                </span>
                <div className="w-12 h-12 rounded-xl bg-amber-50 flex items-center justify-center text-amber-600 group-hover:bg-amber-500 group-hover:text-white transition-colors">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path></svg>
                </div>
              </div>
            </div>
          </>
        )}

        {canSeeChallans && (
          <>
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 flex flex-col justify-between hover:shadow-md transition-shadow group cursor-pointer">
              <h3 className="text-slate-500 font-medium text-sm">Draft Challans</h3>
              <div className="mt-4 flex items-center justify-between">
                <span className="text-4xl font-bold text-slate-900">{stats.draftChallans}</span>
                <div className="w-12 h-12 rounded-xl bg-slate-50 flex items-center justify-center text-slate-600 group-hover:bg-slate-700 group-hover:text-white transition-colors">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 flex flex-col justify-between hover:shadow-md transition-shadow group cursor-pointer">
              <h3 className="text-slate-500 font-medium text-sm">Confirmed Challans</h3>
              <div className="mt-4 flex items-center justify-between">
                <span className="text-4xl font-bold text-slate-900">{stats.confirmedChallans}</span>
                <div className="w-12 h-12 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-600 group-hover:bg-emerald-500 group-hover:text-white transition-colors">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 flex flex-col justify-between hover:shadow-md transition-shadow group cursor-pointer">
              <h3 className="text-slate-500 font-medium text-sm">Cancelled Challans</h3>
              <div className="mt-4 flex items-center justify-between">
                <span className="text-4xl font-bold text-slate-900">{stats.cancelledChallans}</span>
                <div className="w-12 h-12 rounded-xl bg-rose-50 flex items-center justify-center text-rose-600 group-hover:bg-rose-500 group-hover:text-white transition-colors">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
