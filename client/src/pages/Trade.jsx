import React, { useState, useEffect, useContext, useRef } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { LineChart, Activity, DollarSign, Briefcase, ArrowUpRight, ArrowDownRight, Zap, Target, Signal, SignalLow } from 'lucide-react';

const AVAILABLE_STOCKS = ['AAPL', 'GOOGL', 'AMZN', 'MSFT', 'TSLA'];

// Simple Sparkline Component
const Sparkline = ({ data, isUp }) => {
  if (!data || data.length < 2) return null;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;
  const width = 100;
  const height = 40;
  
  const points = data.map((val, i) => {
    const x = (i / (data.length - 1)) * width;
    const y = height - ((val - min) / range) * height;
    return `${x},${y}`;
  }).join(' ');

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className={`w-full h-full ${isUp ? 'text-green-500' : 'text-rose-500'}`}>
      <polyline
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={points}
      />
    </svg>
  );
};

export default function Trade() {
  const { user, fetchUser } = useContext(AuthContext);
  const [prices, setPrices] = useState({});
  const [priceHistory, setPriceHistory] = useState({});
  const [ticker, setTicker] = useState(AVAILABLE_STOCKS[0]);
  const [type, setType] = useState('BUY');
  const [quantity, setQuantity] = useState(1);
  const [message, setMessage] = useState({ text: '', type: '' });
  const [loading, setLoading] = useState(false);
  const socket = useSocket();

  useEffect(() => {
    if (!socket) return;
    
    socket.on('price-update', (newPrices) => {
      setPrices(newPrices);
      setPriceHistory(prev => {
        const next = { ...prev };
        Object.entries(newPrices).forEach(([sym, price]) => {
          if (!next[sym]) next[sym] = [];
          next[sym] = [...next[sym], price].slice(-30); // Keep last 30 points
        });
        return next;
      });
    });

    return () => socket.off('price-update');
  }, [socket]);

  const handleTrade = async (e) => {
    e.preventDefault();
    if (quantity <= 0) return;
    setLoading(true);
    setMessage({ text: '', type: '' });
    
    try {
      const res = await axios.post('http://localhost:5001/api/trade', { ticker, type, quantity });
      setMessage({ text: res.data.message, type: 'success' });
      await fetchUser();
    } catch (err) {
      setMessage({ text: err.response?.data?.message || 'Trade failed', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const currentPrice = prices[ticker] || 0;
  const history = priceHistory[ticker] || [];
  const isUp = history.length > 1 ? history[history.length - 1] >= history[history.length - 2] : true;
  const totalValue = currentPrice * quantity;
  const holding = user?.holdings?.find(h => h.ticker === ticker);
  const balance = user?.balance || 0;

  return (
    <div className="h-[calc(100vh-140px)] flex flex-col lg:flex-row gap-6 animate-fade-in py-2">
      {/* Left: Terminal Core (Chart & Assets) */}
      <div className="flex-1 flex flex-col gap-6 h-full">
        {/* Active Asset Header */}
        <div className="glass rounded-3xl p-6 border border-white/5 flex flex-wrap items-center gap-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-white/5 rounded-2xl flex items-center justify-center border border-white/10">
              <span className="text-xl font-black italic">{ticker[0]}</span>
            </div>
            <div>
              <h2 className="text-2xl font-black italic tracking-tighter text-white uppercase">{ticker}</h2>
              <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest leading-none mt-1">Real-time Spot</p>
            </div>
          </div>
          
          <div className="h-10 w-[1px] bg-white/10 hidden md:block" />

          <div className="flex-1 min-w-[120px]">
             <div className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mb-1">Market Price</div>
             <div className="flex items-center gap-2">
               <span className={`text-2xl font-mono font-black ${isUp ? 'text-green-400' : 'text-rose-400'}`}>
                 ${currentPrice.toLocaleString(undefined, { minimumFractionDigits: 2 })}
               </span>
               <span className={`text-xs px-1.5 py-0.5 rounded font-bold ${isUp ? 'bg-green-500/10 text-green-400' : 'bg-rose-500/10 text-rose-400'}`}>
                 {isUp ? <ArrowUpRight className="inline w-3 h-3" /> : <ArrowDownRight className="inline w-3 h-3" />}
                 2.4%
               </span>
             </div>
          </div>

          <div className="h-10 w-[1px] bg-white/10 hidden lg:block" />

          <div className="hidden lg:block w-32 h-10">
             <Sparkline data={history} isUp={isUp} />
          </div>
        </div>

        {/* Real-time Ticker Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {AVAILABLE_STOCKS.map(s => (
            <button 
              key={s}
              onClick={() => setTicker(s)}
              className={`p-4 rounded-2xl border transition-all text-left group ${ticker === s ? 'bg-white border-white text-black' : 'bg-white/5 border-white/5 hover:border-white/20 text-slate-400'}`}
            >
              <div className="text-[10px] font-black italic mb-1 uppercase tracking-tighter opacity-60">{s}</div>
              <div className={`font-mono font-black ${ticker === s ? 'text-black' : 'text-white'}`}>
                ${(prices[s] || 0).toLocaleString(undefined, { maximumFractionDigits: 1 })}
              </div>
            </button>
          ))}
        </div>

        {/* Chart Viewport */}
        <div className="flex-1 glass rounded-[2.5rem] border border-white/5 relative overflow-hidden bg-[#0F1218] p-8 flex flex-col justify-end">
           <div className="absolute top-8 left-8 flex items-center gap-2">
              <Zap className="w-5 h-5 text-yellow-400 fill-yellow-400/20" />
              <span className="text-xs font-black uppercase tracking-widest text-slate-500">Live Execution Graph</span>
           </div>
           
           <div className="w-full h-2/3 opacity-80 group">
              <Sparkline data={history} isUp={isUp} />
           </div>

           <div className="mt-8 flex justify-between items-end border-t border-white/5 pt-6">
              <div className="flex gap-4">
                 {['1m', '5m', '15m', '1h', '1d'].map(t => (
                   <button key={t} className={`text-[10px] font-black uppercase tracking-widest p-1.5 rounded-lg border border-white/5 transition-all ${t === '1m' ? 'bg-white text-black' : 'text-slate-500 hover:text-white'}`}>{t}</button>
                 ))}
              </div>
              <div className="text-[10px] font-black uppercase tracking-widest text-slate-600">Aggregate Volume: 1.2M</div>
           </div>
        </div>
      </div>

      {/* Right: Order Panel */}
      <div className="w-full lg:w-96 flex flex-col gap-6">
        <div className="glass rounded-[2rem] p-8 border border-white/10 bg-[#0B0E14] flex flex-col h-full">
          <div className="flex items-center gap-3 mb-8">
            <Target className="w-6 h-6 text-blue-500" />
            <h3 className="text-xl font-bold uppercase tracking-tight italic">Order Terminal</h3>
          </div>

          <div className="flex bg-white/5 p-1 rounded-2xl mb-8 border border-white/5">
            <button 
              onClick={() => setType('BUY')}
              className={`flex-1 py-3 rounded-xl font-black uppercase tracking-widest transition-all ${type === 'BUY' ? 'bg-green-600 text-white shadow-xl shadow-green-900/20' : 'text-slate-500 hover:text-white'}`}
            >
              LONG
            </button>
            <button 
              onClick={() => setType('SELL')}
              className={`flex-1 py-3 rounded-xl font-black uppercase tracking-widest transition-all ${type === 'SELL' ? 'bg-rose-600 text-white shadow-xl shadow-rose-900/20' : 'text-slate-500 hover:text-white'}`}
            >
              SHORT
            </button>
          </div>

          <form onSubmit={handleTrade} className="space-y-8 flex-1">
            <div className="space-y-4">
              <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest text-slate-500">
                <span>Execution Size</span>
                <span>Max: {type === 'BUY' ? (currentPrice > 0 ? Math.floor(balance/currentPrice) : 0) : (holding?.quantity || 0)}</span>
              </div>
              <div className="relative group">
                 <input 
                  type="number" 
                  min="1"
                  className="w-full bg-white/5 border border-white/10 rounded-3xl p-6 text-4xl font-mono font-black outline-none focus:border-blue-500/50 transition-all text-white placeholder:text-slate-800"
                  value={quantity}
                  onChange={e => setQuantity(Number(e.target.value))}
                  placeholder="0"
                />
                <span className="absolute right-6 top-1/2 -translate-y-1/2 text-xs font-black text-slate-600 uppercase tracking-widest">Shares</span>
              </div>
              <div className="flex gap-2">
                 {[10, 25, 50, 100].map(pct => (
                   <button 
                    key={pct}
                    type="button" 
                    onClick={() => {
                      const max = type === 'BUY' ? (currentPrice > 0 ? Math.floor(balance/currentPrice) : 0) : (holding?.quantity || 0);
                      setQuantity(Math.floor(max * (pct / 100)));
                    }}
                    className="flex-1 py-1.5 bg-white/5 border border-white/5 rounded-lg text-[10px] font-black hover:bg-white/10 transition-all text-slate-500"
                   >
                     {pct}%
                   </button>
                 ))}
              </div>
            </div>

            <div className="space-y-4 pt-4 border-t border-white/5">
               <div className="flex justify-between text-xs font-bold">
                 <span className="text-slate-500">Entry Price</span>
                 <span className="text-white font-mono">${currentPrice.toFixed(2)}</span>
               </div>
               <div className="flex justify-between text-xs font-bold">
                 <span className="text-slate-500">Margin Required</span>
                 <span className="text-white font-mono">${totalValue.toFixed(2)}</span>
               </div>
               <div className="flex justify-between text-[10px] uppercase font-black tracking-widest">
                 <span className="text-slate-500 italic">Available Balance</span>
                 <span className="text-green-500 font-mono">${balance.toLocaleString()}</span>
               </div>
            </div>

            {message.text && (
              <div className={`p-4 rounded-xl text-xs font-bold text-center border ${message.type === 'success' ? 'bg-green-500/10 text-green-400 border-green-500/20' : 'bg-rose-500/10 text-rose-400 border-rose-500/20'}`}>
                {message.text}
              </div>
            )}

            <button 
              type="submit" 
              disabled={loading || currentPrice === 0}
              className={`w-full py-5 rounded-3xl font-black uppercase text-lg italic tracking-tighter transform active:scale-95 transition-all shadow-2xl ${
                type === 'BUY' 
                ? 'bg-gradient-to-r from-green-500 to-emerald-600 text-white shadow-green-600/20' 
                : 'bg-gradient-to-r from-rose-500 to-red-600 text-white shadow-rose-600/20'
              } disabled:opacity-50`}
            >
              {loading ? 'EXECUTING...' : `OPEN ${type} POSITION`}
            </button>
          </form>

          <p className="mt-6 text-[10px] text-center text-slate-600 font-bold uppercase tracking-widest leading-relaxed">
            Trading entails significant risk. <br /> Ensure you have completed <Link to="/kyc" className="text-blue-500 hover:text-blue-400">KYC</Link>.
          </p>
        </div>
      </div>
    </div>
  );
}
