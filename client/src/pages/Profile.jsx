import React, { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import axios from 'axios';
import { User, Mail, Phone, Shield, CheckCircle, Clock } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Profile() {
  const { user, fetchUser } = useContext(AuthContext);
  const [formData, setFormData] = useState({
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    phone: user?.phone || ''
  });
  const [message, setMessage] = useState({ text: '', type: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await axios.put('http://localhost:5001/api/user/profile', formData);
      setMessage({ text: 'Profile updated successfully!', type: 'success' });
      await fetchUser();
    } catch (err) {
      setMessage({ text: 'Failed to update profile', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  if (!user) return null;

  return (
    <div className="max-w-4xl mx-auto py-8">
      <div className="flex flex-col md:flex-row gap-8">
        {/* Left: Account Summary */}
        <div className="w-full md:w-1/3 space-y-6">
          <div className="glass rounded-3xl p-8 border border-white/5 relative overflow-hidden text-center">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 to-indigo-600" />
            <div className="w-24 h-24 rounded-full bg-blue-500/10 border border-blue-500/20 flex items-center justify-center mx-auto mb-4">
               <User className="w-12 h-12 text-blue-400" />
            </div>
            <h2 className="text-xl font-bold">{user.firstName ? `${user.firstName} ${user.lastName}` : 'Anonymous Trader'}</h2>
            <p className="text-slate-500 text-sm mt-1">{user.email}</p>
            
            <div className={`mt-6 inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-widest ${
              user.kycStatus === 'verified' ? 'bg-green-500/10 text-green-400' : 
              user.kycStatus === 'pending' ? 'bg-amber-500/10 text-amber-400' : 'bg-rose-500/10 text-rose-400'
            }`}>
              {user.kycStatus === 'verified' ? <CheckCircle className="w-3 h-3" /> : <Clock className="w-3 h-3" />}
              KYC {user.kycStatus}
            </div>
          </div>

          <div className="glass rounded-3xl p-6 border border-white/5 space-y-4">
            <h3 className="font-bold flex items-center gap-2 mb-4">
              <Shield className="w-4 h-4 text-indigo-400" /> Security Status
            </h3>
            <div className="flex justify-between items-center py-3 border-b border-white/5">
               <span className="text-sm text-slate-400 italic">Account Status</span>
               <span className="text-sm font-bold text-green-400">Active</span>
            </div>
            <div className="flex justify-between items-center py-3 border-b border-white/5">
               <span className="text-sm text-slate-400 italic">2FA</span>
               <span className="text-sm font-bold text-slate-500">Disabled</span>
            </div>
            {user.kycStatus !== 'verified' && (
              <Link to="/kyc" className="block text-center w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-bold transition-all transform hover:-translate-y-1 mt-4">
                Complete Verification
              </Link>
            )}
          </div>
        </div>

        {/* Right: Personal Details Form */}
        <div className="flex-1">
          <div className="glass rounded-3xl p-8 border border-white/5 h-full">
            <h2 className="text-2xl font-bold mb-8">Personal Information</h2>
            
            {message.text && (
              <div className={`p-4 rounded-xl mb-6 flex items-center gap-3 border ${message.type === 'success' ? 'bg-green-500/10 text-green-400 border-green-500/20' : 'bg-rose-500/10 text-rose-400 border-rose-500/20'}`}>
                {message.text}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-widest text-slate-500">First Name</label>
                  <div className="relative">
                    <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-600" />
                    <input 
                      type="text" 
                      className="w-full bg-white/5 border border-white/10 rounded-xl pl-12 pr-4 py-3 outline-none focus:border-blue-500 transition-all text-white"
                      value={formData.firstName}
                      onChange={e => setFormData({...formData, firstName: e.target.value})}
                      placeholder="Enter first name"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-widest text-slate-500">Last Name</label>
                  <div className="relative">
                    <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-600" />
                    <input 
                      type="text" 
                      className="w-full bg-white/5 border border-white/10 rounded-xl pl-12 pr-4 py-3 outline-none focus:border-blue-500 transition-all text-white"
                      value={formData.lastName}
                      onChange={e => setFormData({...formData, lastName: e.target.value})}
                      placeholder="Enter last name"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-widest text-slate-500">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-600" />
                  <input 
                    type="email" 
                    readOnly
                    className="w-full bg-white/5 border border-white/10 rounded-xl pl-12 pr-4 py-3 text-slate-500 cursor-not-allowed"
                    value={user.email}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-widest text-slate-500">Phone Number</label>
                <div className="relative">
                  <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-600" />
                  <input 
                    type="text" 
                    className="w-full bg-white/5 border border-white/10 rounded-xl pl-12 pr-4 py-3 outline-none focus:border-blue-500 transition-all text-white"
                    value={formData.phone}
                    onChange={e => setFormData({...formData, phone: e.target.value})}
                    placeholder="+1 (555) 000-0000"
                  />
                </div>
              </div>

              <div className="pt-4">
                <button 
                  type="submit" 
                  disabled={loading}
                  className="w-full py-4 bg-gradient-to-r from-blue-600 to-indigo-700 hover:from-blue-500 hover:to-indigo-600 text-white font-bold rounded-2xl shadow-xl shadow-blue-900/40 transform active:scale-95 transition-all flex items-center justify-center gap-2"
                >
                  {loading ? 'Saving...' : 'Update Individual Account'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
