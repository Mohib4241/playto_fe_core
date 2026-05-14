import React, { useState } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { motion } from 'framer-motion';
import { createPayout } from '../api/payouts';
import { Send, CreditCard, Sparkles, AlertCircle, Check } from 'lucide-react';

const BANK_ACCOUNT_ID_PATTERN = /^[A-Za-z0-9_-]{6,40}$/;

const PayoutForm = ({ onSuccess }) => {
  const [amount, setAmount] = useState('');
  const [bankAccount, setBankAccount] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [successAnim, setSuccessAnim] = useState(false);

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
        merchant_id: 1
      }, idempotencyKey);
      
      setSuccessAnim(true);
      setTimeout(() => setSuccessAnim(false), 2000);

      setAmount('');
      setBankAccount('');
      if (onSuccess) onSuccess(response);
    } catch (err) {
      setError(err.response?.data?.error || 'Transaction pipeline authorization error.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.2 }}
      className="relative rounded-2xl glass-panel p-6 sm:p-8 flex flex-col justify-between overflow-hidden"
    >
      {/* Background radial gradient bloom inside module */}
      <div className="absolute top-0 right-0 h-64 w-64 rounded-full bg-gradient-to-br from-indigo-600/10 via-purple-600/5 to-transparent blur-3xl pointer-events-none"></div>

      <div>
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-lg font-bold tracking-tight text-white flex items-center gap-2">
              Payment Dispatch Engine
              <Sparkles className="h-4 w-4 text-indigo-400" />
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">Secure atomic withdrawal settlement</p>
          </div>
          <div className="h-8 w-8 rounded-full bg-white/5 border border-white/10 flex items-center justify-center">
            <Send className="h-3.5 w-3.5 text-indigo-400" />
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Amount Field */}
          <div className="relative">
            <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">
              Disbursement Amount (INR)
            </label>
            <div className="relative flex items-center">
              <div className="absolute left-3.5 text-indigo-400 font-bold pointer-events-none text-sm font-mono">
                ₹
              </div>
              <input
                type="number"
                step="0.01"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full rounded-xl bg-slate-950/60 pl-10 pr-16 py-3 text-sm font-semibold text-white placeholder-slate-500 border border-white/10 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 outline-none transition-all duration-200 shadow-inner"
                placeholder="0.00"
                required
              />
              <span className="absolute right-3.5 text-xs font-bold text-slate-500 bg-white/5 px-2 py-1 rounded-md border border-white/5 pointer-events-none">
                INR
              </span>
            </div>
          </div>

          {/* Bank Account Field */}
          <div className="relative">
            <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">
              Target Ledger / Account ID
            </label>
            <div className="relative flex items-center">
              <div className="absolute left-3.5 text-slate-400 pointer-events-none">
                <CreditCard className="h-4 w-4 text-indigo-400" />
              </div>
              <input
                type="text"
                value={bankAccount}
                onChange={(e) => setBankAccount(e.target.value)}
                className="w-full rounded-xl bg-slate-950/60 pl-10 pr-4 py-3 text-sm font-semibold text-white placeholder-slate-500 border border-white/10 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 outline-none transition-all duration-200 shadow-inner font-mono"
                placeholder="ACC_ID_XXXXXX"
                minLength={6}
                maxLength={40}
                pattern="[A-Za-z0-9_-]{6,40}"
                required
              />
            </div>
            <p className="mt-1 text-[11px] text-slate-500">Alpha-numeric string formatting (6-40 characters).</p>
          </div>

          {error && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="p-3 bg-red-950/40 text-red-400 text-xs rounded-xl border border-red-500/30 flex items-center gap-2"
            >
              <AlertCircle className="h-4 w-4 shrink-0 text-red-400" />
              <span>{error}</span>
            </motion.div>
          )}

          {/* Submit Button */}
          <div className="pt-2">
            <motion.button
              type="submit"
              disabled={loading || successAnim}
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.98 }}
              className="relative group w-full py-3.5 px-6 rounded-full font-bold text-white shadow-xl overflow-hidden focus:outline-none disabled:opacity-70 disabled:cursor-not-allowed transition-all duration-300"
              style={{
                background: 'linear-gradient(135deg, #7c3aed, #4f46e5, #2563eb)',
                boxShadow: '0 8px 25px rgba(79, 70, 229, 0.4)',
              }}
            >
              {/* Premium shine layer overlay */}
              <div className="absolute inset-0 w-1/2 h-full bg-gradient-to-r from-transparent via-white/20 to-transparent skew-x-12 translate-x-[-100%] group-hover:translate-x-[300%] transition-transform duration-1000"></div>

              <div className="relative flex items-center justify-center gap-2 text-sm tracking-wide">
                {loading ? (
                  <>
                    <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    <span>Executing Protocol...</span>
                  </>
                ) : successAnim ? (
                  <>
                    <Check className="h-4 w-4 text-emerald-300 stroke-[3]" />
                    <span className="text-emerald-200">Dispatched Successfully</span>
                  </>
                ) : (
                  <>
                    <span>Execute Instant Payout</span>
                    <Send className="h-3.5 w-3.5 text-indigo-200 transition-transform group-hover:translate-x-0.5" />
                  </>
                )}
              </div>
            </motion.button>
          </div>
        </form>
      </div>

      {/* Footer hint */}
      <div className="mt-6 pt-4 border-t border-white/5 flex items-center justify-between text-[10px] text-slate-500 font-mono">
        <span>SECURITY: RSA-2048</span>
        <span>IDEMPOTENCY: ACTIVE</span>
      </div>
    </motion.div>
  );
};

export default PayoutForm;
