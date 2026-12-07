/* =========================================================
   Google Workspace Integration Client (Firebase Auth + Calendar & Sheets APIs)
   - Authenticates via Firebase Auth (GoogleAuthProvider + signInWithPopup)
   - Access token cached strictly in-memory (cleared via onAuthStateChanged)
   - Supports Google Calendar API v3 & Google Sheets API v4
   ========================================================= */

import { initializeApp, getApps, getApp } from 'https://www.gstatic.com/firebasejs/11.6.0/firebase-app.js';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  onAuthStateChanged,
  signOut as fbSignOut,
} from 'https://www.gstatic.com/firebasejs/11.6.0/firebase-auth.js';

const SCOPES = [
  'https://www.googleapis.com/auth/calendar.events',
  'https://www.googleapis.com/auth/spreadsheets',
];

let appPromise = null;
let authInstance = null;
let providerInstance = null;

// Strictly in-memory OAuth access token cache (never stored in localStorage/sessionStorage)
let cachedAccessToken = null;
let currentGoogleUser = null;
let isSigningIn = false;
const listeners = new Set();

const calCache = {
  month: '',
  items: [],
  loading: false,
  error: '',
  lastSync: '',
};

function notifyListeners() {
  const detail = {
    ready: Boolean(currentGoogleUser && cachedAccessToken),
    user: currentGoogleUser,
  };
  listeners.forEach((cb) => {
    try {
      cb(detail);
    } catch {
      /* ignore listener error */
    }
  });
  window.dispatchEvent(new CustomEvent('gws-change', { detail }));
}

async function ensureAuth() {
  if (authInstance && providerInstance) {
    return { auth: authInstance, provider: providerInstance };
  }
  if (!appPromise) {
    appPromise = fetch('/firebase-applet-config.json', { cache: 'no-store' })
      .then((res) => {
        if (!res.ok) throw new Error('Gagal memuat konfigurasi Firebase Auth.');
        return res.json();
      })
      .then((cfg) => {
        const app = getApps().length ? getApp() : initializeApp(cfg);
        const auth = getAuth(app);
        const provider = new GoogleAuthProvider();
        SCOPES.forEach((scope) => provider.addScope(scope));
        provider.setCustomParameters({ prompt: 'select_account' });

        onAuthStateChanged(auth, (user) => {
          currentGoogleUser = user || null;
          if (!user) {
            cachedAccessToken = null;
            calCache.month = '';
            calCache.items = [];
            calCache.error = '';
            calCache.lastSync = '';
          } else if (!cachedAccessToken && !isSigningIn) {
            cachedAccessToken = null;
          }
          notifyListeners();
        });

        authInstance = auth;
        providerInstance = provider;
        return { auth, provider };
      });
  }
  return appPromise;
}

async function signIn() {
  const { auth, provider } = await ensureAuth();
  isSigningIn = true;
  try {
    const result = await signInWithPopup(auth, provider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    if (!credential || !credential.accessToken) {
      throw new Error('Token akses Google tidak diterima. Silakan coba masuk kembali.');
    }
    cachedAccessToken = credential.accessToken;
    currentGoogleUser = result.user;
    calCache.error = '';
    notifyListeners();
    return { user: result.user, accessToken: cachedAccessToken };
  } finally {
    isSigningIn = false;
  }
}

async function signOut() {
  const { auth } = await ensureAuth();
  await fbSignOut(auth);
  cachedAccessToken = null;
  currentGoogleUser = null;
  calCache.month = '';
  calCache.items = [];
  calCache.error = '';
  calCache.lastSync = '';
  notifyListeners();
}

function isReady() {
  return Boolean(currentGoogleUser && cachedAccessToken);
}

function getUser() {
  return currentGoogleUser;
}

function getAccessToken() {
  return cachedAccessToken;
}

function onChange(cb) {
  if (typeof cb === 'function') listeners.add(cb);
  return () => listeners.delete(cb);
}

async function gwsFetch(url, options = {}) {
  const token = cachedAccessToken;
  if (!token) {
    const err = new Error('Silakan Sign in with Google terlebih dahulu.');
    err.code = 'AUTH_REQUIRED';
    throw err;
  }
  const headers = {
    Authorization: `Bearer ${token}`,
    ...(options.body ? { 'Content-Type': 'application/json' } : {}),
    ...(options.headers || {}),
  };
  const res = await fetch(url, { ...options, headers });
  if (res.status === 401) {
    cachedAccessToken = null;
    notifyListeners();
    const err = new Error('Sesi Google telah berakhir. Silakan Sign in with Google kembali.');
    err.code = 'AUTH_REQUIRED';
    throw err;
  }
  if (res.status === 204) return null;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg = (data && data.error && data.error.message) || `Permintaan Google Workspace gagal (${res.status}).`;
    const err = new Error(msg);
    err.status = res.status;
    throw err;
  }
  return data;
}

/* ---------- Google Calendar API v3 ---------- */
function pad2(n) {
  return String(n).padStart(2, '0');
}

function addOneDay(isoDate) {
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + 1));
  return `${dt.getUTCFullYear()}-${pad2(dt.getUTCMonth() + 1)}-${pad2(dt.getUTCDate())}`;
}

function normalizeGcalEvent(ev) {
  const startRaw = (ev && ev.start) || {};
  const endRaw = (ev && ev.end) || {};
  let date = '';
  let time = '';
  let endTime = '';
  let allDay = false;

  if (startRaw.date) {
    allDay = true;
    date = startRaw.date;
  } else if (startRaw.dateTime) {
    const dt = new Date(startRaw.dateTime);
    const jktDate = dt.toLocaleDateString('en-CA', { timeZone: 'Asia/Jakarta' });
    const jktTime = dt.toLocaleTimeString('en-GB', { timeZone: 'Asia/Jakarta', hour: '2-digit', minute: '2-digit', hour12: false });
    date = jktDate;
    time = jktTime;
    if (endRaw.dateTime) {
      const edt = new Date(endRaw.dateTime);
      endTime = edt.toLocaleTimeString('en-GB', { timeZone: 'Asia/Jakarta', hour: '2-digit', minute: '2-digit', hour12: false });
    }
  }

  return {
    id: ev.id,
    summary: ev.summary || '(Tanpa judul)',
    description: ev.description || '',
    location: ev.location || '',
    htmlLink: ev.htmlLink || '',
    date,
    time,
    endTime,
    allDay,
    raw: ev,
  };
}

function buildCalendarPayload({ title, date, time, endTime, description, location }) {
  const summary = String(title || 'Jadwal Muda Group').trim();
  const payload = { summary };
  if (description) payload.description = String(description).trim();
  if (location) payload.location = String(location).trim();

  const cleanTime = /^\d{2}:\d{2}$/.test(String(time || '').trim()) ? String(time).trim() : '';
  if (cleanTime) {
    let endT = /^\d{2}:\d{2}$/.test(String(endTime || '').trim()) ? String(endTime).trim() : '';
    let endD = date;
    if (!endT) {
      const [hh, mm] = cleanTime.split(':').map(Number);
      const totalMin = hh * 60 + mm + 60;
      if (totalMin >= 24 * 60) {
        endD = addOneDay(date);
        endT = `${pad2(Math.floor((totalMin - 1440) / 60))}:${pad2(totalMin % 60)}`;
      } else {
        endT = `${pad2(Math.floor(totalMin / 60))}:${pad2(totalMin % 60)}`;
      }
    } else if (endT <= cleanTime) {
      endD = addOneDay(date);
    }
    payload.start = { dateTime: `${date}T${cleanTime}:00+07:00`, timeZone: 'Asia/Jakarta' };
    payload.end = { dateTime: `${endD}T${endT}:00+07:00`, timeZone: 'Asia/Jakarta' };
  } else {
    payload.start = { date };
    payload.end = { date: addOneDay(date) };
  }
  return payload;
}

async function calListMonth(monthIso, force = false) {
  if (!isReady()) return [];
  if (!force && calCache.month === monthIso && !calCache.loading && calCache.items.length) {
    return calCache.items;
  }
  const [y, m] = monthIso.split('-').map(Number);
  const startIso = `${monthIso}-01T00:00:00+07:00`;
  const nextM = m === 12 ? `${y + 1}-01` : `${y}-${pad2(m + 1)}`;
  const endIso = `${nextM}-01T00:00:00+07:00`;

  calCache.month = monthIso;
  calCache.loading = true;
  calCache.error = '';

  try {
    const qs = new URLSearchParams({
      timeMin: startIso,
      timeMax: endIso,
      singleEvents: 'true',
      orderBy: 'startTime',
      maxResults: '250',
    });
    const data = await gwsFetch(`https://www.googleapis.com/calendar/v3/calendars/primary/events?${qs.toString()}`);
    calCache.items = Array.isArray(data.items) ? data.items.map(normalizeGcalEvent).filter((e) => e.date) : [];
    calCache.lastSync = new Date().toLocaleTimeString('id-ID', { timeZone: 'Asia/Jakarta', hour: '2-digit', minute: '2-digit' }) + ' WIB';
    calCache.error = '';
    return calCache.items;
  } catch (err) {
    calCache.error = (err && err.message) || 'Gagal memuat acara Google Calendar.';
    throw err;
  } finally {
    calCache.loading = false;
  }
}

async function calCreateEvent(input) {
  const payload = buildCalendarPayload(input);
  const created = await gwsFetch('https://www.googleapis.com/calendar/v3/calendars/primary/events', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return normalizeGcalEvent(created);
}

async function calUpdateEvent(eventId, input) {
  const payload = buildCalendarPayload(input);
  const updated = await gwsFetch(`https://www.googleapis.com/calendar/v3/calendars/primary/events/${encodeURIComponent(eventId)}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
  return normalizeGcalEvent(updated);
}

async function calDeleteEvent(eventId) {
  await gwsFetch(`https://www.googleapis.com/calendar/v3/calendars/primary/events/${encodeURIComponent(eventId)}`, {
    method: 'DELETE',
  });
  return true;
}

/* ---------- Google Sheets API v4 ---------- */
function parseSpreadsheetId(input) {
  const s = String(input || '').trim();
  if (!s) return '';
  const m = s.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
  if (m) return m[1];
  if (/^[a-zA-Z0-9-_]{15,}$/.test(s)) return s;
  return '';
}

function escapeSheetTitle(sheetTitle) {
  return `'${String(sheetTitle || '').replace(/'/g, "''")}'`;
}

async function sheetsGetMeta(spreadsheetId) {
  const id = parseSpreadsheetId(spreadsheetId);
  if (!id) throw new Error('URL atau ID Google Spreadsheet tidak valid.');
  const fields = 'spreadsheetId,spreadsheetUrl,properties.title,sheets(properties(sheetId,title,index))';
  const data = await gwsFetch(`https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(id)}?fields=${encodeURIComponent(fields)}`);
  return {
    spreadsheetId: data.spreadsheetId,
    spreadsheetUrl: data.spreadsheetUrl || `https://docs.google.com/spreadsheets/d/${data.spreadsheetId}/edit`,
    title: (data.properties && data.properties.title) || 'Google Spreadsheet',
    sheets: Array.isArray(data.sheets) ? data.sheets.map((s) => s.properties) : [],
  };
}

async function sheetsReadValues(spreadsheetId, sheetTitle) {
  const id = parseSpreadsheetId(spreadsheetId);
  if (!id) throw new Error('URL atau ID Google Spreadsheet tidak valid.');
  if (!sheetTitle) throw new Error('Nama sheet belum dipilih.');
  const range = encodeURIComponent(escapeSheetTitle(sheetTitle));
  const data = await gwsFetch(`https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(id)}/values/${range}?majorDimension=ROWS`);
  return Array.isArray(data.values) ? data.values : [];
}

function sanitizeTabTitle(title, used = new Set()) {
  let clean = String(title || 'Data').replace(/[\[\]\*\?\/\\:]/g, ' ').trim().slice(0, 80) || 'Data';
  let candidate = clean;
  let i = 2;
  while (used.has(candidate)) {
    candidate = `${clean.slice(0, 72)} (${i++})`;
  }
  used.add(candidate);
  return candidate;
}

async function sheetsCreateSpreadsheet(title, sheetList) {
  const used = new Set();
  const normalizedSheets = (Array.isArray(sheetList) && sheetList.length ? sheetList : [['Data', []]])
    .map(([tabName, aoa]) => [sanitizeTabTitle(tabName, used), Array.isArray(aoa) ? aoa : []]);

  const created = await gwsFetch('https://sheets.googleapis.com/v4/spreadsheets', {
    method: 'POST',
    body: JSON.stringify({
      properties: { title: String(title || 'Laporan Muda Group').trim() },
      sheets: normalizedSheets.map(([tabName]) => ({ properties: { title: tabName } })),
    }),
  });

  const dataPayload = normalizedSheets
    .filter(([, aoa]) => aoa.length > 0)
    .map(([tabName, aoa]) => ({
      range: `${escapeSheetTitle(tabName)}!A1`,
      majorDimension: 'ROWS',
      values: aoa,
    }));

  if (dataPayload.length) {
    await gwsFetch(`https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(created.spreadsheetId)}/values:batchUpdate`, {
      method: 'POST',
      body: JSON.stringify({
        valueInputOption: 'USER_ENTERED',
        data: dataPayload,
      }),
    });
  }

  return {
    spreadsheetId: created.spreadsheetId,
    spreadsheetUrl: created.spreadsheetUrl || `https://docs.google.com/spreadsheets/d/${created.spreadsheetId}/edit`,
    title: (created.properties && created.properties.title) || title,
    tabs: normalizedSheets.map(([t]) => t),
  };
}

async function sheetsWriteValues(spreadsheetId, sheetTitle, aoa) {
  const id = parseSpreadsheetId(spreadsheetId);
  if (!id) throw new Error('URL atau ID Google Spreadsheet tidak valid.');
  if (!sheetTitle) throw new Error('Nama tab sheet tujuan wajib dipilih.');
  const escaped = escapeSheetTitle(sheetTitle);

  await gwsFetch(`https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(id)}/values/${encodeURIComponent(escaped)}:clear`, {
    method: 'POST',
    body: JSON.stringify({}),
  });

  const targetRange = encodeURIComponent(`${escaped}!A1`);
  const updated = await gwsFetch(`https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(id)}/values/${targetRange}?valueInputOption=USER_ENTERED`, {
    method: 'PUT',
    body: JSON.stringify({
      range: `${escaped}!A1`,
      majorDimension: 'ROWS',
      values: Array.isArray(aoa) ? aoa : [],
    }),
  });

  return {
    spreadsheetId: id,
    spreadsheetUrl: `https://docs.google.com/spreadsheets/d/${id}/edit`,
    updatedRows: updated.updatedRows || (Array.isArray(aoa) ? aoa.length : 0),
    sheetTitle,
  };
}

/* ---------- Official Google Sign-In Button HTML ---------- */
function renderSignInButton(label = 'Sign in with Google', attrs = 'data-tp-act="gws-signin"') {
  const safeLabel = String(label || 'Sign in with Google').replace(/[<>&"]/g, '');
  return `
  <button type="button" class="gsi-material-button" ${attrs}>
    <div class="gsi-material-button-state"></div>
    <div class="gsi-material-button-content-wrapper">
      <div class="gsi-material-button-icon">
        <svg version="1.1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" style="display:block;">
          <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"></path>
          <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"></path>
          <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"></path>
          <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"></path>
          <path fill="none" d="M0 0h48v48H0z"></path>
        </svg>
      </div>
      <span class="gsi-material-button-contents">${safeLabel}</span>
      <span style="display:none;">${safeLabel}</span>
    </div>
  </button>`;
}

window.GWS = {
  SCOPES,
  calCache,
  ensureAuth,
  signIn,
  signOut,
  isReady,
  getUser,
  getAccessToken,
  onChange,
  calListMonth,
  calCreateEvent,
  calUpdateEvent,
  calDeleteEvent,
  parseSpreadsheetId,
  sheetsGetMeta,
  sheetsReadValues,
  sheetsCreateSpreadsheet,
  sheetsWriteValues,
  renderSignInButton,
};

// Warm Firebase Auth listener lazily
ensureAuth().catch(() => {
  /* handled when user triggers Sign in */
});
