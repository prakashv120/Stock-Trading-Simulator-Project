import React, { useContext, useEffect, useState } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import axios from 'axios';
import { PieChart, Wallet, Briefcase, History, TrendingUp, TrendingDown, Target, Zap, ArrowUpRight, ArrowDownRight } from 'lucide-react';

export default function Portfolio() {
  const { user } = useContext(AuthContext);
  const [prices, setPrices] = useState({});
  const [transactions, setTransactions] = useState([]);
  const socket = useSocket();

  useEffect(() => {
    if (!socket) return;
    socket.on('price-update', (newPrices) => setPrices(newPrices));
    
    socket.on('trade-executed', (data) => {
      if (user && data?.userId === user._id) {
        fetchTransactions();
      }
    });

    return () => {
      socket.off('price-update');
      socket.off('trade-executed');
    };
  }, [socket, user?._id]);

  useEffect(() => {
    fetchTransactions();
  }, [user?._id]);

  const fetchTransactions = async () => {
    try {
      const res = await axios.get('http://localhost:5001/api/user/transactions');
      setTransactions(res.data || []);
    } catch (err) {
      console.error('Failed to fetch transactions');
    }
  };

  const totalHoldingsValue = user?.holdings?.reduce((total, holding) => {
    const currentPrice = prices[holding.ticker] || holding.averagePrice;
    return total + (holding.quantity * currentPrice);
  }, 0) || 0;

  const totalNetWorth = (user?.balance || 0) + totalHoldingsValue;
  const totalPnL = user?.holdings?.reduce((total, holding) => {
    const currentPrice = prices[holding.ticker] || holding.averagePrice;
    return total + ((currentPrice - holding.averagePrice) * holding.quantity);
  }, 0) || 0;
  const pnlPercent = totalNetWorth > 0 ? (totalPnL / (totalNetWorth - totalPnL)) * 100 : 0;

  return (
    <div className="space-y-12 animate-fade-in py-6">
      {/* Portfolio Header Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="glass rounded-[2rem] p-8 border border-white/5 bg-[#0B0E14] relative overflow-hidden group">
           <div className="absolute -right-6 -top-6 text-blue-500/5 group-hover:text-blue-500/10 transition-colors"><Zap strokeWidth={1} size={140} /></div>
           <span className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-2 block italic">Total Valuation</span>
           <div className="text-4xl font-mono font-black text-white leading-none">${totalNetWorth.toLocaleString(undefined, { maximumFractionDigits: 0 })}</div>
           <div className={`text-xs font-bold mt-4 flex items-center gap-1 ${totalPnL >= 0 ? 'text-green-400' : 'text-rose-400'}`}>
             {totalPnL >= 0 ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
             {totalPnL >= 0 ? '+' : ''}{totalPnL.toFixed(2)} ({pnlPercent.toFixed(2)}%)
           </div>
        </div>

        <div className="glass rounded-[2rem] p-8 border border-white/5 bg-[#0B0E14] relative overflow-hidden group">
           <div className="absolute -right-6 -top-6 text-green-500/5 group-hover:text-green-500/10 transition-colors"><Wallet strokeWidth={1} size={140} /></div>
           <span className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-2 block italic">Free Margin</span>
           <div className="text-4xl font-mono font-black text-white leading-none">${user?.balance?.toLocaleString()}</div>
           <div className="text-xs font-bold mt-4 text-slate-500">Available for withdrawal</div>
        </div>

        <div className="glass rounded-[2rem] p-8 border border-white/5 bg-[#0B0E14] relative overflow-hidden group">
           <div className="absolute -right-6 -top-6 text-indigo-500/5 group-hover:text-indigo-500/10 transition-colors"><Briefcase strokeWidth={1} size={140} /></div>
           <span className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-2 block italic">Positions</span>
           <div className="text-4xl font-mono font-black text-white leading-none">{user?.holdings?.length || 0}</div>
           <div className="text-xs font-bold mt-4 text-slate-500 italic">Active market exposure</div>
        </div>

        <div className="glass rounded-[2rem] p-8 border border-white/5 bg-gradient-to-br from-indigo-900 to-blue-900 relative overflow-hidden shadow-2xl shadow-indigo-900/40">
           <span className="text-[10px] font-black uppercase tracking-widest text-white/50 mb-2 block italic">Allocation</span>
           <div className="text-4xl font-mono font-black text-white leading-none">
             {totalNetWorth > 0 ? ((totalHoldingsValue / totalNetWorth) * 100).toFixed(1) : 0}%
           </div>
           <div className="text-xs font-bold mt-4 text-white/50">Market to Cash ratio</div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        <div className="xl:col-span-2 space-y-6">
          <div className="flex justify-between items-end border-b border-white/5 pb-4">
             <h3 className="text-xl font-black italic tracking-tight flex items-center gap-2">
               <Target className="w-5 h-5 text-blue-500" /> Active Assets
             </h3>
             <span className="text-[10px] font-black uppercase tracking-widest text-slate-600">Sorted by valuation</span>
          </div>

          <div className="space-y-4">
            {(!user?.holdings || user.holdings.length === 0) ? (
              <div className="glass rounded-[2.5rem] p-20 text-center border-white/5 bg-[#0F1218]">
                <p className="text-slate-500 font-black italic uppercase tracking-widest text-xl mb-6">No active exposure</p>
                <a href="/trade" className="inline-block px-8 py-3 bg-white text-black font-black uppercase italic tracking-widest rounded-3xl hover:bg-slate-200 transition-all shadow-xl shadow-white/10">Build Portfolio</a>
              </div>
            ) : (
              user.holdings.map((holding) => {
                const currentPrice = prices[holding.ticker] || 0;
                const totalValue = currentPrice * holding.quantity;
                const totalCost = holding.averagePrice * holding.quantity;
                const pnl = totalValue - totalCost;
                const isProfit = pnl >= 0;

                return (
                  <div key={holding.ticker} className="glass rounded-3xl p-6 border border-white/5 group hover:border-white/10 transition-all flex flex-wrap items-center gap-8 relative overflow-hidden">
                    <div className="flex items-center gap-4 flex-1 min-w-[150px]">
                       <div className="w-12 h-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center font-black italic text-white text-lg">
                          {holding.ticker[0]}
                       </div>
                       <div>
                          <div className="font-black italic text-xl text-white uppercase tracking-tighter">{holding.ticker}</div>
                          <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Entry Avg: ${holding.averagePrice.toFixed(2)}</div>
                       </div>
                    </div>

                    <div className="flex flex-col items-end min-w-[100px]">
                       <div className="text-[10px] font-black uppercase tracking-widest text-slate-600 mb-1">Quantity</div>
                       <div className="font-mono font-bold text-lg text-white">{holding.quantity.toLocaleString()}</div>
                    </div>

                    <div className="flex flex-col items-end flex-1 min-w-[120px]">
                       <div className="text-[10px] font-black uppercase tracking-widest text-slate-600 mb-1">Market Value</div>
                       <div className="font-mono font-bold text-lg text-white">${totalValue.toLocaleString(undefined, { minimumFractionDigits: 2 })}</div>
                       <div className="text-[10px] font-black text-slate-500">${currentPrice.toFixed(2)} / unit</div>
                    </div>

                    <div className="flex flex-col items-end min-w-[120px]">
                       <div className="text-[10px] font-black uppercase tracking-widest text-slate-600 mb-1">Unrealized PnL</div>
                       <div className={`font-mono font-bold text-lg ${isProfit ? 'text-green-400' : 'text-rose-400'}`}>
                          {isProfit ? '+' : ''}{pnl.toFixed(2)}
                       </div>
                       <div className={`text-[10px] font-black ${isProfit ? 'text-green-500/70' : 'text-rose-500/70'}`}>
                          {isProfit ? '+' : ''}{((pnl / (totalCost || 1)) * 100).toFixed(2)}%
                       </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        <div className="space-y-6">
          <div className="flex justify-between items-end border-b border-white/5 pb-4">
            <h3 className="text-xl font-black italic tracking-tight flex items-center gap-2">
              <History className="w-5 h-5 text-slate-500" /> System Logs
            </h3>
            <span className="text-[10px] font-black uppercase tracking-widest text-slate-600">Last 10 Actions</span>
          </div>

          <div className="space-y-2 max-h-[800px] overflow-y-auto pr-2 custom-scrollbar">
            {transactions.slice(0, 10).map((tx) => (
              <div key={tx._id} className="p-4 rounded-2xl bg-white/5 hover:bg-white/10 transition-all border border-white/5 flex justify-between items-center group">
                <div className="flex items-center gap-3">
                   <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-[10px] font-black ${
                     tx.type === 'BUY' || tx.type === 'deposit' ? 'bg-green-500/10 text-green-400' : 'bg-rose-500/10 text-rose-400'
                   }`}>
                     {tx.type[0]}
                   </div>
                   <div>
                      <div className="text-[10px] font-black italic text-white uppercase tracking-tight flex items-center gap-1">
                        {tx.type} {tx.ticker && <span className="text-blue-500">[{tx.ticker}]</span>}
                      </div>
                      <div className="text-[8px] text-slate-600 font-bold uppercase">
                        {new Date(tx.timestamp).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                      </div>
                   </div>
                </div>
                <div className="text-right">
                   <div className="text-xs font-mono font-bold text-white">
                     ${tx.amount ? tx.amount.toFixed(2) : (tx.quantity * tx.price).toFixed(2)}
                   </div>
                   <div className="text-[8px] uppercase font-black text-slate-700 tracking-tighter">SUCCESS</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
