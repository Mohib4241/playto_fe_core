import { useState, useEffect, useRef } from 'react';
import { getPayoutDetail } from '../api/payouts';

export const usePolling = (payoutId, onComplete) => {
  const [payout, setPayout] = useState(null);
  const [error, setError] = useState(null);
  const timerRef = useRef(null);

  useEffect(() => {
    if (!payoutId) return;

    const poll = async () => {
      try {
        const data = await getPayoutDetail(payoutId);
        setPayout(data);

        if (data.status === 'completed' || data.status === 'failed') {
          if (timerRef.current) clearInterval(timerRef.current);
          if (onComplete) onComplete(data);
        }
      } catch (err) {
        setError(err);
        if (timerRef.current) clearInterval(timerRef.current);
      }
    };

    // Initial check
    poll();

    // Start interval
    timerRef.current = setInterval(poll, 3000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [payoutId, onComplete]);

  return { payout, error };
};
