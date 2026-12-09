/* =========================================================
   Google Workspace Integration Client (Supabase Google OAuth + Calendar & Sheets APIs)
   - Powered by Supabase Auth
   - Access token obtained from Supabase Google OAuth provider session (in-memory)
   - Supports Google Calendar API v3 & Google Sheets API v4
   ========================================================= */
(function () {
  'use strict';

  var SCOPES = [
    'https://www.googleapis.com/auth/calendar.events',
    'https://www.googleapis.com/auth/spreadsheets'
  ];

  var cachedAccessToken = null;
  var currentGoogleUser = null;
  var listeners = new Set();

  var calCache = {
    month: '',
    items: [],
    loading: false,
    error: '',
    lastSync: ''
  };

  function notifyListeners() {
    var detail = {
      ready: Boolean(currentGoogleUser && cachedAccessToken),
      user: currentGoogleUser
    };
    listeners.forEach(function (cb) {
      try { cb(detail); } catch (e) { /* ignore listener error */ }
    });
    window.dispatchEvent(new CustomEvent('gws-change', { detail: detail }));
  }

  function syncFromSupabaseSession() {
    if (!window.SBDB || typeof window.SBDB.getState !== 'function') return;
    var st = window.SBDB.getState();
    var token = typeof window.SBDB.getProviderToken === 'function' ? window.SBDB.getProviderToken() : null;
    if (token) {
      cachedAccessToken = token;
      currentGoogleUser = st.user ? {
        displayName: (st.user.user_metadata && st.user.user_metadata.full_name) || st.user.email,
        email: st.user.email
      } : null;
    } else if (!st.user) {
      cachedAccessToken = null;
      currentGoogleUser = null;
    }
    notifyListeners();
  }

  async function ensureAuth() {
    syncFromSupabaseSession();
    return { ready: isReady(), user: currentGoogleUser };
  }

  async function signIn() {
    if (!window.SBDB || !window.SBDB.hasClient()) {
      throw new Error('Integrasi Google Workspace via Supabase membutuhkan SUPABASE_ANON_KEY aktif dengan provider Google diaktifkan.');
    }
    await window.SBDB.signInWithGoogleWorkspace(SCOPES);
    syncFromSupabaseSession();
    return { user: currentGoogleUser, accessToken: cachedAccessToken };
  }

  async function signOut() {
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
    return function () { listeners.delete(cb); };
  }

  async function gwsFetch(url, options) {
    var opts = options || {};
    var token = cachedAccessToken;
    if (!token) {
      var err = new Error('Silakan Sign in with Google terlebih dahulu.');
      err.code = 'AUTH_REQUIRED';
      throw err;
    }
    var headers = Object.assign({
      Authorization: 'Bearer ' + token
    }, opts.body ? { 'Content-Type': 'application/json' } : {}, opts.headers || {});
    var res = await fetch(url, Object.assign({}, opts, { headers: headers }));
    if (res.status === 401) {
      cachedAccessToken = null;
      notifyListeners();
      var authErr = new Error('Sesi Google telah berakhir. Silakan Sign in with Google kembali.');
      authErr.code = 'AUTH_REQUIRED';
      throw authErr;
    }
    if (res.status === 204) return null;
    var data = await res.json().catch(function () { return {}; });
    if (!res.ok) {
      var msg = (data && data.error && data.error.message) || ('Permintaan Google Workspace gagal (' + res.status + ').');
      var reqErr = new Error(msg);
      reqErr.status = res.status;
      throw reqErr;
    }
    return data;
  }

  function pad2(n) { return String(n).padStart(2, '0'); }

  function addOneDay(isoDate) {
    var parts = isoDate.split('-').map(Number);
    var dt = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2] + 1));
    return dt.getUTCFullYear() + '-' + pad2(dt.getUTCMonth() + 1) + '-' + pad2(dt.getUTCDate());
  }

  function normalizeGcalEvent(ev) {
    var startRaw = (ev && ev.start) || {};
    var endRaw = (ev && ev.end) || {};
    var date = '';
    var time = '';
    var endTime = '';
    var allDay = false;

    if (startRaw.date) {
      allDay = true;
      date = startRaw.date;
    } else if (startRaw.dateTime) {
      var dt = new Date(startRaw.dateTime);
      date = dt.toLocaleDateString('en-CA', { timeZone: 'Asia/Jakarta' });
      time = dt.toLocaleTimeString('en-GB', { timeZone: 'Asia/Jakarta', hour: '2-digit', minute: '2-digit', hour12: false });
      if (endRaw.dateTime) {
        var edt = new Date(endRaw.dateTime);
        endTime = edt.toLocaleTimeString('en-GB', { timeZone: 'Asia/Jakarta', hour: '2-digit', minute: '2-digit', hour12: false });
      }
    }

    return {
      id: ev.id,
      summary: ev.summary || '(Tanpa judul)',
      description: ev.description || '',
      location: ev.location || '',
      htmlLink: ev.htmlLink || '',
      date: date,
      time: time,
      endTime: endTime,
      allDay: allDay,
      raw: ev
    };
  }

  function buildCalendarPayload(input) {
    var summary = String(input.title || 'Jadwal Muda Group').trim();
    var payload = { summary: summary };
    if (input.description) payload.description = String(input.description).trim();
    if (input.location) payload.location = String(input.location).trim();

    var cleanTime = /^\d{2}:\d{2}$/.test(String(input.time || '').trim()) ? String(input.time).trim() : '';
    if (cleanTime) {
      var endT = /^\d{2}:\d{2}$/.test(String(input.endTime || '').trim()) ? String(input.endTime).trim() : '';
      var endD = input.date;
      if (!endT) {
        var hm = cleanTime.split(':').map(Number);
        var totalMin = hm[0] * 60 + hm[1] + 60;
        if (totalMin >= 24 * 60) {
          endD = addOneDay(input.date);
          endT = pad2(Math.floor((totalMin - 1440) / 60)) + ':' + pad2(totalMin % 60);
        } else {
          endT = pad2(Math.floor(totalMin / 60)) + ':' + pad2(totalMin % 60);
        }
      } else if (endT <= cleanTime) {
        endD = addOneDay(input.date);
      }
      payload.start = { dateTime: input.date + 'T' + cleanTime + ':00+07:00', timeZone: 'Asia/Jakarta' };
      payload.end = { dateTime: endD + 'T' + endT + ':00+07:00', timeZone: 'Asia/Jakarta' };
    } else {
      payload.start = { date: input.date };
      payload.end = { date: addOneDay(input.date) };
    }
    return payload;
  }

  async function calListMonth(monthIso, force) {
    if (!isReady()) return [];
    if (!force && calCache.month === monthIso && !calCache.loading && calCache.items.length) {
      return calCache.items;
    }
    var parts = monthIso.split('-').map(Number);
    var y = parts[0], m = parts[1];
    var startIso = monthIso + '-01T00:00:00+07:00';
    var nextM = m === 12 ? (y + 1) + '-01' : y + '-' + pad2(m + 1);
    var endIso = nextM + '-01T00:00:00+07:00';

    calCache.month = monthIso;
    calCache.loading = true;
    calCache.error = '';

    try {
      var qs = new URLSearchParams({
        timeMin: startIso,
        timeMax: endIso,
        singleEvents: 'true',
        orderBy: 'startTime',
        maxResults: '250'
      });
      var data = await gwsFetch('https://www.googleapis.com/calendar/v3/calendars/primary/events?' + qs.toString());
      calCache.items = Array.isArray(data.items) ? data.items.map(normalizeGcalEvent).filter(function (e) { return e.date; }) : [];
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
    var payload = buildCalendarPayload(input);
    var created = await gwsFetch('https://www.googleapis.com/calendar/v3/calendars/primary/events', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
    return normalizeGcalEvent(created);
  }

  async function calUpdateEvent(eventId, input) {
    var payload = buildCalendarPayload(input);
    var updated = await gwsFetch('https://www.googleapis.com/calendar/v3/calendars/primary/events/' + encodeURIComponent(eventId), {
      method: 'PATCH',
      body: JSON.stringify(payload)
    });
    return normalizeGcalEvent(updated);
  }

  async function calDeleteEvent(eventId) {
    await gwsFetch('https://www.googleapis.com/calendar/v3/calendars/primary/events/' + encodeURIComponent(eventId), {
      method: 'DELETE'
    });
    return true;
  }

  function parseSpreadsheetId(input) {
    var s = String(input || '').trim();
    if (!s) return '';
    var m = s.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
    if (m) return m[1];
    if (/^[a-zA-Z0-9-_]{15,}$/.test(s)) return s;
    return '';
  }

  function escapeSheetTitle(sheetTitle) {
    return "'" + String(sheetTitle || '').replace(/'/g, "''") + "'";
  }

  async function sheetsGetMeta(spreadsheetId) {
    var id = parseSpreadsheetId(spreadsheetId);
    if (!id) throw new Error('URL atau ID Google Spreadsheet tidak valid.');
    var fields = 'spreadsheetId,spreadsheetUrl,properties.title,sheets(properties(sheetId,title,index))';
    var data = await gwsFetch('https://sheets.googleapis.com/v4/spreadsheets/' + encodeURIComponent(id) + '?fields=' + encodeURIComponent(fields));
    return {
      spreadsheetId: data.spreadsheetId,
      spreadsheetUrl: data.spreadsheetUrl || ('https://docs.google.com/spreadsheets/d/' + data.spreadsheetId + '/edit'),
      title: (data.properties && data.properties.title) || 'Google Spreadsheet',
      sheets: Array.isArray(data.sheets) ? data.sheets.map(function (s) { return s.properties; }) : []
    };
  }

  async function sheetsReadValues(spreadsheetId, sheetTitle) {
    var id = parseSpreadsheetId(spreadsheetId);
    if (!id) throw new Error('URL atau ID Google Spreadsheet tidak valid.');
    if (!sheetTitle) throw new Error('Nama sheet belum dipilih.');
    var range = encodeURIComponent(escapeSheetTitle(sheetTitle));
    var data = await gwsFetch('https://sheets.googleapis.com/v4/spreadsheets/' + encodeURIComponent(id) + '/values/' + range + '?majorDimension=ROWS');
    return Array.isArray(data.values) ? data.values : [];
  }

  function sanitizeTabTitle(title, used) {
    var clean = String(title || 'Data').replace(/[\[\]\*\?\/\\:]/g, ' ').trim().slice(0, 80) || 'Data';
    var candidate = clean;
    var i = 2;
    while (used.has(candidate)) {
      candidate = clean.slice(0, 72) + ' (' + (i++) + ')';
    }
    used.add(candidate);
    return candidate;
  }

  async function sheetsCreateSpreadsheet(title, sheetList) {
    var used = new Set();
    var normalizedSheets = (Array.isArray(sheetList) && sheetList.length ? sheetList : [['Data', []]])
      .map(function (entry) { return [sanitizeTabTitle(entry[0], used), Array.isArray(entry[1]) ? entry[1] : []]; });

    var created = await gwsFetch('https://sheets.googleapis.com/v4/spreadsheets', {
      method: 'POST',
      body: JSON.stringify({
        properties: { title: String(title || 'Laporan Muda Group').trim() },
        sheets: normalizedSheets.map(function (entry) { return { properties: { title: entry[0] } }; })
      })
    });

    var dataPayload = normalizedSheets
      .filter(function (entry) { return entry[1].length > 0; })
      .map(function (entry) {
        return {
          range: escapeSheetTitle(entry[0]) + '!A1',
          majorDimension: 'ROWS',
          values: entry[1]
        };
      });

    if (dataPayload.length) {
      await gwsFetch('https://sheets.googleapis.com/v4/spreadsheets/' + encodeURIComponent(created.spreadsheetId) + '/values:batchUpdate', {
        method: 'POST',
        body: JSON.stringify({ valueInputOption: 'USER_ENTERED', data: dataPayload })
      });
    }

    return {
      spreadsheetId: created.spreadsheetId,
      spreadsheetUrl: created.spreadsheetUrl || ('https://docs.google.com/spreadsheets/d/' + created.spreadsheetId + '/edit'),
      title: (created.properties && created.properties.title) || title,
      tabs: normalizedSheets.map(function (entry) { return entry[0]; })
    };
  }

  async function sheetsWriteValues(spreadsheetId, sheetTitle, aoa) {
    var id = parseSpreadsheetId(spreadsheetId);
    if (!id) throw new Error('URL atau ID Google Spreadsheet tidak valid.');
    if (!sheetTitle) throw new Error('Nama tab sheet tujuan wajib dipilih.');
    var escaped = escapeSheetTitle(sheetTitle);

    await gwsFetch('https://sheets.googleapis.com/v4/spreadsheets/' + encodeURIComponent(id) + '/values/' + encodeURIComponent(escaped) + ':clear', {
      method: 'POST',
      body: JSON.stringify({})
    });

    var targetRange = encodeURIComponent(escaped + '!A1');
    var updated = await gwsFetch('https://sheets.googleapis.com/v4/spreadsheets/' + encodeURIComponent(id) + '/values/' + targetRange + '?valueInputOption=USER_ENTERED', {
      method: 'PUT',
      body: JSON.stringify({
        range: escaped + '!A1',
        majorDimension: 'ROWS',
        values: Array.isArray(aoa) ? aoa : []
      })
    });

    return {
      spreadsheetId: id,
      spreadsheetUrl: 'https://docs.google.com/spreadsheets/d/' + id + '/edit',
      updatedRows: updated.updatedRows || (Array.isArray(aoa) ? aoa.length : 0),
      sheetTitle: sheetTitle
    };
  }

  function renderSignInButton(label, attrs) {
    var safeLabel = String(label || 'Sign in with Google').replace(/[<>&"]/g, '');
    var attrStr = attrs || 'data-tp-act="gws-signin"';
    return '\n  <button type="button" class="gsi-material-button" ' + attrStr + '>' +
      '\n    <div class="gsi-material-button-state"></div>' +
      '\n    <div class="gsi-material-button-content-wrapper">' +
      '\n      <div class="gsi-material-button-icon">' +
      '\n        <svg version="1.1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" style="display:block;">' +
      '\n          <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"></path>' +
      '\n          <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"></path>' +
      '\n          <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"></path>' +
      '\n          <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"></path>' +
      '\n          <path fill="none" d="M0 0h48v48H0z"></path>' +
      '\n        </svg>' +
      '\n      </div>' +
      '\n      <span class="gsi-material-button-contents">' + safeLabel + '</span>' +
      '\n      <span style="display:none;">' + safeLabel + '</span>' +
      '\n    </div>' +
      '\n  </button>';
  }

  window.addEventListener('sbdb-change', syncFromSupabaseSession);

  window.GWS = {
    SCOPES: SCOPES,
    calCache: calCache,
    ensureAuth: ensureAuth,
    signIn: signIn,
    signOut: signOut,
    isReady: isReady,
    getUser: getUser,
    getAccessToken: getAccessToken,
    onChange: onChange,
    calListMonth: calListMonth,
    calCreateEvent: calCreateEvent,
    calUpdateEvent: calUpdateEvent,
    calDeleteEvent: calDeleteEvent,
    parseSpreadsheetId: parseSpreadsheetId,
    sheetsGetMeta: sheetsGetMeta,
    sheetsReadValues: sheetsReadValues,
    sheetsCreateSpreadsheet: sheetsCreateSpreadsheet,
    sheetsWriteValues: sheetsWriteValues,
    renderSignInButton: renderSignInButton
  };
})();
