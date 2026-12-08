/* =========================================================
   Firestore Client Integration (Zero-Build CDN ESM Pattern)
   - Explicitly binds cfg.firestoreDatabaseId
   - Runs startup testConnection() via getDocFromServer
   - Implements OperationType, FirestoreErrorInfo, handleFirestoreError
   - Auth-gated, quota-efficient sync for Muda Group Portal & Website
   ========================================================= */
import { initializeApp, getApps, getApp } from 'https://www.gstatic.com/firebasejs/11.6.0/firebase-app.js';
import {
  getAuth,
  onAuthStateChanged,
} from 'https://www.gstatic.com/firebasejs/11.6.0/firebase-auth.js';
import {
  getFirestore,
  doc,
  collection,
  getDoc,
  getDocFromServer,
  getDocs,
  setDoc,
  query,
  where,
  limit,
  writeBatch,
  serverTimestamp,
} from 'https://www.gstatic.com/firebasejs/11.6.0/firebase-firestore.js';

const OperationType = Object.freeze({
  CREATE: 'create',
  UPDATE: 'update',
  DELETE: 'delete',
  LIST: 'list',
  GET: 'get',
  WRITE: 'write',
});

const ADMIN_EMAIL = 'narukiazaruka8b@gmail.com';

let initPromise = null;
let appRef = null;
let dbRef = null;
let authRef = null;
let cfgRef = null;

const state = {
  initialized: false,
  connectionTested: false,
  connectionOk: false,
  authReady: false,
  user: null,
  profile: null,
  isAdmin: false,
  syncing: false,
  hydrating: false,
  lastSyncAt: '',
  lastError: '',
  syncedCounts: null,
};

// Track previously written document hashes per session to skip no-op writes
const lastWriteHashes = new Map();
let syncTimer = 0;

function dispatchState() {
  window.dispatchEvent(new CustomEvent('fbdb-change', { detail: getPublicState() }));
}

function getPublicState() {
  return {
    initialized: state.initialized,
    connectionTested: state.connectionTested,
    connectionOk: state.connectionOk,
    authReady: state.authReady,
    uid: state.user ? state.user.uid : '',
    email: state.user ? state.user.email || '' : '',
    emailVerified: Boolean(state.user && state.user.emailVerified),
    isAdmin: state.isAdmin,
    roleId: (state.profile && state.profile.roleId) || (state.isAdmin ? 'direktur' : ''),
    syncing: state.syncing,
    lastSyncAt: state.lastSyncAt,
    lastError: state.lastError,
    projectId: cfgRef ? cfgRef.projectId : '',
    firestoreDatabaseId: cfgRef ? cfgRef.firestoreDatabaseId : '',
    syncedCounts: state.syncedCounts,
  };
}

function handleFirestoreError(error, operationType, path) {
  const user = authRef && authRef.currentUser ? authRef.currentUser : null;
  const errInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: user ? user.uid : null,
      email: user ? user.email : null,
      emailVerified: user ? user.emailVerified : null,
      isAnonymous: user ? user.isAnonymous : null,
      tenantId: user ? user.tenantId : null,
      providerInfo:
        user && Array.isArray(user.providerData)
          ? user.providerData.map((provider) => ({
              providerId: provider.providerId,
              email: provider.email,
            }))
          : [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection() {
  await ensureDb();
  state.connectionTested = true;
  try {
    await getDocFromServer(doc(dbRef, 'test', 'connection'));
    state.connectionOk = true;
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      state.connectionOk = false;
      state.lastError = 'Firestore offline — periksa konfigurasi Firebase.';
      console.error('Please check your Firebase configuration.');
    } else {
      // Server responded (e.g. permission-denied on closed test path) -> connection is live
      state.connectionOk = true;
    }
  }
  dispatchState();
  return state.connectionOk;
}

async function ensureDb() {
  if (dbRef && authRef && cfgRef) {
    return { app: appRef, db: dbRef, auth: authRef, cfg: cfgRef };
  }
  if (!initPromise) {
    initPromise = fetch('/firebase-applet-config.json', { cache: 'no-store' })
      .then((res) => {
        if (!res.ok) throw new Error('Gagal memuat firebase-applet-config.json');
        return res.json();
      })
      .then((cfg) => {
        cfgRef = cfg;
        appRef = getApps().length ? getApp() : initializeApp(cfg);
        authRef = getAuth(appRef);
        // CRITICAL: Explicitly pass cfg.firestoreDatabaseId
        dbRef = getFirestore(appRef, cfg.firestoreDatabaseId);
        state.initialized = true;

        onAuthStateChanged(authRef, async (user) => {
          state.authReady = true;
          state.user = user || null;
          state.profile = null;
          state.isAdmin = Boolean(
            user &&
              user.emailVerified &&
              String(user.email || '').toLowerCase() === ADMIN_EMAIL
          );
          if (user && user.emailVerified) {
            try {
              await ensureUserProfile(user);
            } catch {
              /* handled in ensureUserProfile */
            }
          }
          dispatchState();
        });

        return { app: appRef, db: dbRef, auth: authRef, cfg: cfgRef };
      });
  }
  return initPromise;
}

async function ensureUserProfile(user) {
  if (!user || !user.uid || !user.emailVerified) return null;
  const { db } = await ensureDb();
  const uid = user.uid;
  const userPath = `users/${uid}`;
  let existingProfile = null;

  try {
    const snap = await getDoc(doc(db, 'users', uid));
    if (snap.exists()) existingProfile = snap.data();
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, userPath);
  }

  const isBootstrappedAdmin = String(user.email || '').toLowerCase() === ADMIN_EMAIL;

  if (isBootstrappedAdmin) {
    state.isAdmin = true;
    const adminPath = `admins/${uid}`;
    try {
      const adminSnap = await getDoc(doc(db, 'admins', uid));
      if (!adminSnap.exists()) {
        await setDoc(doc(db, 'admins', uid), {
          uid,
          email: String(user.email || ADMIN_EMAIL),
          role: 'admin',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, adminPath);
    }
  } else {
    try {
      const adminSnap = await getDoc(doc(db, 'admins', uid));
      if (adminSnap.exists()) state.isAdmin = true;
    } catch {
      /* ignore non-admin check */
    }
  }

  if (!existingProfile) {
    const defaultRole = state.isAdmin ? 'direktur' : 'klien';
    const profilePayload = {
      uid,
      displayName: String(user.displayName || user.email || 'Pengguna').slice(0, 120),
      roleId: defaultRole,
      brand: '',
      status: 'Aktif',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    try {
      await setDoc(doc(db, 'users', uid), profilePayload);
      existingProfile = { ...profilePayload };
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, userPath);
    }
  }

  const privatePath = `users/${uid}/private/info`;
  if (user.email) {
    try {
      const privSnap = await getDoc(doc(db, 'users', uid, 'private', 'info'));
      if (!privSnap.exists()) {
        await setDoc(doc(db, 'users', uid, 'private', 'info'), {
          ownerId: uid,
          email: String(user.email).slice(0, 160),
          phone: '',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, privatePath);
    }
  }

  state.profile = existingProfile;
  return existingProfile;
}

function stableHash(obj) {
  try {
    return JSON.stringify(obj);
  } catch {
    return String(Date.now());
  }
}

async function commitBatchedUpserts(ops) {
  if (!ops.length) return 0;
  const { db } = await ensureDb();
  let written = 0;
  const CHUNK = 350;

  for (let i = 0; i < ops.length; i += CHUNK) {
    const slice = ops.slice(i, i + CHUNK);
    const batch = writeBatch(db);
    let batchOps = 0;
    for (const op of slice) {
      const key = `${op.path}/${op.id}`;
      const hash = stableHash(op.data);
      if (lastWriteHashes.get(key) === hash) continue;
      const ref = doc(db, op.path, op.id);
      batch.set(
        ref,
        {
          ...op.data,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        },
        { merge: false }
      );
      lastWriteHashes.set(key, hash);
      batchOps++;
    }
    if (batchOps > 0) {
      try {
        await batch.commit();
        written += batchOps;
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, slice[0].path);
      }
    }
  }
  return written;
}

async function safeUpsertSingle(colPath, docId, payload, existingCheck = true) {
  const { db } = await ensureDb();
  const key = `${colPath}/${docId}`;
  const hash = stableHash(payload);
  if (lastWriteHashes.get(key) === hash) return false;

  const ref = doc(db, colPath, docId);
  let existsDoc = false;
  let createdAtVal = null;
  let existingOwnerId = null;

  if (existingCheck) {
    try {
      const snap = await getDoc(ref);
      if (snap.exists()) {
        existsDoc = true;
        const d = snap.data();
        createdAtVal = d.createdAt || null;
        existingOwnerId = d.ownerId || null;
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.GET, `${colPath}/${docId}`);
    }
  }

  try {
    if (existsDoc) {
      await setDoc(ref, {
        ...payload,
        ownerId: existingOwnerId || payload.ownerId,
        createdAt: createdAtVal || serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        ...payload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    lastWriteHashes.set(key, hash);
    return true;
  } catch (err) {
    handleFirestoreError(err, existsDoc ? OperationType.UPDATE : OperationType.CREATE, `${colPath}/${docId}`);
  }
  return false;
}

function getRoleFlags() {
  const roleId = (state.profile && state.profile.roleId) || '';
  const active = Boolean(state.profile && state.profile.status === 'Aktif');
  const isAdmin = Boolean(state.isAdmin);
  const isMgmt = isAdmin || (active && ['direktur', 'manajer'].includes(roleId));
  const isStaff =
    isAdmin ||
    (active &&
      ['direktur', 'manajer', 'pic_konten', 'pic_live', 'talent_video', 'pic_desain', 'pic_kol', 'pic_mc', 'admin_handling'].includes(roleId));
  return { isAdmin, isMgmt, isStaff, roleId };
}

function buildSyncOpsFromGlobals(uid, mode = 'all') {
  const S = window.FB_SCHEMA;
  if (!S) return [];
  const { isMgmt, isStaff } = getRoleFlags();
  const ops = [];
  const brandBySession = new Map();

  if (window.TP) {
    (window.TP.liveSessions || []).forEach((s) => {
      if (s && s.id && s.brand) brandBySession.set(s.id, s.brand);
    });
  }

  if ((mode === 'all' || mode === 'tp') && window.TP && isStaff) {
    const tp = window.TP;
    (tp.liveSessions || []).slice(0, 120).forEach((item) => {
      const d = S.buildLiveSessionDoc(item, uid);
      ops.push({ path: 'portal_live_sessions', id: d.id, data: d });
    });
    (tp.postMetrics || []).slice(0, 150).forEach((item) => {
      const d = S.buildPostMetricDoc(item, uid);
      ops.push({ path: 'portal_post_metrics', id: d.id, data: d });
    });
    (tp.kolCampaigns || []).slice(0, 100).forEach((item) => {
      const d = S.buildKolCampaignDoc(item, uid);
      ops.push({ path: 'portal_kol_campaigns', id: d.id, data: d });
    });
    (tp.scheduledPosts || []).slice(0, 100).forEach((item) => {
      const d = S.buildScheduledPostDoc(item, uid);
      ops.push({ path: 'portal_scheduled_posts', id: d.id, data: d });
    });
    (tp.brandFollowers || []).slice(0, 80).forEach((item) => {
      const d = S.buildBrandFollowerDoc(item, uid);
      ops.push({ path: 'portal_brand_followers', id: d.id, data: d });
    });
    (tp.designAssets || []).slice(0, 60).forEach((item) => {
      const d = S.buildDesignAssetDoc(item, uid);
      ops.push({ path: 'portal_design_assets', id: d.id, data: d });
    });
    (tp.incidentTickets || []).slice(0, 50).forEach((item) => {
      const brand = brandBySession.get(item.sessionId) || 'Neabeauty';
      const d = S.buildIncidentTicketDoc({ ...item, brand }, uid, brand);
      ops.push({ path: 'portal_incident_tickets', id: d.id, data: d });
    });
    if (isMgmt) {
      (tp.claimRules || []).slice(0, 50).forEach((item) => {
        const d = S.buildClaimRuleDoc(item, uid);
        ops.push({ path: 'portal_claim_rules', id: d.id, data: d });
      });
    }
    (tp.commentThreads || []).slice(0, 100).forEach((item) => {
      const brand = brandBySession.get(item.targetId) || 'Neabeauty';
      const d = S.buildCommentThreadDoc({ ...item, brand }, uid, brand);
      ops.push({ path: 'portal_comments', id: d.id, data: d });
    });
    (tp.uploads || []).slice(0, 120).forEach((item) => {
      const d = S.buildPortalUploadDoc(item, uid);
      ops.push({ path: 'portal_uploads', id: d.id, data: d });
    });
  } else if ((mode === 'all' || mode === 'tp') && window.TP && !isStaff && state.profile && state.profile.roleId === 'klien') {
    const brand = state.profile.brand || '';
    (window.TP.commentThreads || [])
      .filter((item) => (brandBySession.get(item.targetId) || '') === brand)
      .slice(0, 40)
      .forEach((item) => {
        const d = S.buildCommentThreadDoc({ ...item, brand }, uid, brand);
        ops.push({ path: 'portal_comments', id: d.id, data: d });
      });
  }

  if ((mode === 'all' || mode === 'ext') && window.EXT && isMgmt) {
    const ext = window.EXT;
    (ext.employees || []).slice(0, 80).forEach((item) => {
      const d = S.buildEmployeeDoc(item, uid);
      ops.push({ path: 'employees', id: d.id, data: d });
    });
    (ext.clientSalaries || []).slice(0, 200).forEach((item) => {
      const d = S.buildClientSalaryDoc(item, uid);
      ops.push({ path: 'client_salaries', id: d.id, data: d });
    });
    (ext.payments || []).slice(0, 100).forEach((item) => {
      const d = S.buildPaymentDoc(item, uid);
      ops.push({ path: 'payments', id: d.id, data: d });
    });
    (ext.keu || []).slice(0, 100).forEach((item, idx) => {
      const d = S.buildFinanceEntryDoc(item, uid, idx);
      ops.push({ path: 'finance_entries', id: d.id, data: d });
    });
  }

  return ops;
}

async function syncPlannerAndConfigToCloud(uid) {
  const S = window.FB_SCHEMA;
  const { isMgmt } = getRoleFlags();
  if (!S || !window.TP || !isMgmt) return 0;
  let written = 0;

  const cfgDoc = S.buildPlannerConfigDoc(window.TP.plannerConfig || {}, uid);
  if (await safeUpsertSingle('portal_config', 'planner', cfgDoc)) written++;

  const links = (window.TP.plannerConfig && window.TP.plannerConfig.links) || [];
  for (const l of links.slice(0, 50)) {
    const linkDoc = S.buildPlannerLinkDoc(l, uid);
    if (linkDoc && (await safeUpsertSingle('portal_config/planner/links', linkDoc.id, linkDoc))) {
      written++;
    }
  }

  if (window.TP.accountRisk) {
    const r = window.TP.accountRisk;
    const riskDoc = {
      id: 'account_risk',
      ownerId: S.sanitizeId(uid, 'usr'),
      kind: 'account_risk',
      level: ['green', 'yellow', 'red', ''].includes(r.level) ? r.level : 'green',
      score: S.clampNum(r.score, 0, 100, 94),
      platform: S.clampStr(r.platform || '', 40),
      reason: S.clampStr(r.reason || '', 500),
      updatedBy: S.clampStr(r.updatedAt || '', 120),
    };
    if (await safeUpsertSingle('portal_config', 'account_risk', riskDoc)) written++;
  }
  return written;
}

async function pushWorkspaceToCloud(mode = 'all') {
  const { auth } = await ensureDb();
  const user = auth.currentUser;
  if (!user || !user.emailVerified) {
    throw new Error('Silakan Sign in with Google dengan akun terverifikasi terlebih dahulu.');
  }
  state.syncing = true;
  state.lastError = '';
  dispatchState();

  try {
    await ensureUserProfile(user);
    const ops = buildSyncOpsFromGlobals(user.uid, mode);
    let totalWritten = 0;

    // Prioritize individual-safe upserts for existing collections to preserve ownerId & createdAt immutability
    for (const op of ops) {
      if (await safeUpsertSingle(op.path, op.id, op.data)) totalWritten++;
    }
    if (mode === 'all' || mode === 'tp') {
      totalWritten += await syncPlannerAndConfigToCloud(user.uid);
    }

    // Also sync private employee phone numbers if management/admin
    if ((mode === 'all' || mode === 'ext') && window.EXT && (state.isAdmin || (state.profile && ['direktur', 'manajer'].includes(state.profile.roleId)))) {
      for (const emp of (window.EXT.employees || []).slice(0, 80)) {
        if (emp && emp.id && emp.phone) {
          const empId = window.FB_SCHEMA.sanitizeId(emp.id, 'emp');
          const pii = window.FB_SCHEMA.buildEmployeePrivateDoc(emp, user.uid);
          if (await safeUpsertSingle(`employees/${empId}/private`, 'contact', pii)) totalWritten++;
        }
      }
    }

    state.lastSyncAt = new Date().toLocaleTimeString('id-ID', { timeZone: 'Asia/Jakarta', hour: '2-digit', minute: '2-digit' }) + ' WIB';
    state.syncedCounts = { pushed: totalWritten };
    return totalWritten;
  } catch (err) {
    state.lastError = (err && err.message) || 'Gagal menyinkronkan ke Firestore.';
    throw err;
  } finally {
    state.syncing = false;
    dispatchState();
  }
}

async function fetchBoundedCollection(colPath, maxRows = 150) {
  const { db, auth } = await ensureDb();
  const user = auth.currentUser;
  if (!user || !user.emailVerified) return [];

  const isPrivileged =
    state.isAdmin ||
    (state.profile &&
      state.profile.status === 'Aktif' &&
      ['direktur', 'manajer', 'pic_konten', 'pic_live', 'talent_video', 'pic_desain', 'pic_kol', 'pic_mc', 'admin_handling'].includes(state.profile.roleId));

  let q;
  if (isPrivileged) {
    q = query(collection(db, colPath), limit(maxRows));
  } else if (state.profile && state.profile.roleId === 'klien' && state.profile.brand) {
    q = query(collection(db, colPath), where('brand', '==', state.profile.brand), limit(maxRows));
  } else {
    q = query(collection(db, colPath), where('ownerId', '==', user.uid), limit(maxRows));
  }

  try {
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ ...d.data(), id: d.id }));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, colPath);
    return [];
  }
}

async function syncFromCloud() {
  const { db, auth } = await ensureDb();
  const user = auth.currentUser;
  if (!user || !user.emailVerified) {
    throw new Error('Silakan Sign in with Google terlebih dahulu.');
  }

  state.syncing = true;
  state.hydrating = true;
  state.lastError = '';
  dispatchState();

  try {
    await ensureUserProfile(user);
    const S = window.FB_SCHEMA;
    const { isStaff } = getRoleFlags();
    const isMgmtOrAdmin = state.isAdmin || (state.profile && ['direktur', 'manajer'].includes(state.profile.roleId));

    const [
      liveSessions,
      postMetrics,
      kolCampaigns,
      scheduledPosts,
      brandFollowers,
      designAssets,
      portalUploads,
    ] = await Promise.all([
      fetchBoundedCollection('portal_live_sessions', 120),
      fetchBoundedCollection('portal_post_metrics', 150),
      fetchBoundedCollection('portal_kol_campaigns', 100),
      fetchBoundedCollection('portal_scheduled_posts', 100),
      fetchBoundedCollection('portal_brand_followers', 80),
      fetchBoundedCollection('portal_design_assets', 60),
      isStaff ? fetchBoundedCollection('portal_uploads', 120) : Promise.resolve([]),
    ]);

    if (window.TP && S) {
      if (liveSessions.length) window.TP.liveSessions = S.mergeById(window.TP.liveSessions, liveSessions);
      if (postMetrics.length) window.TP.postMetrics = S.mergeById(window.TP.postMetrics, postMetrics);
      if (kolCampaigns.length) window.TP.kolCampaigns = S.mergeById(window.TP.kolCampaigns, kolCampaigns);
      if (scheduledPosts.length) {
        const mappedSched = scheduledPosts.map((item) => {
          const out = { ...item };
          if ((item.materialName || item.mediaUrl) && !out.material) {
            out.material = {
              name: item.materialName || 'media',
              type: item.materialType || 'berkas',
              size: item.materialSize || 0,
              url: item.mediaUrl || '',
            };
          }
          if (item.accStatus && !out.acc) {
            out.acc = { status: item.accStatus, note: item.accNote || '' };
          }
          return out;
        });
        window.TP.scheduledPosts = S.mergeById(window.TP.scheduledPosts, mappedSched);
      }
      if (brandFollowers.length) window.TP.brandFollowers = S.mergeById(window.TP.brandFollowers, brandFollowers);
      if (designAssets.length) window.TP.designAssets = S.mergeById(window.TP.designAssets, designAssets);
      if (isStaff && portalUploads.length) window.TP.uploads = S.mergeById(window.TP.uploads || [], portalUploads);

      try {
        const plannerSnap = await getDoc(doc(db, 'portal_config', 'planner'));
        if (plannerSnap.exists()) {
          const pc = plannerSnap.data();
          const linksSnap = await getDocs(query(collection(db, 'portal_config', 'planner', 'links'), limit(50)));
          const links = linksSnap.docs.map((d) => ({ ...d.data(), id: d.id }));
          window.TP.plannerConfig = {
            ...window.TP.plannerConfig,
            enabled: Boolean(pc.enabled),
            startDate: pc.startDate || '',
            maxDate: pc.maxDate || '',
            autoLock: pc.autoLock !== false,
            note: pc.note || '',
            updatedBy: pc.updatedBy || '',
            links: links.length ? links : (window.TP.plannerConfig && window.TP.plannerConfig.links) || [],
          };
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.GET, 'portal_config/planner');
      }

      if (typeof window.tpSave === 'function') window.tpSave();
    }

    let empCount = 0;
    let salCount = 0;
    if (isMgmtOrAdmin && window.EXT && S) {
      const [employees, clientSalaries, payments] = await Promise.all([
        fetchBoundedCollection('employees', 80),
        fetchBoundedCollection('client_salaries', 200),
        fetchBoundedCollection('payments', 100),
      ]);
      if (employees.length) {
        window.EXT.employees = S.mergeById(window.EXT.employees, employees);
        empCount = employees.length;
      }
      if (clientSalaries.length) {
        window.EXT.clientSalaries = S.mergeById(window.EXT.clientSalaries, clientSalaries);
        salCount = clientSalaries.length;
      }
      if (payments.length) {
        window.EXT.payments = S.mergeById(window.EXT.payments, payments);
      }
      if (typeof window.extSave === 'function') window.extSave();
    }

    state.lastSyncAt = new Date().toLocaleTimeString('id-ID', { timeZone: 'Asia/Jakarta', hour: '2-digit', minute: '2-digit' }) + ' WIB';
    state.syncedCounts = {
      liveSessions: liveSessions.length,
      postMetrics: postMetrics.length,
      kolCampaigns: kolCampaigns.length,
      scheduledPosts: scheduledPosts.length,
      employees: empCount,
      clientSalaries: salCount,
    };

    if (typeof window.tpRefresh === 'function') window.tpRefresh();
    return state.syncedCounts;
  } catch (err) {
    state.lastError = (err && err.message) || 'Gagal memuat data dari Firestore.';
    throw err;
  } finally {
    state.hydrating = false;
    state.syncing = false;
    dispatchState();
  }
}

function queueSync(mode = 'all') {
  if (state.hydrating) return;
  if (!state.authReady || !state.user || !state.user.emailVerified) return;
  clearTimeout(syncTimer);
  syncTimer = setTimeout(() => {
    pushWorkspaceToCloud(mode).catch(() => {
      /* error recorded via handleFirestoreError & state.lastError */
    });
  }, 1500);
}

async function saveContactInquiry(payload) {
  await ensureDb();
  const user = authRef && authRef.currentUser;
  if (!user || !user.emailVerified || !window.FB_SCHEMA) return false;
  const docData = window.FB_SCHEMA.buildContactInquiryDoc(payload, user.uid);
  const path = `contact_inquiries/${docData.id}`;
  try {
    const { db } = await ensureDb();
    await setDoc(doc(db, 'contact_inquiries', docData.id), {
      ...docData,
      createdAt: serverTimestamp(),
    });
    return true;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
    return false;
  }
}

window.FBDB = {
  OperationType,
  ensureDb,
  testConnection,
  handleFirestoreError,
  getState: getPublicState,
  syncFromCloud,
  pushWorkspaceToCloud,
  queueSync,
  saveContactInquiry,
};

// Startup Firestore connection validation
if (typeof window !== 'undefined') {
  testConnection().catch(() => {
    /* offline diagnostic logged in testConnection */
  });
}
