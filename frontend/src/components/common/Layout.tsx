import React from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import { useAuth } from '../../context/AuthContext';

const Layout = () => {
  const { user, logout } = useAuth();

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar />
      <div className="flex flex-col flex-1">
        <header className="flex items-center justify-between h-16 px-8 bg-white border-b border-slate-200 shadow-sm">
          <div className="text-lg font-semibold text-slate-800">
            Welcome, {user?.name}
          </div>
          <div className="flex items-center space-x-5">
            <span className="px-3 py-1 text-xs font-bold tracking-wider text-blue-700 uppercase bg-blue-100 rounded-full">
              {user?.role}
            </span>
            <button
              onClick={logout}
              className="text-sm font-medium text-slate-600 hover:text-red-600 transition-colors"
            >
              Logout
            </button>
          </div>
        </header>
        <main className="flex-1 p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default Layout;
