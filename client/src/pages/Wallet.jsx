import React, { useState, useContext, useEffect } from 'react';
import { AuthContext } from '../context/AuthContext';
import axios from 'axios';
import { Wallet as WalletIcon, ArrowUpRight, ArrowDownLeft, History, DollarSign, Plus, Minus, CreditCard } from 'lucide-react';

export default function Wallet() {
  const { user, fetchUser } = useContext(AuthContext);
  const [amount, setAmount] = useState('');
  const [type, setType] = useState('deposit');
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ text: '', type: '' });

  useEffect(() => {
    fetchTransactions();
  }, []);

  const fetchTransactions = async () => {
    try {
      const res = await axios.get('http://localhost:5001/api/user/transactions');
      setTransactions(res.data);
    } catch (err) {
      console.error('Failed to fetch transactions');
    }
  };

  const handleAction = async (e) => {
    e.preventDefault();
    if (!amount || amount <= 0) return;
    setLoading(true);
    setMessage({ text: '', type: '' });

    try {
      const endpoint = type === 'deposit' ? 'deposit' : 'withdraw';
      const res = await axios.post(`http://localhost:5001/api/user/${endpoint}`, { amount: Number(amount) });
      setMessage({ text: res.data.message, type: 'success' });
      setAmount('');
      await fetchUser();
      await fetchTransactions();
    } catch (err) {
      setMessage({ text: err.response?.data?.message || 'Action failed', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  if (!user) return null;

  return (
    <div className="space-y-10 py-6 animate-fade-in">
      <div className="flex flex-col md:flex-row gap-8">
        {/* Left: Balance Card & Action Panel */}
        <div className="w-full md:w-1/2 space-y-8">
          <div className="glass rounded-[2.5rem] p-10 bg-gradient-to-br from-[#1E293B] to-[#0B0E14] border border-white/10 relative overflow-hidden group">
            <div className="absolute -right-20 -top-20 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl group-hover:bg-blue-500/20 transition-colors" />
            
            <div className="flex justify-between items-start relative z-10">
              <div className="space-y-1">
                <span className="text-xs font-black uppercase tracking-[0.2em] text-slate-500">Available Assets</span>
                <div className="text-5xl font-mono font-black text-white leading-tight">
                  <span className="text-blue-500">$</span>{user.balance.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </div>
              </div>
              <div className="bg-white text-black p-4 rounded-3xl rotate-12 group-hover:rotate-0 transition-transform duration-500 shadow-2xl">
                 <WalletIcon className="w-8 h-8 font-black" />
              </div>
            </div>

            <div className="mt-10 flex gap-4 relative z-10">
               <div className="bg-white/5 rounded-2xl p-4 flex-1 border border-white/5">
                  <span className="text-[10px] font-black uppercase tracking-widest text-slate-500 block mb-1">24h Inflow</span>
                  <span className="text-sm font-bold text-green-400 font-mono">+$2,450.00</span>
               </div>
               <div className="bg-white/5 rounded-2xl p-4 flex-1 border border-white/5">
                  <span className="text-[10px] font-black uppercase tracking-widest text-slate-500 block mb-1">24h Outflow</span>
                  <span className="text-sm font-bold text-rose-400 font-mono">-$120.50</span>
               </div>
            </div>
          </div>

          <div className="glass rounded-[2rem] p-8 border border-white/5">
            <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-blue-400" /> Fast Transfer
            </h3>
            
            <div className="flex bg-white/5 p-1 rounded-2xl mb-8">
              <button 
                onClick={() => setType('deposit')}
                className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-bold transition-all ${type === 'deposit' ? 'bg-white text-black' : 'text-slate-400 hover:bg-white/5'}`}
              >
                <Plus className="w-4 h-4" /> Deposit
              </button>
              <button 
                onClick={() => setType('withdraw')}
                className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-bold transition-all ${type === 'withdraw' ? 'bg-white text-black' : 'text-slate-400 hover:bg-white/5'}`}
              >
                <Minus className="w-4 h-4" /> Withdraw
              </button>
            </div>

            <form onSubmit={handleAction} className="space-y-6">
              <div className="space-y-3">
                <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-1">Amount (USD)</label>
                <div className="relative group">
                  <DollarSign className="absolute left-6 top-1/2 -translate-y-1/2 w-6 h-6 text-slate-500 group-focus-within:text-blue-500 transition-colors" />
                  <input 
                    type="number" 
                    step="0.01"
                    className="w-full bg-white/5 border border-white/10 rounded-3xl py-6 pl-16 pr-8 text-3xl font-mono font-bold outline-none focus:border-blue-500/50 focus:bg-white/10 transition-all text-white"
                    placeholder="0.00"
                    value={amount}
                    onChange={e => setAmount(e.target.value)}
                    required
                  />
                </div>
              </div>

              {message.text && (
                <div className={`p-4 rounded-2xl text-center text-sm font-bold border ${message.type === 'success' ? 'bg-green-500/10 text-green-400 border-green-500/20' : 'bg-rose-500/10 text-rose-400 border-rose-500/20'}`}>
                  {message.text}
                </div>
              )}

              <button 
                type="submit" 
                disabled={loading || !amount}
                className={`w-full py-5 rounded-3xl font-black uppercase tracking-widest transform active:scale-95 transition-all shadow-xl ${
                  type === 'deposit' 
                  ? 'bg-blue-600 hover:bg-blue-500 text-white shadow-blue-500/20' 
                  : 'bg-white text-black hover:bg-slate-200'
                }`}
              >
                {loading ? 'Processing...' : `Confirm ${type}`}
              </button>
            </form>
          </div>
        </div>

        {/* Right: History */}
        <div className="flex-1 space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="text-xl font-bold flex items-center gap-2">
              <History className="w-5 h-5 text-slate-400" /> Transaction Logs
            </h3>
            <button className="text-[10px] font-black uppercase p-2 border border-white/10 rounded-lg hover:bg-white/5 transition-all">View All</button>
          </div>

          <div className="space-y-3 max-h-[800px] overflow-y-auto pr-2 custom-scrollbar">
            {transactions.length === 0 ? (
              <div className="py-20 text-center glass rounded-3xl border border-dashed border-white/10">
                 <p className="text-slate-500 font-bold italic uppercase tracking-widest">No history detected</p>
              </div>
            ) : (
              transactions.map((tx) => {
                const isWallet = tx.type === 'deposit' || tx.type === 'withdraw';
                return (
                  <div key={tx._id} className="glass p-5 rounded-3xl border border-white/5 flex justify-between items-center group hover:bg-white/5 transition-all">
                    <div className="flex items-center gap-4">
                      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-transform group-hover:scale-110 ${
                        tx.type === 'deposit' || tx.type === 'SELL' ? 'bg-green-500/10 text-green-400' : 'bg-rose-500/10 text-rose-400'
                      }`}>
                        {tx.type === 'deposit' || tx.type === 'BUY' ? <ArrowDownLeft className="w-6 h-6" /> : <ArrowUpRight className="w-6 h-6" />}
                      </div>
                      <div>
                        <div className="font-black italic uppercase text-white tracking-tight flex items-center gap-2">
                          {tx.type} 
                          {!isWallet && <span className="text-[10px] bg-white/10 px-1.5 py-0.5 rounded text-blue-400">{tx.ticker}</span>}
                        </div>
                        <div className="text-[10px] text-slate-500 font-bold mt-1">
                          {new Date(tx.timestamp).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className={`text-xl font-mono font-black ${tx.type === 'deposit' || tx.type === 'SELL' ? 'text-green-400' : 'text-rose-400'}`}>
                        {tx.type === 'deposit' || tx.type === 'SELL' ? '+' : '-'}${isWallet ? tx.amount?.toFixed(2) : (tx.quantity * tx.price).toFixed(2)}
                      </div>
                      <div className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Confirmed</div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
