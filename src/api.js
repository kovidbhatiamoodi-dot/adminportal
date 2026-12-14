const getAdminApiBaseUrl = () => {
  const explicitBaseUrl =
    import.meta.env.VITE_ADMIN_API_URL?.trim() ||
    import.meta.env.VITE_BACKEND_URL?.trim();

  if (explicitBaseUrl) {
    return explicitBaseUrl.replace(/\/$/, '');
  }

  return import.meta.env.DEV
    ? 'http://localhost:5056'
    : 'https://ultronbrain.moodi.org';
};

const API_BASE_URL = getAdminApiBaseUrl();
const BASE_URL = API_BASE_URL ? `${API_BASE_URL}/api/v1/admin` : '/api/v1/admin';

const getToken = () => localStorage.getItem('admin_token');

const headers = (extra = {}) => ({
  'Content-Type': 'application/json',
  ...(getToken() ? { Authorization: `Bearer ${getToken()}` } : {}),
  ...extra,
});

const handleResponse = async (res) => {
  const contentType = res.headers.get('content-type') || '';

  // If the server returned HTML (e.g. Vite proxy error page, Express 404 HTML),
  // do NOT try to parse it as JSON — give a clean error instead.
  if (!contentType.includes('application/json')) {
    if (!res.ok) {
      // Try to get the status text for context
      throw new Error(
        res.status === 0
          ? 'Cannot reach backend — make sure the server is running on port 5056'
          : `Server returned ${res.status} (${res.statusText || 'non-JSON response'}) — backend may not be running`
      );
    }
    // Unlikely but handle 2xx non-JSON gracefully
    return null;
  }

  // Safe JSON parse
  let json;
  try {
    json = await res.json();
  } catch {
    throw new Error('Server returned an invalid response — backend may not be running');
  }

  if (!res.ok) throw new Error(json.message || `Request failed (${res.status})`);
  return json.data;
};

// File downloads come back as CSV/XLSX, not JSON, so `handleResponse` cannot
// read them — but a *failed* download still returns the usual JSON error body,
// which is the part worth surfacing. Shared so every export reports failures
// the same way instead of dumping "Failed to fetch" on the user.
const fetchBlob = async (url) => {
  const res = await fetch(url, { headers: headers() });
  if (!res.ok) {
    const ct = res.headers.get('content-type') || '';
    if (ct.includes('application/json')) {
      const json = await res.json().catch(() => ({}));
      throw new Error(json.message || 'Export failed');
    }
    throw new Error(`Export failed (${res.status}) — backend may not be running`);
  }
  return res.blob();
};

// The filters the compi endpoints accept. Kept in one place because the list,
// the stats and both exports must agree on them — an export that quietly
// ignored a filter would hand someone a file that does not match their screen.
const COMPI_FILTER_KEYS = ['search', 'city', 'competition', 'status'];

const compiFilterParams = (filters = {}) => {
  const params = new URLSearchParams();
  for (const key of COMPI_FILTER_KEYS) {
    if (filters[key]) params.set(key, filters[key]);
  }
  return params;
};

// Competitions-portal registrations: list, stats and both exports share these.
const GENRE_FILTER_KEYS = ['search', 'genre', 'competition', 'status'];

const genreFilterParams = (filters = {}) => {
  const params = new URLSearchParams();
  for (const key of GENRE_FILTER_KEYS) {
    if (filters[key]) params.set(key, filters[key]);
  }
  return params;
};

// Same idea as COMPI_FILTER_KEYS, for the PR portal applications: the list,
// the stats and the export must agree on the filters or the CSV stops matching
// the screen it was exported from.
const PR_FILTER_KEYS = ['search', 'status', 'college'];

const prFilterParams = (filters = {}) => {
  const params = new URLSearchParams();
  for (const key of PR_FILTER_KEYS) {
    if (filters[key]) params.set(key, filters[key]);
  }
  return params;
};

// MI Creator (influencer) registrations: list, stats and export share these.
const INFLUENCER_FILTER_KEYS = ['search', 'status', 'category'];

const influencerFilterParams = (filters = {}) => {
  const params = new URLSearchParams();
  for (const key of INFLUENCER_FILTER_KEYS) {
    if (filters[key]) params.set(key, filters[key]);
  }
  return params;
};

// Accommodation registrations: list, stats and export must agree on the
// filters, same as the PR applications.
const ACCO_FILTER_KEYS = ['search', 'status', 'type', 'college'];

const accoFilterParams = (filters = {}) => {
  const params = new URLSearchParams();
  for (const key of ACCO_FILTER_KEYS) {
    if (filters[key]) params.set(key, filters[key]);
  }
  return params;
};

// Livewire + Soulstrings registrations: list, stats and export share these.
const PRONITES_FILTER_KEYS = ['search', 'event', 'round'];

const pronitesFilterParams = (filters = {}) => {
  const params = new URLSearchParams();
  for (const key of PRONITES_FILTER_KEYS) {
    if (filters[key]) params.set(key, filters[key]);
  }
  return params;
};

// Turns a backend path such as /api/v1/brands/img/x.webp into a full URL.
export const assetUrl = (path) =>
  !path || /^https?:/i.test(path) ? path : `${API_BASE_URL}${path}`;

// FormData bodies must not get headers()'s JSON content type: the browser sets
// the multipart boundary itself.
const brandForm = ({ file, link, order, active } = {}) => {
  const body = new FormData();
  if (file) body.append('image', file);
  if (link !== undefined) body.append('link', link);
  if (order !== undefined) body.append('order', String(order));
  if (active !== undefined) body.append('active', String(active));
  return body;
};
const authOnly = () => (getToken() ? { Authorization: `Bearer ${getToken()}` } : {});

export const api = {
  // ── CCP home page "Brands" panel (OCs + points team) ──
  getBrands: () =>
    fetch(`${BASE_URL}/brands`, { headers: headers() }).then(handleResponse),
  createBrand: (fields) =>
    fetch(`${BASE_URL}/brands`, { method: 'POST', headers: authOnly(), body: brandForm(fields) }).then(handleResponse),
  updateBrand: (id, fields) =>
    fetch(`${BASE_URL}/brands/${id}`, { method: 'PATCH', headers: authOnly(), body: brandForm(fields) }).then(handleResponse),
  deleteBrand: (id) =>
    fetch(`${BASE_URL}/brands/${id}`, { method: 'DELETE', headers: headers() }).then(handleResponse),

  login: (username, password) =>
    fetch(`${BASE_URL}/login`, {
      method: 'POST',
      headers: headers(),
      body: JSON.stringify({ username, password }),
    }).then(handleResponse),

  // Session bootstrap. Every signed-in role can call this — /stats cannot be
  // used for the purpose because it is admin-only, so a coordinator would be
  // signed straight back out on reload.
  getMe: () =>
    fetch(`${BASE_URL}/me`, { headers: headers() }).then(handleResponse),

  getStats: () =>
    fetch(`${BASE_URL}/stats`, { headers: headers() }).then(handleResponse),

  getRegistrationAnalytics: (days = 30) =>
    fetch(`${BASE_URL}/registration-analytics?days=${encodeURIComponent(days)}`, {
      headers: headers(),
    }).then(handleResponse),

  getRegistrationsByDate: (date) =>
    fetch(`${BASE_URL}/registrations-by-date?date=${encodeURIComponent(date)}`, {
      headers: headers(),
    }).then(handleResponse),

  getUsers: (page = 1, limit = 50, search = '') =>
    fetch(`${BASE_URL}/users?page=${page}&limit=${limit}&search=${encodeURIComponent(search)}`, {
      headers: headers(),
    }).then(handleResponse),

  updatePoints: (userId, points) =>
    fetch(`${BASE_URL}/users/${userId}/points`, {
      method: 'PATCH',
      headers: headers(),
      body: JSON.stringify({ points }),
    }).then(handleResponse),

  getUserPointsLog: (userId) =>
    fetch(`${BASE_URL}/users/${userId}/points-log`, { headers: headers() }).then(handleResponse),

  exportAllUsers: () => fetchBlob(`${BASE_URL}/users/export`),

  getPendingThreads: (page = 1) =>
    fetch(`${BASE_URL}/threads/pending?page=${page}&limit=20`, {
      headers: headers(),
    }).then(handleResponse),

  getAllThreads: (page = 1, status = '') =>
    fetch(`${BASE_URL}/threads?page=${page}&limit=20&status=${status}`, {
      headers: headers(),
    }).then(handleResponse),

  updateThreadStatus: (threadId, status) =>
    fetch(`${BASE_URL}/threads/${threadId}/status`, {
      method: 'PATCH',
      headers: headers(),
      body: JSON.stringify({ status }),
    }).then(handleResponse),

  getTasks: () =>
    fetch(`${BASE_URL}/tasks`, { headers: headers() }).then(handleResponse),

  getTaskGenres: () =>
    fetch(`${BASE_URL}/tasks/genres`, { headers: headers() }).then(handleResponse),

  createTask: (task) =>
    fetch(`${BASE_URL}/tasks`, {
      method: 'POST',
      headers: headers(),
      body: JSON.stringify(task),
    }).then(handleResponse),

  updateTask: (taskId, task) =>
    fetch(`${BASE_URL}/tasks/${taskId}`, {
      method: 'PATCH',
      headers: headers(),
      body: JSON.stringify(task),
    }).then(handleResponse),

  deleteTask: (taskId) =>
    fetch(`${BASE_URL}/tasks/${taskId}`, {
      method: 'DELETE',
      headers: headers(),
    }).then(handleResponse),

  getTaskSubmissions: (page = 1, status = '') =>
    fetch(`${BASE_URL}/task-submissions?page=${page}&limit=20&status=${status}`, {
      headers: headers(),
    }).then(handleResponse),

  updateTaskSubmissionStatus: (submissionId, status) =>
    fetch(`${BASE_URL}/task-submissions/${submissionId}/status`, {
      method: 'PATCH',
      headers: headers(),
      body: JSON.stringify({ status }),
    }).then(handleResponse),

  getPrCandidates: (page = 1, status = 'pending', search = '') => {
    const params = new URLSearchParams({ page, limit: 20, status });
    if (search.trim()) params.set('search', search.trim());
    return fetch(`${BASE_URL}/pr-candidates?${params}`, {
      headers: headers(),
    }).then(handleResponse);
  },

  updatePrStatus: (userId, status) =>
    fetch(`${BASE_URL}/pr-candidates/${userId}/status`, {
      method: 'PATCH',
      headers: headers(),
      body: JSON.stringify({ status }),
    }).then(handleResponse),

  // ── PR portal applications (superadmin + admin) ───────────────────────
  // 403 for coordinator and compi. Distinct from getPrCandidates above: that is
  // the earned-promotion review queue, this is the students who applied through
  // the /pr portal themselves.
  // Same filters on all three, so the tiles and the CSV describe the rows the
  // list is showing.
  getPrApplications: (page = 1, filters = {}) => {
    const params = prFilterParams(filters);
    params.set('page', page);
    params.set('limit', 50);
    return fetch(`${BASE_URL}/pr-applications?${params}`, {
      headers: headers(),
    }).then(handleResponse);
  },

  getPrApplicationStats: (filters = {}, days = 30) => {
    const params = prFilterParams(filters);
    params.set('days', days);
    return fetch(`${BASE_URL}/pr-applications/stats?${params}`, {
      headers: headers(),
    }).then(handleResponse);
  },

  exportPrApplications: (filters = {}) =>
    fetchBlob(`${BASE_URL}/pr-applications/export?${prFilterParams(filters)}`),

  // ── Contingent Leader applications (superadmin + admin) ───────────────
  // 403 for coordinator, compi and informal — the same gate as the PR portal
  // applications above. Same filters (search / status / college) on all three
  // reads, so the tiles and the CSV describe the rows the list is showing.
  getClApplications: (page = 1, filters = {}) => {
    const params = prFilterParams(filters);
    params.set('page', page);
    params.set('limit', 50);
    return fetch(`${BASE_URL}/cl-applications?${params}`, {
      headers: headers(),
    }).then(handleResponse);
  },

  getClApplicationStats: (filters = {}, days = 30) => {
    const params = prFilterParams(filters);
    params.set('days', days);
    return fetch(`${BASE_URL}/cl-applications/stats?${params}`, {
      headers: headers(),
    }).then(handleResponse);
  },

  exportClApplications: (filters = {}) =>
    fetchBlob(`${BASE_URL}/cl-applications/export?${prFilterParams(filters)}`),

  updateClApplicationStatus: (id, status) =>
    fetch(`${BASE_URL}/cl-applications/${encodeURIComponent(id)}/status`, {
      method: 'PATCH',
      headers: headers(),
      body: JSON.stringify({ status }),
    }).then(handleResponse),

  // ── MI Creator registrations (superadmin + admin + media) ─────────────
  // 403 for coordinator, compi, informal and coordadmin. Same filters
  // (search / status / category) on the list, the stats and the CSV, so the tiles
  // and the file describe the rows the list is showing.
  getInfluencerRegistrations: (page = 1, filters = {}) => {
    const params = influencerFilterParams(filters);
    params.set('page', page);
    params.set('limit', 50);
    return fetch(`${BASE_URL}/influencer-registrations?${params}`, {
      headers: headers(),
    }).then(handleResponse);
  },

  getInfluencerStats: (filters = {}, days = 30) => {
    const params = influencerFilterParams(filters);
    params.set('days', days);
    return fetch(`${BASE_URL}/influencer-registrations/stats?${params}`, {
      headers: headers(),
    }).then(handleResponse);
  },

  exportInfluencerRegistrations: (filters = {}) =>
    fetchBlob(`${BASE_URL}/influencer-registrations/export?${influencerFilterParams(filters)}`),

  updateInfluencerStatus: (id, status) =>
    fetch(`${BASE_URL}/influencer-registrations/${encodeURIComponent(id)}/status`, {
      method: 'PATCH',
      headers: headers(),
      body: JSON.stringify({ status }),
    }).then(handleResponse),

  // ── Add points by MI number (superadmin + points) ─────────────────────
  // entries: [{ mi_no, points }], at most 500 per call. On a 400 the thrown
  // error carries `invalid` (the rows the server refused) so the page can show
  // them; nothing is added when any row is invalid.
  awardPoints: async (entries, source = 'manual') => {
    const res = await fetch(`${BASE_URL}/points/award`, {
      method: 'POST',
      headers: headers(),
      body: JSON.stringify({ entries, source }),
    });
    const ct = res.headers.get('content-type') || '';
    if (!res.ok && ct.includes('application/json')) {
      const json = await res.json().catch(() => ({}));
      const err = new Error(json.message || `Request failed (${res.status})`);
      err.invalid = json.data?.invalid ?? [];
      throw err;
    }
    return handleResponse(res);
  },

  // ── Indigo Art Project (IAP) registrations (admin + superadmin + iap) ──
  // Read-only: a searchable list and a CSV export. 403 for every other role.
  getIapRegistrations: (page = 1, search = '') => {
    const params = new URLSearchParams({ page, limit: 50 });
    if (search) params.set('search', search);
    return fetch(`${BASE_URL}/iap-registrations?${params}`, {
      headers: headers(),
    }).then(handleResponse);
  },

  exportIapRegistrations: (search = '') => {
    const params = new URLSearchParams();
    if (search) params.set('search', search);
    return fetchBlob(`${BASE_URL}/iap-registrations/export?${params}`);
  },

  // ── Livewire + Soulstrings registrations (superadmin + pronites) ──────
  // Read-only. 403 for every other role. Filters: event / round / search.
  getPronitesRegistrations: (page = 1, filters = {}) => {
    const params = pronitesFilterParams(filters);
    params.set('page', page);
    params.set('limit', 50);
    return fetch(`${BASE_URL}/pronites-registrations?${params}`, {
      headers: headers(),
    }).then(handleResponse);
  },

  getPronitesStats: (filters = {}) => {
    const qs = pronitesFilterParams(filters).toString();
    return fetch(`${BASE_URL}/pronites-registrations/stats${qs ? `?${qs}` : ''}`, {
      headers: headers(),
    }).then(handleResponse);
  },

  exportPronitesRegistrations: (filters = {}) =>
    fetchBlob(`${BASE_URL}/pronites-registrations/export?${pronitesFilterParams(filters)}`),

  // ── Accommodation registrations (superadmin + admin) ──────────────────
  // 403 for coordinator, compi and informal — hospitality's sheet, not the
  // multicity teams'. Same three-call shape as the PR applications above.
  getAccoRegistrations: (page = 1, filters = {}) => {
    const params = accoFilterParams(filters);
    params.set('page', page);
    params.set('limit', 50);
    return fetch(`${BASE_URL}/acco-registrations?${params}`, {
      headers: headers(),
    }).then(handleResponse);
  },

  updateAccoRegistrationType: (id, registration_type) =>
    fetch(`${BASE_URL}/acco-registrations/${encodeURIComponent(id)}/type`, {
      method: 'PATCH',
      headers: headers(),
      body: JSON.stringify({ registration_type }),
    }).then(handleResponse),

  getAccoComparison: () =>
    fetch(`${BASE_URL}/acco-registrations/compare`, { headers: headers() }).then(handleResponse),

  getAccoStats: (filters = {}) => {
    const qs = accoFilterParams(filters).toString();
    return fetch(`${BASE_URL}/acco-registrations/stats${qs ? `?${qs}` : ''}`, {
      headers: headers(),
    }).then(handleResponse);
  },

  exportAccoRegistrations: (filters = {}) =>
    fetchBlob(`${BASE_URL}/acco-registrations/export?${accoFilterParams(filters)}`),

  // ── Aadhaar verification (superadmin + admin + coordadmin) ─────────────────────────
  // The eligible email list and who on it has verified their Aadhaar. 403 for
  // every other role. The backend relays these to the Aadhaar service.
  getAadhaarStats: () =>
    fetch(`${BASE_URL}/aadhaar/stats`, { headers: headers() }).then(handleResponse),

  getAadhaarEmails: ({ q = '', status = 'all', skip = 0, limit = 50 } = {}) => {
    const params = new URLSearchParams({ status, skip, limit });
    if (q.trim()) params.set('q', q.trim());
    return fetch(`${BASE_URL}/aadhaar/emails?${params}`, { headers: headers() }).then(handleResponse);
  },

  // Every failed attempt of one person, with what differed (CCP vs Aadhaar).
  getAadhaarAttempts: (email) =>
    fetch(`${BASE_URL}/aadhaar/attempts?email=${encodeURIComponent(email)}`, { headers: headers() }).then(handleResponse),

  // Not `headers()`: it forces a JSON content type, which would break the
  // multipart boundary the browser sets for a FormData body.
  uploadAadhaarEmails: (file) => {
    const body = new FormData();
    body.append('file', file);
    return fetch(`${BASE_URL}/aadhaar/emails/upload`, {
      method: 'POST',
      headers: getToken() ? { Authorization: `Bearer ${getToken()}` } : {},
      body,
    }).then(handleResponse);
  },

  removeAadhaarEmail: (email) =>
    fetch(`${BASE_URL}/aadhaar/emails?email=${encodeURIComponent(email)}`, {
      method: 'DELETE',
      headers: headers(),
    }).then(handleResponse),

  syncAadhaarWithHaven: () =>
    fetch(`${BASE_URL}/aadhaar/haven-sync`, { method: 'POST', headers: headers() }).then(handleResponse),

  // The person's stored e-Aadhaar PDF (404 when none was kept).
  downloadAadhaarDocument: (email) =>
    fetchBlob(`${BASE_URL}/aadhaar/document?email=${encodeURIComponent(email)}`),

  exportAadhaarProgress: (status = 'all') =>
    fetchBlob(`${BASE_URL}/aadhaar/export?status=${encodeURIComponent(status)}`),

  // ── Multicity competitions (compi role only) ──────────────────────────
  // These 403 for admin and coordinator tokens by design — the multicity
  // registrations belong to a different team. See admin.routes.js.
  // Takes the same filters as getCompiRegistrations, because the stats describe
  // the rows that call returns. Sending no filters asks for fest-wide totals.
  getCompiStats: (filters = {}) => {
    const qs = compiFilterParams(filters).toString();
    return fetch(`${BASE_URL}/compi/stats${qs ? `?${qs}` : ''}`, {
      headers: headers(),
    }).then(handleResponse);
  },

  // Per-day registrations and participants for the same filters, for the chart.
  getCompiDaily: (filters = {}, days = 30) => {
    const params = compiFilterParams(filters);
    params.set('days', days);
    return fetch(`${BASE_URL}/compi/daily?${params}`, {
      headers: headers(),
    }).then(handleResponse);
  },

  getCompiRegistrations: (page = 1, filters = {}) => {
    const params = compiFilterParams(filters);
    params.set('page', page);
    params.set('limit', 50);
    return fetch(`${BASE_URL}/compi/registrations?${params}`, {
      headers: headers(),
    }).then(handleResponse);
  },

  // Returns a blob rather than JSON: the CSV is built server-side so the
  // browser never holds every registration in memory to format it.
  exportCompiRegistrations: (filters = {}) =>
    fetchBlob(`${BASE_URL}/compi/registrations/export?${compiFilterParams(filters)}`),

  // Same data, competition-wise: an .xlsx workbook with a summary sheet and one
  // sheet per competition. Built server-side for the same reason as the CSV —
  // and because splitting it here would mean shipping a spreadsheet library to
  // the browser to do what the backend can already do in one pass.
  exportCompiRegistrationsExcel: (filters = {}) =>
    fetchBlob(`${BASE_URL}/compi/registrations/export-excel?${compiFilterParams(filters)}`),

  // ── Competitions portal (/competitions) registrations ─────────────────
  // compi, informal, vogue and superadmin; admin and coordinator get a 403.
  // A different collection, so a different set of filters (genre, not city).
  getGenreRegistrations: (page = 1, filters = {}) => {
    const params = genreFilterParams(filters);
    params.set('page', page);
    params.set('limit', 50);
    return fetch(`${BASE_URL}/genre-regs?${params}`, {
      headers: headers(),
    }).then(handleResponse);
  },

  getGenreStats: (filters = {}) => {
    const qs = genreFilterParams(filters).toString();
    return fetch(`${BASE_URL}/genre-regs/stats${qs ? `?${qs}` : ''}`, {
      headers: headers(),
    }).then(handleResponse);
  },

  getGenreAnalytics: (days = 30, filters = {}) => {
    const params = genreFilterParams(filters);
    params.set('days', days);
    return fetch(`${BASE_URL}/genre-regs/analytics?${params}`, {
      headers: headers(),
    }).then(handleResponse);
  },

  exportGenreRegistrations: (filters = {}) =>
    fetchBlob(`${BASE_URL}/genre-regs/export?${genreFilterParams(filters)}`),

  exportGenreRegistrationsExcel: (filters = {}) =>
    fetchBlob(`${BASE_URL}/genre-regs/export-excel?${genreFilterParams(filters)}`),
};
