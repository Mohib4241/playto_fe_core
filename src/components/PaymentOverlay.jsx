import React, { useEffect, useState } from 'react';

const Card = ({ event, onDismiss }) => {
  const [status, setStatus] = useState(event.type); // started, completed, failed
  const amount = `₹${(event.amount_paise / 100).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`;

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
      }, 2000);
      return () => clearTimeout(timer);
    }
    return undefined;
  }, [isSuccess, isFailed, onDismiss, event.id]);

  return (
    <div className="mb-4 overflow-hidden rounded-2xl border border-white/70 bg-white/95 shadow-2xl backdrop-blur-xl transition-all duration-500 animate-in slide-in-from-right-8 fade-in">
      <div className={`h-1.5 w-full transition-colors duration-500 ${
        isProcessing ? 'bg-indigo-500 animate-pulse' : isSuccess ? 'bg-green-500' : 'bg-red-500'
      }`} />
      
      <div className="p-5">
        <div className="flex items-center gap-4">
          {/* Status Icon / Spinner */}
          <div className="relative flex h-14 w-14 shrink-0 items-center justify-center">
            {isProcessing && (
              <>
                <div className="absolute inset-0 rounded-full border-4 border-indigo-100" />
                <div className="absolute inset-0 rounded-full border-4 border-indigo-600 border-t-transparent animate-spin" />
                <span className="text-xl font-bold text-indigo-600">₹</span>
              </>
            )}
            {isSuccess && (
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-green-100 text-green-600 scale-110 transition-transform duration-500">
                <svg className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="3">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
              </div>
            )}
            {isFailed && (
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-red-100 text-red-600 scale-110 transition-transform duration-500">
                <svg className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="3">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </div>
            )}
          </div>

          <div className="min-w-0 flex-1">
            <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wider">
              {isProcessing ? 'Sending to bank' : isSuccess ? 'Payment Successful' : 'Payment Failed'}
            </h3>
            <p className="text-2xl font-black text-gray-950 mt-0.5">{amount}</p>
          </div>

          <button
            onClick={() => onDismiss(event.id)}
            className="rounded-full p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors"
          >
            <svg className="h-5 w-5" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M5 5l10 10M15 5L5 15" strokeLinecap="round" />
            </svg>
          </button>
        </div>

        <div className="mt-4 flex items-center justify-between">
          <div className="text-xs text-gray-400">
            ID: {event.payoutId || 'Pending...'}
          </div>
          {isFailed && (
            <span className="text-xs font-bold text-red-500 bg-red-50 px-2 py-1 rounded">
              Funds Reversed
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

const PaymentOverlay = ({ events, onDismiss }) => {
  if (!events || events.length === 0) return null;

  return (
    <div className="fixed bottom-6 right-6 z-[100] flex w-full max-w-sm flex-col-reverse pointer-events-none px-4 sm:px-0">
      <div className="pointer-events-auto">
        {events.map((event) => (
          <Card key={event.id} event={event} onDismiss={onDismiss} />
        ))}
      </div>
    </div>
  );
};

export default PaymentOverlay;
