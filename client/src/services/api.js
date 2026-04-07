const BASE_URL = process.env.REACT_APP_API_URL || '/api';

const handleResponse = async (res) => {
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || `HTTP error ${res.status}`);
  }
  return data;
};

// ── Morning Routine ──────────────────────────────────────────────────────────
export const morningRoutineAPI = {
  getAll: (date) => {
    const url = date ? `${BASE_URL}/morning-routine?date=${date}` : `${BASE_URL}/morning-routine`;
    return fetch(url).then(handleResponse);
  },
  create: (task) =>
    fetch(`${BASE_URL}/morning-routine`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(task),
    }).then(handleResponse),
  update: (id, updates) =>
    fetch(`${BASE_URL}/morning-routine/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates),
    }).then(handleResponse),
  delete: (id) =>
    fetch(`${BASE_URL}/morning-routine/${id}`, { method: 'DELETE' }).then(handleResponse),
};

// ── Coffee & Reading ─────────────────────────────────────────────────────────
export const coffeeReadingAPI = {
  getAll: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return fetch(`${BASE_URL}/coffee-reading${qs ? '?' + qs : ''}`).then(handleResponse);
  },
  create: (entry) =>
    fetch(`${BASE_URL}/coffee-reading`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(entry),
    }).then(handleResponse),
  update: (id, updates) =>
    fetch(`${BASE_URL}/coffee-reading/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates),
    }).then(handleResponse),
  delete: (id) =>
    fetch(`${BASE_URL}/coffee-reading/${id}`, { method: 'DELETE' }).then(handleResponse),
};

// ── College Attendance ───────────────────────────────────────────────────────
export const collegeAttendanceAPI = {
  getAll: (date) => {
    const url = date
      ? `${BASE_URL}/college-attendance?date=${date}`
      : `${BASE_URL}/college-attendance`;
    return fetch(url).then(handleResponse);
  },
  create: (record) =>
    fetch(`${BASE_URL}/college-attendance`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(record),
    }).then(handleResponse),
  update: (id, updates) =>
    fetch(`${BASE_URL}/college-attendance/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates),
    }).then(handleResponse),
  delete: (id) =>
    fetch(`${BASE_URL}/college-attendance/${id}`, { method: 'DELETE' }).then(handleResponse),
};
