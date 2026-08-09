import { useAuth } from '../../context/AuthContext';

const Dashboard = () => {
  const { user } = useAuth();

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
          Welcome back, {user?.role}
        </h2>
        <p className="mt-2 text-gray-600 dark:text-gray-400">
          Here's an overview of your operations today.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Placeholder cards for metrics */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700 hover:shadow-md transition-shadow">
          <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">Total Customers</h3>
          <p className="mt-2 text-3xl font-bold text-gray-900 dark:text-white">...</p>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700 hover:shadow-md transition-shadow">
          <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">Low Stock Products</h3>
          <p className="mt-2 text-3xl font-bold text-red-600 dark:text-red-400">...</p>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700 hover:shadow-md transition-shadow">
          <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">Draft Challans</h3>
          <p className="mt-2 text-3xl font-bold text-amber-600 dark:text-amber-400">...</p>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
