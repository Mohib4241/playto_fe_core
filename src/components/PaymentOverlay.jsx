import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, AlertCircle, Loader2, X } from 'lucide-react';

const Card = ({ event, onDismiss }) => {
  const [status, setStatus] = useState(event.type);
  const amount = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR"
  }).format((event.amount_paise || 0) / 100);

  useEffect(() => {
    setStatus(event.type);
  }, [event.type]);

  const isProcessing = status === 'started' || status === 'processing';
  const isSuccess = status === 'completed';
  const isFailed = status === 'failed';

  useEffect(() => {
    if (isSuccess || isFailed) {
      const timer = setTimeout(() => {
        onDismiss(event.id);
      }, 3000);
      return () => clearTimeout(timer);
    }
    return undefined;
  }, [isSuccess, isFailed, onDismiss, event.id]);

  return (
    <motion.div 
      layout
      initial={{ opacity: 0, x: 50, scale: 0.9 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.8, transition: { duration: 0.2 } }}
      className="mb-4 overflow-hidden rounded-2xl glass-panel border border-white/10 bg-slate-950/90 shadow-2xl backdrop-blur-xl w-full relative"
    >
      {/* Top line colored status accent */}
      <div className={`h-1 w-full transition-colors duration-500 ${
        isProcessing ? 'bg-indigo-500 animate-pulse' : isSuccess ? 'bg-emerald-500' : 'bg-red-500'
      }`} />
      
      <div className="p-4 sm:p-5">
        <div className="flex items-center gap-3 sm:gap-4">
          {/* Status Icon */}
          <div className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-slate-900 border border-white/5">
            {isProcessing && (
              <Loader2 className="h-6 w-6 text-indigo-400 animate-spin" />
            )}
            {isSuccess && (
              <div className="h-full w-full rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 shadow-[0_0_10px_rgba(16,185,129,0.3)]">
                <Check className="h-6 w-6 stroke-[2.5]" />
              </div>
            )}
            {isFailed && (
              <div className="h-full w-full rounded-xl bg-red-500/10 border border-red-500/20 flex items-center justify-center text-red-400 shadow-[0_0_10px_rgba(239,68,68,0.3)]">
                <AlertCircle className="h-6 w-6" />
              </div>
            )}
          </div>

          <div className="min-w-0 flex-1">
            <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              {isProcessing ? 'Ledger Dispatch Active' : isSuccess ? 'Settlement Finalized' : 'Transaction Interrupted'}
            </h3>
            <p className="text-xl font-extrabold text-white tracking-tight mt-0.5 font-mono">{amount}</p>
          </div>

          <button
            onClick={() => onDismiss(event.id)}
            className="rounded-lg p-1.5 text-slate-500 hover:text-slate-300 hover:bg-white/5 transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-3 pt-2 border-t border-white/5 flex items-center justify-between text-[10px] font-mono text-slate-500">
          <span className="truncate max-w-[180px]">REF: {event.payoutId || 'Pending_Hash'}</span>
          {isProcessing ? (
            <span className="text-indigo-400 animate-pulse font-bold">Holding Deposit</span>
          ) : isFailed ? (
            <span className="text-red-400 font-bold">Auto-Reversed</span>
          ) : (
            <span className="text-emerald-400 font-bold">Cleared</span>
          )}
        </div>
      </div>
    </motion.div>
  );
};

const PaymentOverlay = ({ events, onDismiss }) => {
  if (!events || events.length === 0) return null;

  return (
    <div className="fixed bottom-6 right-6 z-[100] flex w-full max-w-sm flex-col-reverse pointer-events-none px-4 sm:px-0">
      <div className="pointer-events-auto w-full">
        <AnimatePresence>
          {events.map((event) => (
            <Card key={event.id} event={event} onDismiss={onDismiss} />
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default PaymentOverlay;
