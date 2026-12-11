const DEFAULT_API_BASE = 'http://localhost:5000/api';

export const API_BASE = window.LOANLENS_API_URL || DEFAULT_API_BASE;

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const details = data?.details ? Object.values(data.details).join(' ') : '';
    throw new Error(details || data?.message || `Request failed (${res.status})`);
  }
  return data;
}

export const checkHealth = () => request('/health');
export const postEmiCalculation = (loan) => request('/calc/emi', { method: 'POST', body: JSON.stringify({ loan }) });
export const postCompareLoans = (loanA, loanB) =>
  request('/calc/compare', { method: 'POST', body: JSON.stringify({ loanA, loanB }) });

export const fetchSavedLoans = () => request('/loans');
export const saveLoanRecord = (payload) => request('/loans', { method: 'POST', body: JSON.stringify(payload) });
export const deleteLoanRecord = (id) => request(`/loans/${id}`, { method: 'DELETE' });
