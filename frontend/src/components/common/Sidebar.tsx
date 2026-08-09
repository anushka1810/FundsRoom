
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
    <div className="flex flex-col w-64 min-h-screen bg-slate-900 border-r border-slate-800 text-slate-300">
      <div className="flex items-center h-16 px-6 border-b border-slate-800 bg-slate-900/50">
        <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
          <span className="text-blue-500">funds</span>Room
        </h1>
      </div>
      
      <div className="flex flex-col flex-1 py-6 overflow-y-auto">
        <nav className="flex-1 px-4 space-y-1">
          <div className="px-2 mb-4 text-xs font-semibold tracking-wider text-slate-500 uppercase">
            Menu
          </div>
          {visibleLinks.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg font-medium transition-all duration-200 ${
                  isActive
                    ? 'bg-blue-600/10 text-blue-400'
                    : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-200'
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>
      </div>
      
      {user && (
        <div className="p-4 border-t border-slate-800">
          <div className="flex items-center gap-3 px-3 py-2 rounded-lg bg-slate-800/50">
            <div className="flex items-center justify-center w-8 h-8 rounded-full bg-blue-600 text-white font-bold uppercase">
              {user.name.charAt(0)}
            </div>
            <div className="flex flex-col">
              <span className="text-sm font-medium text-white">{user.name}</span>
              <span className="text-xs text-slate-500 capitalize">{user.role.toLowerCase()}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Sidebar;
