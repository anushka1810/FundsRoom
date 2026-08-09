
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Login from './pages/Login';
import ProtectedRoute from './routes/ProtectedRoute';
import Layout from './components/common/Layout';

import CustomerList from './pages/customers/CustomerList';
import CustomerForm from './pages/customers/CustomerForm';
import CustomerDetail from './pages/customers/CustomerDetail';

import ProductList from './pages/products/ProductList';
import ProductForm from './pages/products/ProductForm';

import ChallanList from './pages/challans/ChallanList';
import ChallanForm from './pages/challans/ChallanForm';
import ChallanDetail from './pages/challans/ChallanDetail';

// Placeholder components
const Dashboard = () => (
  <div className="p-6 bg-white rounded-lg shadow-sm border border-slate-200">
    <h2 className="text-xl font-semibold text-slate-800">Coming soon &mdash; Dashboard</h2>
    <p className="mt-2 text-slate-500">Overview metrics will be displayed here.</p>
  </div>
);

const App = () => {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          
          <Route element={<Layout />}>
            <Route path="/" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
            
            {/* Customers */}
            <Route path="/customers" element={<ProtectedRoute allowedRoles={['ADMIN', 'SALES']}><CustomerList /></ProtectedRoute>} />
            <Route path="/customers/new" element={<ProtectedRoute allowedRoles={['ADMIN', 'SALES']}><CustomerForm /></ProtectedRoute>} />
            <Route path="/customers/:id" element={<ProtectedRoute allowedRoles={['ADMIN', 'SALES']}><CustomerDetail /></ProtectedRoute>} />
            <Route path="/customers/:id/edit" element={<ProtectedRoute allowedRoles={['ADMIN', 'SALES']}><CustomerForm /></ProtectedRoute>} />
            
            {/* Products */}
            <Route path="/products" element={<ProtectedRoute allowedRoles={['ADMIN', 'WAREHOUSE']}><ProductList /></ProtectedRoute>} />
            <Route path="/products/new" element={<ProtectedRoute allowedRoles={['ADMIN', 'WAREHOUSE']}><ProductForm /></ProtectedRoute>} />
            <Route path="/products/:id/edit" element={<ProtectedRoute allowedRoles={['ADMIN', 'WAREHOUSE']}><ProductForm /></ProtectedRoute>} />
            
            {/* Challans */}
            <Route path="/challans" element={<ProtectedRoute allowedRoles={['ADMIN', 'SALES']}><ChallanList /></ProtectedRoute>} />
            <Route path="/challans/new" element={<ProtectedRoute allowedRoles={['ADMIN', 'SALES']}><ChallanForm /></ProtectedRoute>} />
            <Route path="/challans/:id" element={<ProtectedRoute allowedRoles={['ADMIN', 'SALES']}><ChallanDetail /></ProtectedRoute>} />
          </Route>
          
          {/* Catch all */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
};

export default App;
