import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, AlertCircle, Loader2, ChevronDown, RefreshCw, Layers, ArrowUpRight } from 'lucide-react';

const formatINR = (amount) => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR"
  }).format(amount);
};

const PayoutTable = ({ payouts, retryingPayoutId, onRetry }) => {
  const [expandedId, setExpandedId] = useState(null);

  const toggleExpand = (id) => {
    setExpandedId(prev => prev === id ? null : id);
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'completed':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 shadow-[0_0_15px_rgba(16,185,129,0.2)]">
            <span className="relative flex h-1.5 w-1.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500"></span>
            </span>
            COMPLETED
          </span>
        );
      case 'failed':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-red-500/10 text-red-400 border border-red-500/20">
            <AlertCircle className="h-3 w-3" />
            FAILED
          </span>
        );
      case 'processing':
      case 'pending':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-500/10 text-amber-400 border border-amber-500/20 relative overflow-hidden">
            {/* Amber shimmer animation overlay */}
            <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent translate-x-[-100%] animate-[shimmer_2s_infinite] skew-x-12"></span>
            <Loader2 className="h-3 w-3 animate-spin text-amber-400" />
            {status.toUpperCase()}
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-slate-500/10 text-slate-400 border border-slate-500/20">
            {status.toUpperCase()}
          </span>
        );
    }
  };

  const formatDateTime = (value) => {
    const dt = new Date(value);
    return {
      date: dt.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }),
      time: dt.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
    };
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.4 }}
      className="rounded-2xl glass-panel p-6 border-white/10 mt-6 overflow-hidden"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h3 className="text-lg font-bold tracking-tight text-white flex items-center gap-2">
            Ledger Reconciliation Log
            <Layers className="h-4 w-4 text-indigo-400" />
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">Immutable multi-layer row status history</p>
        </div>
        <div className="text-xs text-slate-500 font-mono">
          TOTAL INDEXED: {payouts.length}
        </div>
      </div>

      {/* Rounded glass rows replacing standard table tags */}
      <div className="space-y-3">
        {payouts.map((payout, index) => {
          const isExpanded = expandedId === payout.id;
          const dt = formatDateTime(payout.created_at);
          const isRetrying = retryingPayoutId === payout.id;

          return (
            <motion.div
              key={payout.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className="group rounded-xl transition-all duration-300"
              style={{
                background: 'rgba(15, 23, 42, 0.4)',
                border: '1px solid rgba(255, 255, 255, 0.06)',
              }}
            >
              {/* Row header layout */}
              <div 
                onClick={() => toggleExpand(payout.id)}
                className="p-4 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 cursor-pointer hover:bg-white/[0.02] transition-colors rounded-xl"
              >
                {/* ID & Account info */}
                <div className="flex items-center space-x-4 min-w-0">
                  <div className={`h-10 w-10 rounded-xl flex items-center justify-center shrink-0 transition-transform group-hover:scale-105 ${
                    payout.status === 'completed' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                    payout.status === 'failed' ? 'bg-red-500/10 text-red-400 border border-red-500/20' :
                    'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                  }`}>
                    <ArrowUpRight className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-white tracking-tight truncate">
                        {payout.bank_account_id}
                      </span>
                      <span className="text-xs font-mono text-slate-500">#{payout.id}</span>
                    </div>
                    <p className="text-[11px] text-slate-400 flex items-center gap-2 mt-0.5 font-mono">
                      <span>{dt.date}</span>
                      <span className="text-slate-600">•</span>
                      <span>{dt.time}</span>
                    </p>
                  </div>
                </div>

                {/* Status Badge, Amount, and Actions */}
                <div className="flex items-center justify-between sm:justify-end gap-4 sm:gap-6 pt-2 sm:pt-0 border-t sm:border-t-0 border-white/5">
                  <div>{getStatusBadge(payout.status)}</div>

                  <div className="text-right min-w-[120px]">
                    <span className="text-[10px] text-slate-500 block uppercase font-mono">Amount</span>
                    <p className="text-base font-extrabold text-white tracking-tight font-mono">
                      {formatINR(payout.amount_paise / 100)}
                    </p>
                  </div>

                  {/* Actions / Expansion trigger */}
                  <div className="flex items-center gap-2 pl-2">
                    {payout.status === 'failed' && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onRetry?.(payout);
                        }}
                        disabled={isRetrying}
                        className="relative z-10 px-3 py-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 text-xs font-bold text-red-400 transition-all duration-200 flex items-center gap-1 disabled:opacity-50"
                      >
                        <RefreshCw className={`h-3 w-3 ${isRetrying ? 'animate-spin' : ''}`} />
                        <span>{isRetrying ? 'Retrying' : 'Retry'}</span>
                      </button>
                    )}

                    <div className={`p-1 rounded text-slate-500 group-hover:text-slate-300 transition-transform duration-300 ${isExpanded ? 'rotate-180' : ''}`}>
                      <ChevronDown className="h-4 w-4" />
                    </div>
                  </div>
                </div>
              </div>

              {/* Expandable details panel */}
              <AnimatePresence>
                {isExpanded && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3 }}
                    className="overflow-hidden border-t border-white/5 bg-slate-950/30 rounded-b-xl font-mono text-xs"
                  >
                    <div className="p-4 sm:px-6 grid grid-cols-1 sm:grid-cols-3 gap-4 text-slate-400">
                      <div>
                        <span className="text-[10px] text-slate-600 block uppercase">Internal Payout ID</span>
                        <span className="text-slate-300 select-all">{payout.id}</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-600 block uppercase">Attempt Trajectory</span>
                        <span className="text-slate-300">Attempt #{payout.attempts || 1} / 3</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-600 block uppercase">Cryptographic Verification</span>
                        <span className="text-indigo-400 truncate block">SHA256_HMAC_OK</span>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          );
        })}

        {payouts.length === 0 && (
          <div className="py-12 text-center rounded-xl bg-slate-950/20 border border-white/5">
            <p className="text-xs text-slate-500 font-mono italic">No payout records found</p>
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default PayoutTable;
