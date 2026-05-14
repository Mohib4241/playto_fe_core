import React from 'react';
import { motion } from 'framer-motion';
import { Wallet, ShieldAlert, Loader2 } from 'lucide-react';

const formatINR = (amount) => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR"
  }).format(amount);
};

const BalanceCard = ({ balancePaise, heldBalancePaise, analytics }) => {
  const availableFormatted = formatINR((balancePaise || 0) / 100);
  const heldFormatted = formatINR((heldBalancePaise || 0) / 100);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
      {/* Available Balance Card */}
      <motion.div
        whileHover={{ y: -6, scale: 1.02 }}
        transition={{ type: "spring", stiffness: 300, damping: 20 }}
        className="relative overflow-hidden rounded-2xl p-6 transition-all duration-300 group"
        style={{
          backdropFilter: 'blur(20px)',
          background: 'rgba(255, 255, 255, 0.05)',
          border: '1px solid rgba(255, 255, 255, 0.12)',
          boxShadow: '0 10px 30px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.08)',
        }}
      >
        {/* Animated Gradient Orbs inside card for glowing neon purple/blue glow */}
        <div className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-indigo-500/20 blur-2xl group-hover:bg-indigo-500/30 transition-all duration-500"></div>
        <div className="absolute -left-10 -bottom-10 h-32 w-32 rounded-full bg-violet-500/10 blur-2xl"></div>

        {/* Floating light reflection border overlay */}
        <div className="absolute inset-0 rounded-2xl bg-gradient-to-tr from-transparent via-white/[0.03] to-transparent pointer-events-none"></div>

        <div className="relative z-10 flex items-center justify-between mb-4">
          <div>
            <p className="text-xs font-semibold tracking-wider text-slate-400 uppercase">Available Vault Funds</p>
            {/* Display status label natively originating from backend events state */}
            <div className="flex items-center space-x-1.5 mt-1">
              <span className="flex items-center text-[10px] font-mono text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded-full border border-indigo-500/20">
                Live Ledger View
              </span>
            </div>
          </div>
          {/* Wallet icon with glowing circle */}
          <div className="relative flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-500/10 border border-indigo-500/20">
            <span className="absolute inset-0 rounded-xl bg-indigo-500/20 animate-ping opacity-25"></span>
            <Wallet className="h-5 w-5 text-indigo-400 animate-pulse" />
          </div>
        </div>

        {/* Live Balance values */}
        <div className="relative z-10 mt-2">
          <div className="flex items-baseline">
            <motion.span 
              key={balancePaise}
              initial={{ scale: 0.95, opacity: 0.8 }}
              animate={{ scale: 1, opacity: 1 }}
              className="text-3xl sm:text-4xl font-extrabold tracking-tight bg-gradient-to-r from-white via-slate-100 to-indigo-200 bg-clip-text text-transparent font-mono"
            >
              {availableFormatted}
            </motion.span>
          </div>
          <p className="mt-2 text-xs text-slate-400 flex items-center">
            <span className="h-1.5 w-1.5 rounded-full bg-indigo-400 mr-2.5 inline-block shadow-glow"></span>
            Instant processing capability active
          </p>
        </div>
      </motion.div>

      {/* Held Balance Card */}
      <motion.div
        whileHover={{ y: -6, scale: 1.02 }}
        transition={{ type: "spring", stiffness: 300, damping: 20 }}
        className="relative overflow-hidden rounded-2xl p-6 transition-all duration-300 group"
        style={{
          backdropFilter: 'blur(20px)',
          background: 'rgba(255, 255, 255, 0.03)',
          border: '1px solid rgba(255, 255, 255, 0.08)',
          boxShadow: '0 10px 30px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.05)',
        }}
      >
        {/* Amber/orange glow */}
        <div className="absolute -right-10 -bottom-10 h-32 w-32 rounded-full bg-amber-500/15 blur-2xl group-hover:bg-amber-500/25 transition-all duration-500"></div>

        <div className="relative z-10 flex items-center justify-between mb-4">
          <div>
            <p className="text-xs font-semibold tracking-wider text-slate-400 uppercase">Held Reserves</p>
            <div className="flex items-center space-x-1.5 mt-1">
              <span className="flex items-center text-[10px] font-medium text-amber-400/90 bg-amber-500/10 px-2 py-0.5 rounded-full border border-amber-500/20 font-mono">
                <Loader2 className="h-3 w-3 mr-1 animate-spin" /> Escrow Locking
              </span>
            </div>
          </div>
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-500/10 border border-amber-500/20">
            <ShieldAlert className="h-5 w-5 text-amber-400" />
          </div>
        </div>

        <div className="relative z-10 mt-2">
          <div className="flex items-baseline">
            <motion.span 
              key={heldBalancePaise}
              initial={{ opacity: 0.8 }}
              animate={{ opacity: 1 }}
              className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-200 font-mono"
            >
              {heldFormatted}
            </motion.span>
          </div>

          {/* Animated Progress Bar driven by real ratio */}
          <div className="mt-4">
            <div className="flex justify-between text-[10px] font-medium text-slate-400 mb-1 font-mono">
              <span>Hold Ratio</span>
              <span className="text-amber-400">
                {balancePaise + heldBalancePaise > 0 
                  ? `${Math.round((heldBalancePaise / (balancePaise + heldBalancePaise)) * 100)}%`
                  : '0%'}
              </span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-slate-900 overflow-hidden p-0.5 border border-white/5">
              <motion.div 
                className="h-full rounded-full bg-gradient-to-r from-amber-600 to-orange-400"
                initial={{ width: "0%" }}
                animate={{ 
                  width: balancePaise + heldBalancePaise > 0 
                    ? `${Math.min(100, Math.max(4, (heldBalancePaise / (balancePaise + heldBalancePaise)) * 100))}%` 
                    : "0%" 
                }}
                transition={{ duration: 0.5 }}
              />
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default BalanceCard;
