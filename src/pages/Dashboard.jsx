import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { getMerchantDashboard, retryPayout, resetSystem } from '../api/payouts';
import Navbar from '../components/Navbar';
import BalanceCard from '../components/BalanceCard';
import PayoutForm from '../components/PayoutForm';
import PayoutTable from '../components/PayoutTable';
import AnalyticsChart from '../components/AnalyticsChart';
import PaymentOverlay from '../components/PaymentOverlay';
import { Sparkles, Shield, Cpu } from 'lucide-react';

const MERCHANT_ID = 1;

const Dashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [payoutEvents, setPayoutEvents] = useState([]);
  const [retryingPayoutId, setRetryingPayoutId] = useState(null);
  const [resetting, setResetting] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const LIMIT = 10;

  const fetchDashboard = async (page = currentPage) => {
    try {
      const result = await getMerchantDashboard(MERCHANT_ID, page, LIMIT);
      setData((current) => {
        const previousPayouts = current?.recent_payouts || [];
        const previousMap = new Map(previousPayouts.map((payout) => [payout.id, payout]));

        (result.recent_payouts || []).forEach((payout) => {
          const previous = previousMap.get(payout.id);
          if (
            previous &&
            previous.status !== payout.status &&
            (payout.status === 'completed' || payout.status === 'failed')
          ) {
            setPayoutEvents((prev) => {
              const existing = prev.find(e => e.payoutId === payout.id);
              if (existing && (existing.type === 'completed' || existing.type === 'failed')) return prev;
              
              const newEvent = {
                id: `${payout.id}-${payout.status}-${Date.now()}`,
                payoutId: payout.id,
                amount_paise: payout.amount_paise,
                type: payout.status,
              };
              
              return [...prev.filter(e => e.payoutId !== payout.id), newEvent];
            });
          }
        });

        return result;
      });
      return result;
    } catch (err) {
      console.error('Dashboard fetch communication failure', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchDashboard(); }, [currentPage]);

  useEffect(() => {
    const timer = setInterval(() => {
      fetchDashboard();
    }, 2000);
    return () => clearInterval(timer);
  }, [currentPage]);

  const handlePayoutSuccess = (payout) => {
    setData((current) => {
      if (!current) return current;
      return {
        ...current,
        recent_payouts: [payout, ...current.recent_payouts.filter((item) => item.id !== payout.id)],
      };
    });
    setPayoutEvents((prev) => [
      ...prev,
      {
        id: `${payout.id}-started-${Date.now()}`,
        payoutId: payout.id,
        amount_paise: payout.amount_paise,
        type: 'started',
      },
    ]);
  };

  const handleDismiss = (eventId) => {
    setPayoutEvents((prev) => prev.filter((e) => e.id !== eventId));
  };

  const handleRetry = async (payout) => {
    setRetryingPayoutId(payout.id);
    try {
      const retriedPayout = await retryPayout(payout.id);
      setData((current) => {
        if (!current) return current;
        return {
          ...current,
          recent_payouts: [retriedPayout, ...current.recent_payouts.filter((item) => item.id !== retriedPayout.id)],
        };
      });
      setPayoutEvents((prev) => [
        ...prev,
        {
          id: `${retriedPayout.id}-started-${Date.now()}`,
          payoutId: retriedPayout.id,
          amount_paise: retriedPayout.amount_paise,
          type: 'started',
        },
      ]);
    } catch (error) {
      console.error('Re-enqueue transaction payload rejected', error);
    } finally {
      setRetryingPayoutId(null);
      fetchDashboard();
    }
  };

  const handleReset = async () => {
    if (!window.confirm('WARNING: Initiate complete vault truncation protocol? All uncommitted transactions and immutable records will be cleared.')) {
      return;
    }

    setResetting(true);
    try {
      await resetSystem();
      setData(null);
      setCurrentPage(1);
      setPayoutEvents([]);
      await fetchDashboard(1);
    } catch (error) {
      console.error('Reset execution failed', error);
      alert('Vault state reset pipeline rejected by API.');
    } finally {
      setResetting(false);
    }
  };

  if (loading && !data) {
    return (
      <div className="min-h-screen bg-[#020617] flex flex-col items-center justify-center relative overflow-hidden">
        {/* Glowing floating orbs during loader */}
        <div className="absolute h-96 w-96 rounded-full bg-indigo-600/10 blur-3xl animate-pulse"></div>
        <div className="relative z-10 flex flex-col items-center">
          <div className="h-16 w-16 rounded-2xl bg-gradient-to-tr from-violet-600 to-indigo-600 p-0.5 animate-spin">
            <div className="h-full w-full rounded-[14px] bg-slate-950"></div>
          </div>
          <p className="mt-4 text-xs font-mono text-indigo-400 tracking-widest uppercase">Initializing Secure Container...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#020617] text-slate-100 relative pb-20 selection:bg-indigo-500 selection:text-white">
      {/* BACKGROUND MESH & BLURRED ORBS LAYER */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
        {/* Soft vignette overlay */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_20%,rgba(2,6,23,0.8)_100%)]"></div>
        
        {/* Purple Blob Top Left */}
        <div className="absolute -top-40 -left-40 w-[600px] h-[600px] rounded-full bg-gradient-to-br from-indigo-800/20 via-purple-900/15 to-transparent blur-[120px] animate-blob pointer-events-none"></div>
        
        {/* Blue Blob Mid Right */}
        <div className="absolute top-1/3 -right-40 w-[500px] h-[500px] rounded-full bg-gradient-to-tl from-blue-600/10 via-indigo-950/10 to-transparent blur-[100px] animate-blob pointer-events-none" style={{ animationDelay: '5s' }}></div>

        {/* Deep bottom accent */}
        <div className="absolute -bottom-40 left-1/4 w-[700px] h-[500px] rounded-full bg-gradient-to-tr from-violet-950/20 to-transparent blur-[140px] pointer-events-none"></div>
      </div>

      {/* STICKY PREMIUM NAVBAR */}
      <Navbar onReset={handleReset} resetting={resetting} />

      {/* MAIN CONTAINER LAYOUT */}
      <main className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-10">
        {/* Page header layout block */}
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4"
        >
          <div>
            <div className="flex items-center space-x-2 text-xs font-mono text-indigo-400 tracking-widest uppercase mb-1">
              <Cpu className="h-3 w-3 inline" /> Enterprise Sandbox v3.4
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight bg-gradient-to-r from-white via-slate-200 to-slate-400 bg-clip-text text-transparent">
              Vault Engine Architecture
            </h1>
          </div>

          <div className="flex items-center space-x-3 text-xs text-slate-400 font-mono bg-white/[0.02] px-3 py-1.5 rounded-xl border border-white/5 backdrop-blur-sm self-start md:self-auto">
            <Shield className="h-3.5 w-3.5 text-emerald-400" />
            <span>POSTGRES ROW-LEVEL LOCKING</span>
          </div>
        </motion.div>

        {/* LAYERED GRID: BALANCE WIDGETS + PAYOUT DISPATCH FORM */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-6">
          {/* Left Block: Available & Held widgets takes 7 cols on large screens */}
          <div className="lg:col-span-7 flex flex-col justify-between">
            <BalanceCard 
              balancePaise={data?.balance_paise || 0}
              heldBalancePaise={data?.held_balance_paise || 0}
              analytics={data?.analytics}
            />

            {/* Quick telemetry note below balances */}
            <div className="hidden lg:flex items-center justify-between mt-6 p-4 rounded-xl bg-slate-950/40 border border-white/5 text-xs text-slate-500 font-mono">
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-indigo-500"></span>
                ACTIVE PROTOCOL: SECURE ATOMIC LEDGER
              </span>
              <span>STATE: SYNCHRONIZED</span>
            </div>
          </div>

          {/* Right Block: Request Payout Form takes 5 cols */}
          <div className="lg:col-span-5 flex flex-col justify-between">
            <PayoutForm onSuccess={handlePayoutSuccess} />
          </div>
        </div>

        {/* ANALYTICS TREND MODULE */}
        <div className="mb-6">
          <AnalyticsChart analytics={data?.analytics} />
        </div>

        {/* IMMUTABLE LOGS / RECENT PAYOUTS TABLE */}
        <PayoutTable 
          payouts={data?.recent_payouts || []}
          retryingPayoutId={retryingPayoutId}
          onRetry={handleRetry}
        />

        {/* FUTURISTIC PAGINATION CONTROLS */}
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mt-6 flex flex-col sm:flex-row items-center justify-between gap-4 p-4 rounded-xl glass-panel border-white/5 text-xs font-mono text-slate-400"
        >
          <div>
            <span>PAGE </span>
            <span className="text-white font-bold">{currentPage}</span>
            <span> OF </span>
            <span className="text-white font-bold">{Math.max(1, Math.ceil((data?.total_payouts || 0) / LIMIT))}</span>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
              className="px-3 py-1.5 rounded-lg bg-slate-900 border border-white/10 text-white hover:bg-slate-800 disabled:opacity-40 disabled:hover:bg-slate-900 transition-colors"
            >
              PREV
            </button>
            <span className="px-3 py-1 bg-white/5 rounded-lg border border-white/5 text-white font-bold">
              {currentPage}
            </span>
            <button
              onClick={() => setCurrentPage(prev => prev + 1)}
              disabled={!data?.recent_payouts || data.recent_payouts.length < LIMIT}
              className="px-3 py-1.5 rounded-lg bg-slate-900 border border-white/10 text-white hover:bg-slate-800 disabled:opacity-40 disabled:hover:bg-slate-900 transition-colors"
            >
              NEXT
            </button>
          </div>
        </motion.div>
      </main>

      {/* ABSOLUTE OVERLAY TOASTS CONTAINER */}
      <PaymentOverlay events={payoutEvents} onDismiss={handleDismiss} />
    </div>
  );
};

export default Dashboard;
