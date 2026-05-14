import React from 'react';
import { motion } from 'framer-motion';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip } from 'recharts';
import { Activity, BarChart2, CheckCircle2, XCircle, Clock } from 'lucide-react';

const formatINR = (amount) => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR"
  }).format(amount);
};

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="rounded-xl glass-panel p-3 border border-white/10 bg-slate-950/95 shadow-xl backdrop-blur-md">
        <p className="text-xs font-semibold text-slate-400">{label}</p>
        <p className="text-sm font-bold text-indigo-400 mt-1">
          {formatINR(data.volumeINR)}
        </p>
        <p className="text-[10px] text-slate-500 mt-0.5 font-mono">
          {data.count} transaction{data.count === 1 ? '' : 's'} processed
        </p>
      </div>
    );
  }
  return null;
};

const AnalyticsChart = ({ analytics }) => {
  const hasData = analytics && analytics.daily_throughput && analytics.daily_throughput.length > 0;

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="rounded-2xl glass-panel p-6 border-white/10 relative overflow-hidden"
    >
      {/* Background radial layer */}
      <div className="absolute left-1/3 -bottom-20 h-64 w-64 rounded-full bg-indigo-600/10 blur-3xl pointer-events-none"></div>

      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center space-x-2">
            <h3 className="text-lg font-bold tracking-tight text-white flex items-center gap-2">
              <BarChart2 className="h-4 w-4 text-indigo-400" />
              Disbursement Velocity Engine
            </h3>
            <span className="flex items-center text-[10px] font-bold text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded border border-indigo-500/20">
              Backend Connected
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">Realtime backend aggregated event stream</p>
        </div>

        {/* Real Backend Status Summary Metrics */}
        {analytics ? (
          <div className="flex flex-wrap items-center gap-3 bg-slate-950/40 p-2 sm:px-3 sm:py-2 rounded-xl border border-white/5">
            <div>
              <p className="text-[9px] font-medium text-slate-500 uppercase font-mono">Total Volume</p>
              <p className="text-xs font-bold text-slate-200 font-mono">
                {formatINR((analytics.total_volume_paise || 0) / 100)}
              </p>
            </div>
            <div className="h-5 w-[1px] bg-white/5"></div>
            <div className="flex items-center gap-1.5 text-emerald-400">
              <CheckCircle2 className="h-3.5 w-3.5" />
              <div>
                <p className="text-[9px] font-medium text-slate-500 uppercase font-mono text-left">Success</p>
                <p className="text-xs font-bold font-mono">{analytics.successful_count || 0}</p>
              </div>
            </div>
            <div className="h-5 w-[1px] bg-white/5"></div>
            <div className="flex items-center gap-1.5 text-red-400">
              <XCircle className="h-3.5 w-3.5" />
              <div>
                <p className="text-[9px] font-medium text-slate-500 uppercase font-mono text-left">Failed</p>
                <p className="text-xs font-bold font-mono">{analytics.failed_count || 0}</p>
              </div>
            </div>
            <div className="h-5 w-[1px] bg-white/5"></div>
            <div className="flex items-center gap-1.5 text-amber-400">
              <Clock className="h-3.5 w-3.5" />
              <div>
                <p className="text-[9px] font-medium text-slate-500 uppercase font-mono text-left">Queue</p>
                <p className="text-xs font-bold font-mono">{analytics.processing_count || 0}</p>
              </div>
            </div>
          </div>
        ) : (
          <div className="text-xs text-slate-500 font-mono italic">Awaiting Data</div>
        )}
      </div>

      {/* Chart visualization layer */}
      <div className="h-64 w-full mt-2 relative">
        {hasData ? (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart 
              data={analytics.daily_throughput.map(item => ({ ...item, volumeINR: item.volume_paise / 100 }))} 
              margin={{ top: 10, right: 10, left: 10, bottom: 0 }}
            >
              <defs>
                <linearGradient id="colorPayoutsReal" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#818cf8" stopOpacity={0.4}/>
                  <stop offset="95%" stopColor="#4f46e5" stopOpacity={0.0}/>
                </linearGradient>
              </defs>
              <XAxis 
                dataKey="day" 
                axisLine={false} 
                tickLine={false} 
                tick={{ fill: '#64748b', fontSize: 10 }}
                dy={10}
              />
              <YAxis 
                axisLine={false} 
                tickLine={false} 
                tick={{ fill: '#64748b', fontSize: 10 }}
                tickFormatter={(val) => formatINR(val)}
                width={85}
              />
              <Tooltip content={<CustomTooltip />} />
              <Area 
                type="monotone" 
                dataKey="volumeINR" 
                stroke="#818cf8" 
                strokeWidth={2}
                fillOpacity={1} 
                fill="url(#colorPayoutsReal)" 
              />
            </AreaChart>
          </ResponsiveContainer>
        ) : (
          /* Futuristic Empty State Layout */
          <div className="absolute inset-0 flex flex-col items-center justify-center rounded-xl bg-slate-950/40 border border-white/5 overflow-hidden">
            {/* Soft glowing placeholder */}
            <div className="absolute h-40 w-40 rounded-full bg-indigo-500/10 blur-2xl animate-pulse"></div>
            
            <div className="relative z-10 flex flex-col items-center text-center p-4">
              {/* Empty-state illustration */}
              <div className="h-12 w-12 rounded-full bg-slate-900 border border-white/10 flex items-center justify-center mb-3 shadow-inner">
                <Activity className="h-5 w-5 text-indigo-400 animate-pulse" />
              </div>
              
              <p className="text-sm font-bold text-slate-300">No payout analytics available yet</p>
              <p className="text-xs text-slate-500 mt-1 max-w-sm">
                Realtime payout telemetry waiting for backend events
              </p>
              
              {/* Realtime waiting indicator */}
              <div className="mt-4 flex items-center gap-2 px-3 py-1 rounded-full bg-white/[0.02] border border-white/5">
                <span className="h-1.5 w-1.5 rounded-full bg-indigo-400 animate-ping"></span>
                <span className="text-[10px] font-mono text-indigo-400/80">Listening to events stream...</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default AnalyticsChart;
