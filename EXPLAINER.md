# Frontend Technical Explainer (playto_fe_core)

This document explains how the frontend architecture supports the production requirements of a money-moving system.

## 1. The Ledger (Display Logic)
**The Query (UI Perspective):**
The frontend displays two distinct balances: `Available` and `Held`.
*   **Logic**: The frontend fetches the payload from `/dashboard/` which includes `balance_paise` (Available) and `held_balance_paise` (Reserved).
*   **Engineering Decision**: We never calculate the balance on the client. We trust the ledger-backed values from the BE to ensure the user sees exactly what the database has reserved.

## 2. The Lock (UX Prevention)
**The Guard Code:**
While the database handles the hard lock, the frontend implements a "Soft Guard":
```javascript
// In PayoutForm.jsx
const handleSubmit = async () => {
  if (amount > availableBalance) {
    setError("Insufficient funds");
    return;
  }
  setLoading(true);
  // ... call API ...
}
```
**Rationale**: We prevent invalid requests from ever hitting the network, reducing load on the database lock during obvious overdraft attempts.

## 3. The Idempotency (Key Generation)
**How it works:**
The frontend generates a unique `Idempotency-Key` for every payout attempt:
```javascript
const idempotencyKey = uuidv4();
const response = await axios.post('/payouts/', data, {
  headers: { 'Idempotency-Key': idempotencyKey }
});
```
**Resilience**: If the network times out but the request actually reached the server, the frontend can safely retry with the *same* key. The UI uses the key to track the "intent" of the payment across retries.

## 4. The State Machine (Live Updates)
**Terminal State UI:**
The frontend uses a polling mechanism to monitor the payout lifecycle:
```javascript
// Dashboard.jsx
useEffect(() => {
  const timer = setInterval(() => { fetchDashboard(); }, 2000);
  return () => clearInterval(timer);
}, []);
```
**UI States**: The `PayoutPipeline.jsx` component visualizes the backend state machine (`api_received -> balance_checked -> queued -> processing -> done`). Once a payout hits a terminal state (`completed` or `failed`), the pipeline stops animating, reflecting the backend's strict state transition rules.

## 5. The AI Audit (Data Formatting)
**Subtly Wrong AI Code:**
AI initially suggested handling currency as floats:
```javascript
// WRONG: Use float for money
const amount = parseFloat(inputAmount); 
```
**The Catch**: Floating point math in JavaScript (e.g., `0.1 + 0.2 !== 0.3`) is dangerous for financial applications.
**The Fix**: I enforced **Integer-only math (Paise)** throughout the FE. All inputs are converted to integers immediately, and all displays use a formatter that divides the integer by 100, ensuring zero rounding errors in the UI.
