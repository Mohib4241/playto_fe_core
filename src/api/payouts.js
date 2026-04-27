import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1';

export const getMerchantDashboard = async (merchantId = 1, page = 1, limit = 10) => {
  const response = await axios.get(`${API_BASE_URL}/merchants/${merchantId}/dashboard/`, {
    params: { page, limit }
  });
  return response.data;
};

export const createPayout = async (data, idempotencyKey) => {
  const response = await axios.post(`${API_BASE_URL}/payouts/`, data, {
    headers: {
      'Idempotency-Key': idempotencyKey
    }
  });
  return response.data;
};

export const getPayoutDetail = async (payoutId) => {
  const response = await axios.get(`${API_BASE_URL}/payouts/${payoutId}/`);
  return response.data;
};

export const retryPayout = async (payoutId) => {
  const response = await axios.post(`${API_BASE_URL}/payouts/${payoutId}/retry/`);
  return response.data;
};

export const resetSystem = async () => {
  const response = await axios.post(`${API_BASE_URL}/system/reset/`);
  return response.data;
};
