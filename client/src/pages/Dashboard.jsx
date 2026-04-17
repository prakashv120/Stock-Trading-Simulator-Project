import React, { useState, useEffect, useRef } from 'react';
import { useSocket } from '../context/SocketContext';
import { TrendingUp, TrendingDown, Activity, Zap, ArrowRight, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Dashboard() {
  const [prices, setPrices] = useState({});
  const [error, setError] = useState(null);
  const prevPrices = useRef({});
  const socket = useSocket();

  useEffect(() => {
    if (!socket) return;
    
    socket.on('price-update', (newPrices) => {
      setPrices((current) => {
        prevPrices.current = current || {};
        return newPrices;
      });
    });

    socket.on('connect_error', () => {
      setError('Market heartbeat interrupted. Reconnecting...');
    });

    return () => {
      socket.off('price-update');
      socket.off('connect_error');
    };
  }, [socket]);

  const topGainers = Object.entries(prices)
    .sort((a, b) => {
      const aPrev = prevPrices.current[a[0]] || a[1];
      const bPrev = prevPrices.current[b[0]] || b[1];
      const aChange = (a[1] - aPrev) / aPrev;
      const bChange = (b[1] - bPrev) / bPrev;
      return bChange - aChange;
    })
    .slice(0, 3);

  return (
    <div className="space-y-10 animate-fade-in py-4">
      {/* Hero Header */}
      <div className="relative rounded-[2.5rem] p-12 overflow-hidden border border-white/5 bg-gradient-to-br from-[#1E293B] to-[#0B0E14] group">
         <div className="absolute top-0 right-0 w-96 h-96 bg-blue-600/10 rounded-full blur-[120px] -z-10 group-hover:bg-blue-600/20 transition-all duration-1000" />
         <div className="flex flex-col md:flex-row justify-between items-center gap-8 relative z-10">
            <div className="space-y-4 text-center md:text-left">
               <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-[10px] font-black uppercase tracking-widest">
                  <Zap className="w-3 h-3 fill-blue-400" /> Live Exchange Status
               </div>
               <h1 className="text-4xl md:text-6xl font-black italic tracking-tighter text-white uppercase leading-none">
                  Global Market <br /> <span className="text-blue-500 whitespace-nowrap">Intelligence</span>
               </h1>
               <p className="text-slate-400 max-w-md text-sm leading-relaxed font-medium">
                  Experience institutional-grade execution speed with NexusTrade's proprietary real-time pricing engine.
               </p>
               <div className="pt-4 flex gap-4 justify-center md:justify-start">
                  <Link to="/trade" className="px-8 py-3 bg-white text-black font-black uppercase italic tracking-widest rounded-2xl hover:bg-slate-200 transition-all flex items-center gap-2">
                    Start Trading <ArrowRight className="w-4 h-4" />
                  </Link>
               </div>
            </div>

            <div className="w-full md:w-auto grid grid-cols-1 sm:grid-cols-2 gap-4">
               {topGainers.map(([symbol, price]) => {
                 const prev = prevPrices.current[symbol] || price;
                 const change = ((price - prev) / prev) * 100;
                 return (
                   <div key={symbol} className="glass p-5 rounded-2xl border border-white/5 flex flex-col gap-2 min-w-[180px]">
                      <div className="flex justify-between items-start">
                         <span className="font-black italic text-slate-500 text-xs">{symbol}</span>
                         <span className={`text-[10px] font-bold ${change >= 0 ? 'text-green-500' : 'text-rose-500'}`}>
                           {change >= 0 ? '+' : ''}{change.toFixed(2)}%
                         </span>
                      </div>
                      <div className="text-2xl font-mono font-black text-white">${price.toFixed(2)}</div>
                   </div>
                 );
               })}
            </div>
         </div>
      </div>

      {error && (
        <div className="bg-amber-500/10 border border-amber-500/20 text-amber-400 p-4 rounded-2xl flex items-center justify-center gap-3 animate-pulse italic text-sm">
          <Activity className="w-4 h-4" /> {error}
        </div>
      )}

      {/* Market Watch Grid */}
      <div className="space-y-6">
        <div className="flex justify-between items-end px-2">
           <h2 className="text-xl font-bold uppercase italic tracking-tight flex items-center gap-2">
             <Activity className="w-5 h-5 text-blue-500" /> Market Watch
           </h2>
           <span className="text-[10px] text-slate-600 font-bold uppercase tracking-widest">Pricing 1s Delay</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
          {Object.entries(prices).length > 0 ? (
            Object.entries(prices).map(([ticker, price]) => {
              const oldPrice = prevPrices.current?.[ticker] ?? price;
              const isUp = price >= oldPrice;
              const isChanged = price !== oldPrice;
              const changePercent = oldPrice > 0 ? ((price - oldPrice) / oldPrice) * 100 : 0;
              
              return (
                <div key={ticker} className="glass rounded-3xl p-6 border border-white/5 relative overflow-hidden group hover:border-white/10 transition-all">
                  <div className={`absolute -right-4 -top-4 w-20 h-20 bg-gradient-to-br blur-3xl opacity-0 group-hover:opacity-20 transition-opacity duration-700 ${isUp ? 'from-green-500 to-emerald-500' : 'from-rose-500 to-red-500'}`} />
                  
                  <div className="relative z-10 flex flex-col gap-4">
                    <div className="flex justify-between items-center">
                      <h3 className="text-lg font-black italic text-white uppercase tracking-tighter">{ticker}</h3>
                      <div className={`p-1.5 rounded-lg border ${isUp ? 'bg-green-500/10 text-green-400 border-green-500/20' : 'bg-rose-500/10 text-rose-400 border-rose-500/20'}`}>
                        {isUp ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
                      </div>
                    </div>
                    
                    <div className="space-y-1">
                      <div className={`text-3xl font-mono font-black tracking-tight transition-colors duration-500 ${isChanged ? (isUp ? 'text-green-400' : 'text-rose-400') : 'text-white'}`}>
                        ${price?.toFixed(2) ?? '0.00'}
                      </div>
                      <div className={`text-[10px] font-bold flex items-center gap-1 ${isUp ? 'text-green-500' : 'text-rose-500'}`}>
                         {isUp ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                         {Math.abs(changePercent).toFixed(3)}%
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          ) : (
            [...Array(5)].map((_, i) => (
              <div key={i} className="glass rounded-3xl h-36 animate-pulse opacity-50 flex items-center justify-center p-6 border border-white/5">
                <div className="w-full h-4 bg-white/5 rounded-full" />
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
