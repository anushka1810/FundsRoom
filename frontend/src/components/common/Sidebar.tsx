import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const Sidebar = () => {
  const { user } = useAuth();

  const links = [
    { to: '/', label: 'Dashboard', roles: ['ADMIN', 'SALES', 'WAREHOUSE', 'ACCOUNTS'] },
    { to: '/customers', label: 'Customers', roles: ['ADMIN', 'SALES'] },
    { to: '/products', label: 'Products', roles: ['ADMIN', 'WAREHOUSE'] },
    { to: '/challans', label: 'Challans', roles: ['ADMIN', 'SALES'] },
  ];

  const visibleLinks = links.filter((link) => user && link.roles.includes(user.role));

  return (
    <div className="flex flex-col w-64 min-h-screen text-white bg-slate-900 border-r border-slate-800">
      <div className="flex items-center justify-center h-16 border-b border-slate-800">
        <h1 className="text-xl font-bold tracking-wider text-white">AGASTYA</h1>
      </div>
      <nav className="flex-1 px-3 py-6 space-y-1">
        {visibleLinks.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            className={({ isActive }) =>
              `block px-4 py-2.5 rounded-md font-medium transition-colors ${
                isActive
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`
            }
          >
            {link.label}
          </NavLink>
        ))}
      </nav>
    </div>
  );
};

export default Sidebar;
