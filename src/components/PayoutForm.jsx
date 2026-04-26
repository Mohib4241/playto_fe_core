import React, { useState } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { createPayout } from '../api/payouts';

const BANK_ACCOUNT_ID_PATTERN = /^[A-Za-z0-9_-]{6,40}$/;

const PayoutForm = ({ onSuccess }) => {
  const [amount, setAmount] = useState('');
  const [bankAccount, setBankAccount] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    const normalizedBankAccount = bankAccount.trim();
    if (!BANK_ACCOUNT_ID_PATTERN.test(normalizedBankAccount)) {
      setError('Account ID must be 6-40 characters using only letters, numbers, hyphen, or underscore.');
      return;
    }

    setLoading(true);
    const idempotencyKey = uuidv4();
    const amountPaise = Math.round(parseFloat(amount) * 100);

    try {
      const response = await createPayout({
        amount_paise: amountPaise,
        bank_account_id: normalizedBankAccount,
        merchant_id: 1 // Default for demo
      }, idempotencyKey);
      
      setAmount('');
      setBankAccount('');
      if (onSuccess) onSuccess(response);
    } catch (err) {
      setError(err.response?.data?.error || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100 mt-6">
      <h3 className="text-xl font-bold text-gray-800 mb-6">Request Payout</h3>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Amount (INR)</label>
          <input
            type="number"
            step="0.01"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
            placeholder="0.00"
            required
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Bank Account ID</label>
          <input
            type="text"
            value={bankAccount}
            onChange={(e) => setBankAccount(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
            placeholder="ACC_123456"
            minLength={6}
            maxLength={40}
            pattern="[A-Za-z0-9_-]{6,40}"
            required
          />
          <p className="mt-1 text-xs text-gray-400">Use 6-40 letters, numbers, hyphen, or underscore.</p>
        </div>

        {error && (
          <div className="p-3 bg-red-50 text-red-600 text-sm rounded-lg border border-red-100">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className={`w-full py-3 px-4 rounded-lg font-bold text-white shadow-md transition-all ${
            loading ? 'bg-indigo-400 cursor-not-allowed' : 'bg-indigo-600 hover:bg-indigo-700 active:scale-95'
          }`}
        >
          {loading ? 'Processing...' : 'Withdraw Funds'}
        </button>
      </form>
    </div>
  );
};

export default PayoutForm;
