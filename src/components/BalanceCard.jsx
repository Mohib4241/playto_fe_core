import React from 'react';

const BalanceCard = ({ balancePaise, heldBalancePaise }) => {
  const formatINR = (paise) => (paise / 100).toLocaleString('en-IN', {
    style: 'currency',
    currency: 'INR',
  });

  return (
    <div className="grid grid-cols-1 gap-4">
      <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100 transition-all hover:shadow-xl">
        <h3 className="text-gray-500 text-sm font-medium uppercase tracking-wider mb-2">Available Balance</h3>
        <div className="flex items-baseline space-x-2">
          <span className="text-4xl font-bold text-indigo-600">{formatINR(balancePaise)}</span>
        </div>
        <div className="mt-4 flex items-center text-sm text-gray-400">
          Funds ready for withdrawal
        </div>
      </div>

      <div className="bg-gray-50 rounded-xl shadow p-6 border border-gray-200 border-dashed">
        <h3 className="text-gray-500 text-sm font-medium uppercase tracking-wider mb-2">Held Balance</h3>
        <div className="flex items-baseline space-x-2">
          <span className="text-2xl font-bold text-gray-600">{formatINR(heldBalancePaise)}</span>
        </div>
        <div className="mt-2 text-xs text-gray-400">
          Pending payout processing
        </div>
      </div>
    </div>
  );
};

export default BalanceCard;
