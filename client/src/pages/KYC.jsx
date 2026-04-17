import React, { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import axios from 'axios';
import { ShieldCheck, Upload, AlertCircle, CheckCircle2, FileText, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function KYC() {
  const { user, fetchUser } = useContext(AuthContext);
  const [document, setDocument] = useState('');
  const [message, setMessage] = useState({ text: '', type: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!document) return;
    setLoading(true);
    try {
      await axios.post('http://localhost:5001/api/user/kyc', { document });
      setMessage({ text: 'Document submitted for verification!', type: 'success' });
      await fetchUser();
    } catch (err) {
      setMessage({ text: 'Failed to submit KYC', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  if (!user) return null;

  return (
    <div className="max-w-xl mx-auto py-12">
      <Link to="/profile" className="flex items-center gap-2 text-slate-500 hover:text-white mb-8 group transition-colors">
        <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" /> Back to Profile
      </Link>

      <div className="glass rounded-[2rem] p-10 border border-white/5 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 blur-3xl -z-10" />
        <div className="absolute bottom-0 left-0 w-32 h-32 bg-indigo-500/10 blur-3xl -z-10" />

        <div className="text-center mb-10">
          <div className="w-20 h-20 bg-indigo-500/20 rounded-2xl flex items-center justify-center mx-auto mb-6 border border-indigo-500/30">
             <ShieldCheck className="w-10 h-10 text-indigo-400" />
          </div>
          <h2 className="text-3xl font-black italic tracking-tight text-white mb-2">IDENTITY VERIFICATION</h2>
          <p className="text-slate-400">Complete KYC to unlock unlimited trading and fast withdrawals.</p>
        </div>

        {user.kycStatus === 'verified' ? (
          <div className="bg-green-500/10 border border-green-500/20 rounded-2xl p-8 text-center">
             <CheckCircle2 className="w-16 h-16 text-green-400 mx-auto mb-4" />
             <h3 className="text-xl font-bold text-white mb-2">Verified Account</h3>
             <p className="text-slate-400 text-sm">Your identity has been fully verified. You have maximum account limits.</p>
          </div>
        ) : user.kycStatus === 'pending' ? (
          <div className="bg-amber-500/10 border border-amber-500/20 rounded-2xl p-8 text-center">
             <Clock className="w-16 h-16 text-amber-400 mx-auto mb-4 animate-pulse" />
             <h3 className="text-xl font-bold text-white mb-2">Verification Pending</h3>
             <p className="text-slate-400 text-sm">Our compliance team is currently reviewing your document. This typically takes 2-4 hours.</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-8">
            <div className="space-y-4">
              <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 ml-1">Document Type: Passport / National ID</label>
              <div className="group relative">
                <div className="absolute -inset-1 bg-gradient-to-r from-blue-500/50 to-indigo-500/50 rounded-2xl blur opacity-25 group-hover:opacity-100 transition duration-1000 group-hover:duration-200" />
                <div className="relative bg-[#0B0E14] border border-white/10 rounded-2xl p-1">
                   <textarea 
                    className="w-full bg-transparent p-4 text-white outline-none min-h-[120px] resize-none"
                    placeholder="Paste ID proof text or enter document number for simulation..."
                    value={document}
                    onChange={e => setDocument(e.target.value)}
                    required
                  />
                </div>
              </div>
            </div>

            <div className="bg-white/5 rounded-2xl p-4 flex items-start gap-4 border border-white/5">
               <AlertCircle className="w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5" />
               <p className="text-xs text-slate-400 leading-relaxed">
                 Please ensure the document is clear and all details are legible. NexusTrade uses military-grade encryption to secure your sensitive data.
               </p>
            </div>

            <button 
              type="submit" 
              disabled={loading || !document}
              className="w-full py-5 bg-white text-black font-black uppercase italic tracking-widest rounded-3xl hover:bg-slate-200 transition-all flex items-center justify-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed group shadow-[0_0_20px_rgba(255,255,255,0.2)]"
            >
              <Upload className="w-5 h-5 group-hover:-translate-y-1 transition-transform" /> {loading ? 'UPLOADING...' : 'SUBMIT FOR REVIEW'}
            </button>
          </form>
        )}

        <div className="mt-10 flex justify-center gap-8 border-t border-white/5 pt-8">
           <div className="flex flex-col items-center">
              <FileText className="w-4 h-4 text-slate-600 mb-1" />
              <span className="text-[10px] text-slate-600 font-bold uppercase tracking-widest">Encrypted</span>
           </div>
           <div className="flex flex-col items-center">
              <ShieldCheck className="w-4 h-4 text-slate-600 mb-1" />
              <span className="text-[10px] text-slate-600 font-bold uppercase tracking-widest">Authorized</span>
           </div>
        </div>
      </div>
    </div>
  );
}

function Clock({ className }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </svg>
  );
}
