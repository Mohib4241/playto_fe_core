import React, { useState, useEffect } from 'react';
import { getMerchantDashboard, retryPayout, resetSystem } from '../api/payouts';
import BalanceCard from '../components/BalanceCard';
import PayoutForm from '../components/PayoutForm';
import PayoutTable from '../components/PayoutTable';
import PaymentOverlay from '../components/PaymentOverlay';

const MERCHANT_ID = 1;

const Dashboard = () => {
  const [data, setData]               = useState(null);
  const [loading, setLoading]         = useState(true);
  const [payoutEvents, setPayoutEvents] = useState([]);
  const [retryingPayoutId, setRetryingPayoutId] = useState(null);
  const [resetting, setResetting]     = useState(false);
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
      console.error('Dashboard fetch failed', err);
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
      console.error('Retry payout failed', error);
    } finally {
      setRetryingPayoutId(null);
      fetchDashboard();
    }
  };

  const handleReset = async () => {
    if (!window.confirm('Are you sure you want to reset the entire system? This will clear all payouts, ledger entries, and reset merchant balances.')) {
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
      console.error('Reset failed', error);
      alert('Failed to reset system.');
    } finally {
      setResetting(false);
    }
  };

  if (loading && !data) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto">

        {/* Header */}
        <header className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">
                Playto Pay
              </h1>
              <p className="mt-1 text-gray-500 text-sm">
                Payout Dashboard
              </p>
            </div>
            <button
              onClick={handleReset}
              disabled={resetting}
              className="inline-flex items-center px-4 py-2 border border-red-200 text-sm font-semibold rounded-xl shadow-sm text-red-600 bg-red-50 hover:bg-red-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 disabled:opacity-50 transition-all duration-200 ease-in-out"
            >
              {resetting ? (
                <>
                  <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-red-600" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Resetting...
                </>
              ) : (
                <>
                  <svg className="-ml-1 mr-2 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                  Reset System
                </>
              )}
            </button>
          </div>
        </header>

        {/* Balance + Form */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <BalanceCard
            balancePaise={data?.balance_paise || 0}
            heldBalancePaise={data?.held_balance_paise || 0}
          />
          <PayoutForm onSuccess={handlePayoutSuccess} />
        </div>

        {/* Payout History */}
        <PayoutTable
          payouts={data?.recent_payouts || []}
          retryingPayoutId={retryingPayoutId}
          onRetry={handleRetry}
        />

        {/* Pagination Controls */}
        <div className="mt-6 flex items-center justify-between border-t border-gray-200 bg-white px-4 py-3 sm:px-6 rounded-xl shadow-sm">
          <div className="flex flex-1 justify-between sm:hidden">
            <button
              onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
              className="relative inline-flex items-center rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
            >
              Previous
            </button>
            <button
              onClick={() => setCurrentPage(prev => prev + 1)}
              disabled={!data?.recent_payouts || data.recent_payouts.length < LIMIT}
              className="relative ml-3 inline-flex items-center rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
            >
              Next
            </button>
          </div>
          <div className="hidden sm:flex sm:flex-1 sm:items-center sm:justify-between">
            <div>
              <p className="text-sm text-gray-700">
                <span className="font-bold text-indigo-600">{currentPage}</span> of <span className="font-bold">{Math.max(1, Math.ceil((data?.total_payouts || 0) / LIMIT))}</span> pages
              </p>
            </div>
            <div>
              <nav className="isolate inline-flex -space-x-px rounded-md shadow-sm" aria-label="Pagination">
                <button
                  onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                  disabled={currentPage === 1}
                  className="relative inline-flex items-center rounded-l-md px-2 py-2 text-gray-400 ring-1 ring-inset ring-gray-300 hover:bg-gray-50 focus:z-20 focus:outline-offset-0 disabled:opacity-50"
                >
                  <span className="sr-only">Previous</span>
                  <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                    <path fillRule="evenodd" d="M12.79 5.23a.75.75 0 01.02 1.06L8.832 10l3.978 3.71a.75.75 0 11-1.04 1.08l-4.5-4.25a.75.75 0 010-1.08l4.5-4.25a.75.75 0 011.06.02z" clipRule="evenodd" />
                  </svg>
                </button>
                
                {/* Simplified page indicator for 100k scale */}
                <span className="relative inline-flex items-center px-4 py-2 text-sm font-semibold text-gray-900 ring-1 ring-inset ring-gray-300 focus:outline-offset-0">
                  {currentPage}
                </span>

                <button
                  onClick={() => setCurrentPage(prev => prev + 1)}
                  disabled={!data?.recent_payouts || data.recent_payouts.length < LIMIT}
                  className="relative inline-flex items-center rounded-r-md px-2 py-2 text-gray-400 ring-1 ring-inset ring-gray-300 hover:bg-gray-50 focus:z-20 focus:outline-offset-0 disabled:opacity-50"
                >
                  <span className="sr-only">Next</span>
                  <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                    <path fillRule="evenodd" d="M7.21 14.77a.75.75 0 01.02-1.06L11.168 10 7.19 6.29a.75.75 0 111.04-1.08l4.5 4.25a.75.75 0 010 1.08l4.5-4.25a.75.75 0 01-1.06-.02z" clipRule="evenodd" />
                  </svg>
                </button>
              </nav>
            </div>
          </div>
        </div>
      </div>

      <PaymentOverlay events={payoutEvents} onDismiss={handleDismiss} />
    </div>
  );
};


export default Dashboard;
