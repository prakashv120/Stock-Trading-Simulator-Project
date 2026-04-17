import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, Link } from 'react-router-dom';
import { AuthContext } from './context/AuthContext';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Trade from './pages/Trade';
import Portfolio from './pages/Portfolio';
import Profile from './pages/Profile';
import KYC from './pages/KYC';
import Wallet from './pages/Wallet';
import { LayoutDashboard, LineChart, PieChart, Wallet as WalletIcon, User, LogOut } from 'lucide-react';

const ProtectedRoute = ({ children }) => {
  const { user, loading } = React.useContext(AuthContext);
  if (loading) return <div className="min-h-screen flex items-center justify-center text-xl text-blue-400">Loading...</div>;
  if (!user) return <Navigate to="/login" />;
  return children;
};

const NavLink = ({ to, icon: Icon, children }) => (
  <Link 
    to={to} 
    className="flex items-center gap-2 px-4 py-2 rounded-lg hover:bg-white/5 transition-all text-slate-400 hover:text-white"
  >
    <Icon className="w-5 h-5" />
    <span className="font-medium">{children}</span>
  </Link>
);

const Layout = ({ children }) => {
  const { user, logout } = React.useContext(AuthContext);
  return (
    <div className="min-h-screen flex flex-col bg-[#0B0E14] text-slate-200 font-sans">
      <nav className="border-b border-white/5 bg-[#0B0E14]/80 backdrop-blur-xl sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-16 flex justify-between items-center">
          <div className="flex items-center gap-10">
            <h1 className="text-xl font-black italic tracking-tighter text-white uppercase group cursor-pointer">
              <span className="text-blue-500 group-hover:text-blue-400 transition-colors">Nexus</span>Trade
            </h1>
            <div className="hidden md:flex items-center gap-2">
              <NavLink to="/dashboard" icon={LayoutDashboard}>Dashboard</NavLink>
              <NavLink to="/trade" icon={LineChart}>Trade</NavLink>
              <NavLink to="/portfolio" icon={PieChart}>Portfolio</NavLink>
              <NavLink to="/wallet" icon={WalletIcon}>Wallet</NavLink>
            </div>
          </div>
          
          {user && (
            <div className="flex items-center gap-4">
              <div className="hidden lg:flex items-center gap-3 bg-white/5 rounded-full px-4 py-1.5 border border-white/5">
                <div className="flex flex-col items-end">
                  <span className="text-[10px] uppercase tracking-widest text-slate-500 font-bold">Estimated Balance</span>
                  <span className="text-sm font-mono text-green-400 font-bold">${user.balance.toFixed(2)}</span>
                </div>
              </div>
              
              <Link to="/profile" className="flex items-center gap-3 bg-white/5 hover:bg-white/10 p-1.5 pr-4 rounded-full border border-white/5 transition-all">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white font-bold text-xs shadow-lg shadow-blue-500/20">
                  {user.email[0].toUpperCase()}
                </div>
                <div className="flex flex-col leading-none">
                  <span className="text-xs font-bold text-white">{user.firstName || 'User'}</span>
                  <span className="text-[10px] text-slate-500 mt-1">{user.kycStatus === 'verified' ? 'Verified' : 'Unverified'}</span>
                </div>
              </Link>

              <button 
                onClick={logout}
                className="p-2 text-slate-500 hover:text-rose-400 hover:bg-rose-400/10 rounded-lg transition-all"
              >
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          )}
        </div>
      </nav>
      <main className="flex-1 max-w-7xl w-full mx-auto p-6">
        {children}
      </main>
    </div>
  );
};

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        
        <Route path="/dashboard" element={<ProtectedRoute><Layout><Dashboard /></Layout></ProtectedRoute>} />
        <Route path="/trade" element={<ProtectedRoute><Layout><Trade /></Layout></ProtectedRoute>} />
        <Route path="/portfolio" element={<ProtectedRoute><Layout><Portfolio /></Layout></ProtectedRoute>} />
        <Route path="/profile" element={<ProtectedRoute><Layout><Profile /></Layout></ProtectedRoute>} />
        <Route path="/kyc" element={<ProtectedRoute><Layout><KYC /></Layout></ProtectedRoute>} />
        <Route path="/wallet" element={<ProtectedRoute><Layout><Wallet /></Layout></ProtectedRoute>} />

        <Route path="*" element={<Navigate to="/dashboard" />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
