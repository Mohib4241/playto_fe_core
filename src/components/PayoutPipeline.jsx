import React from 'react';

const STAGES = [
  { key: 'api_received',    label: 'API Received',      icon: '📡' },
  { key: 'balance_checked', label: 'Balance Checked',   icon: '💰' },
  { key: 'queued',          label: 'Queued',             icon: '📬' },
  { key: 'processing',      label: 'Worker Processing', icon: '⚙️' },
  { key: 'done',            label: 'Complete',           icon: '✅' },
];

// Map payout status to which stages are done/active
const getStageIndex = (status) => {
  switch (status) {
    case 'pending':    return 2; // queued
    case 'processing': return 3;
    case 'completed':  return 4;
    case 'failed':     return 4;
    default:           return 0;
  }
};

const PayoutPipeline = ({ payouts }) => {
  if (!payouts || payouts.length === 0) return null;

  // Show the 3 most recent payouts that are not in a stable old state
  const active = payouts.slice(0, 5);

  return (
    <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-6 mb-6">
      <h3 className="text-lg font-bold text-gray-800 mb-4">Live Payout Pipeline</h3>
      <div className="space-y-6">
        {active.map((payout) => {
          const currentStage = getStageIndex(payout.status);
          const isFailed = payout.status === 'failed';

          return (
            <div key={payout.id} className="bg-gray-50 rounded-lg p-4 border border-gray-100">
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm font-semibold text-gray-600">
                  Payout #{payout.id} — ₹{(payout.amount_paise / 100).toFixed(2)}
                </span>
                <span className={`px-2 py-0.5 rounded-full text-xs font-bold uppercase ${
                  payout.status === 'completed' ? 'bg-green-100 text-green-700' :
                  payout.status === 'failed'    ? 'bg-red-100 text-red-700' :
                  payout.status === 'processing'? 'bg-blue-100 text-blue-700' :
                  'bg-yellow-100 text-yellow-700'
                }`}>
                  {payout.status}
                </span>
              </div>

              {/* Stage nodes */}
              <div className="flex items-center w-full">
                {STAGES.map((stage, i) => {
                  const isDone   = i < currentStage;
                  const isActive = i === currentStage && payout.status !== 'completed' && payout.status !== 'failed';
                  const isFinalFail = isFailed && i === currentStage;

                  return (
                    <React.Fragment key={stage.key}>
                      <div className="flex flex-col items-center">
                        {/* Circle */}
                        <div className={`w-9 h-9 rounded-full flex items-center justify-center text-base transition-all
                          ${isFinalFail  ? 'bg-red-100 ring-2 ring-red-400' :
                            isDone       ? 'bg-indigo-600 text-white' :
                            isActive     ? 'bg-indigo-100 ring-2 ring-indigo-500 animate-pulse' :
                                          'bg-gray-100 text-gray-300'}
                        `}>
                          {isDone ? '✓' : stage.icon}
                        </div>
                        {/* Label */}
                        <span className={`text-[10px] mt-1 text-center w-16 leading-tight
                          ${isFinalFail ? 'text-red-500 font-semibold' :
                            isDone       ? 'text-indigo-600 font-semibold' :
                            isActive     ? 'text-indigo-500 font-semibold' :
                                          'text-gray-400'}
                        `}>
                          {stage.label}
                        </span>
                      </div>

                      {/* Connector line */}
                      {i < STAGES.length - 1 && (
                        <div className={`flex-1 h-0.5 mx-1 transition-all ${
                          i < currentStage ? 'bg-indigo-400' : 'bg-gray-200'
                        }`} />
                      )}
                    </React.Fragment>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default PayoutPipeline;
