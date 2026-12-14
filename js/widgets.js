/* Interaksi, grafik, router, form, dan inisialisasi */

const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches
const smooth = reduceMotion ? 'auto' : 'smooth'
let current = ''

/* ---------- Grafik SVG ---------- */
function drawChart(el, data, series, type, opts = {}) {
  if (!el || !data.length) return
  const W = Math.max(280, opts.W ?? el.clientWidth)
  const H = opts.H ?? el.clientHeight
  const fmt = opts.fmt || ((t) => compact(Math.round(t)))
  const max = (Math.max(...data.flatMap((d) => series.map((s) => d[s.key]))) || 1) * 1.08
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((f) => max * f)
  const labels = ticks.map(fmt)
  const m = { t: 10, r: 10, b: 24, l: Math.max(44, Math.max(...labels.map((l) => l.length)) * 6.4 + 12) } // margin kiri mengikuti lebar label
  const iw = W - m.l - m.r
  const ih = H - m.t - m.b
  const x = (i) => m.l + (type === 'bar' ? (i + 0.5) * (iw / data.length) : (data.length > 1 ? i / (data.length - 1) : 0.5) * iw)
  const y = (v) => m.t + ih - (v / max) * ih
  const step = Math.ceil(data.length / 8)
  let g = ticks.map((t, ti) => `<line x1="${m.l}" x2="${W - m.r}" y1="${y(t)}" y2="${y(t)}" stroke="#E2E8F0" /><text x="${m.l - 6}" y="${y(t) + 4}" text-anchor="end" font-size="11" fill="#475569">${labels[ti]}</text>`).join('')
  g += data.map((d, i) => (i % step === 0 ? `<text x="${x(i)}" y="${H - 6}" text-anchor="${type !== 'bar' && data.length > 1 ? (i === data.length - 1 ? 'end' : i === 0 ? 'start' : 'middle') : 'middle'}" font-size="11" fill="#475569">${d.label}</text>` : '')).join('')
  let defs = ''
  if (type === 'bar') {
    const bw = Math.max(3, (iw / data.length) * 0.6)
    g += series.map((s) => data.map((d, i) => `<rect x="${x(i) - bw / 2}" y="${y(d[s.key])}" width="${bw}" height="${m.t + ih - y(d[s.key])}" rx="3" fill="${s.color}"><title>${d.label}: ${nf.format(d[s.key])}</title></rect>`).join('')).join('')
  } else {
    series.forEach((s, k) => {
      const pts = data.map((d, i) => `${x(i).toFixed(1)},${y(d[s.key]).toFixed(1)}`)
      defs += `<linearGradient id="gr${k}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${s.color}" stop-opacity=".22"/><stop offset="1" stop-color="${s.color}" stop-opacity="0"/></linearGradient>`
      g += `<polygon points="${m.l},${m.t + ih} ${pts.join(' ')} ${x(data.length - 1)},${m.t + ih}" fill="url(#gr${k})" />`
      g += `<polyline points="${pts.join(' ')}" fill="none" stroke="${s.color}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" />`
      g += data.map((d, i) => `<circle cx="${x(i)}" cy="${y(d[s.key])}" r="6" fill="transparent"><title>${s.name} ${d.label}: ${nf.format(d[s.key])}</title></circle>`).join('')
    })
  }
  el.innerHTML = `<svg width="${W}" height="${H}" role="img" aria-label="Grafik">${defs ? `<defs>${defs}</defs>` : ''}${g}</svg>`
}

function drawCharts() {
  const body = $('#pd-body')
  if (!body) return
  const b = brands.find((x) => x.slug === body.dataset.slug)
  const data = buildSeries(b, S.range)
  const a = $('#chart-views')
  const c = $('#chart-visits')
  const sa = { W: a.clientWidth, H: a.clientHeight }
  const sc = { W: c.clientWidth, H: c.clientHeight }
  drawChart(a, data, [{ key: 'views', color: '#0284C7', name: 'Views' }, { key: 'reach', color: '#0F4C81', name: 'Jangkauan' }], 'area', sa)
  drawChart(c, data, [{ key: 'visits', color: '#0F4C81' }], 'bar', sc)
}

/* ---------- Toast ---------- */
function toast(msg) {
  const t = document.createElement('div')
  t.setAttribute('role', 'status')
  t.className = 'fixed bottom-6 left-1/2 z-[60] -translate-x-1/2 animate-[fadeUp_.2s_ease-out] rounded-lg border border-slate-700 bg-[#0B1F3A] px-5 py-3 text-xs font-semibold text-white shadow-xl'
  t.textContent = msg
  document.body.appendChild(t)
  setTimeout(() => t.remove(), 2400)
}

/* ---------- Router ---------- */
function parseRoute() {
  const h = location.hash
  if (h === '#/faq') return { kind: 'faq' }
  if (h === '#/upsociety') return { kind: 'ups' }
  if (h === '#/kontak') return { kind: 'contact' }
  if (h === '#/peran' || h === '#/peran/upsociety') return { kind: 'role' }
  const cpm = h.match(/^#\/planner-klien(?:\/([\w-]+))?$/)
  if (cpm) return { kind: 'plannerklien', slug: cpm[1] || '' }
  const am = h.match(/^#\/(masuk|daftar)(\/pic)?(\/upsociety)?$/)
  if (am) return { kind: am[1] === 'masuk' ? 'login' : 'register', slug: am[1] === 'masuk' && am[2] ? 'pic' : 'user' }
  if (h === '#/pic') return { kind: 'pic' }
  if (h === '#/klien') return { kind: 'klien' }
  const pm = h.match(/^#\/pic\/(performa|live|portofolio)$/)
  if (pm) return { kind: 'picsec', slug: pm[1] }
  let m = h.match(/^#\/layanan\/([\w-]+)$/)
  if (m) return { kind: 'service', slug: m[1] }
  m = h.match(/^#\/portofolio\/([\w-]+)$/)
  if (m) return { kind: 'portfolio', slug: m[1] }
  return { kind: 'home' }
}

function scrollToHash(behavior) {
  const id = location.hash.replace(/^#/, '')
  const el = /^[A-Za-z][\w-]*$/.test(id) ? document.getElementById(id) : null
  if (el) el.scrollIntoView({ behavior, block: 'start' })
  else if (behavior === 'instant') window.scrollTo({ top: 0, behavior: 'instant' })
}

/* Penjaga halaman: PIC hanya melihat portal PIC; halaman PIC butuh login PIC */
/* Penjaga halaman: tanpa login, peran dipilih di #/peran. Dashboard PIC & Klien butuh peran aktif. */
function guardRoute(r) {
  const pic = r.kind === 'pic' || r.kind === 'picsec'
  const klien = r.kind === 'klien'
  if (r.kind === 'role' || r.kind === 'plannerklien') return null
  if ((r.kind === 'login' || r.kind === 'register') && account) return isPic() ? '#/pic' : '#/klien'
  if ((pic || klien) && !account) return '#/peran'
  if (pic && !isPic()) return '#/klien'
  if (klien && isPic()) return '#/pic'
  /* Analisis Live Talent hanya untuk PIC Live */
  if (r.kind === 'picsec' && r.slug === 'live' && !(TP_SESS && TP_SESS.id === 'pic_live')) return '#/pic'
  return null
}

function render() {
  let r = parseRoute()
  const to = guardRoute(r)
  if (to) {
    history.replaceState(null, '', to)
    r = parseRoute()
  }
  const key = r.kind + (r.slug || '')
  const app = $('#app')
  const prevWasPortal = /^(pic|klien|picsec)/.test(current)
  const nextIsPortal = r.kind === 'pic' || r.kind === 'klien' || r.kind === 'picsec'
  const sameKey = key === current
  const prevY = window.scrollY
  if (sameKey && r.kind === 'home') {
    scrollToHash(smooth)
    return
  }
  current = key

  if (r.kind === 'faq') S.faq = { cat: 'Perusahaan', q: '', open: null }
  if (r.kind === 'portfolio') S.range = '3b'
  if (r.kind === 'ups') S.ups = 0

  const pages = {
    home: homePage,
    faq: faqPage,
    ups: upsocietyPage,
    contact: contactPage,
    register: () => registerPage(),
    login: () => loginPage(r.slug === 'pic' ? 'pic' : 'user'),
    role: tpRolePage,
    plannerklien: () => tpClientPlannerPage(r.slug),
    pic: tpDashboard,
    klien: tpDashboard,
    picsec: () => tpAnalysisPage(r.slug),
    service: () => serviceDetail(r.slug),
    portfolio: () => portfolioDetail(r.slug),
  }
  app.innerHTML = pages[r.kind]()
  const hasClientPlanner = !!document.querySelector('.tp-client-planner')
  document.body.classList.toggle('tp-mode', !!document.querySelector('.tp-app') || hasClientPlanner)
  document.body.classList.toggle('tp-client-only', hasClientPlanner)
  applyLook()
  if (!document.body.classList.contains('tp-mode')) document.documentElement.style.fontSize = ''
  else if (typeof tpApplyPrefs === 'function') tpApplyPrefs()
  document.title = r.kind === 'pic' || r.kind === 'picsec' ? 'Portal PIC · Muda Group' : r.kind === 'role' ? 'Pilih peran · Muda Group' : r.kind === 'klien' ? 'Dashboard Klien · Muda Group' : r.kind === 'plannerklien' ? 'Content Planner Klien · Muda Group' : 'Muda Group · Agensi Pemasaran Digital'

  if (r.kind === 'home') scrollToHash('instant')
  else if ((prevWasPortal && nextIsPortal) || sameKey) window.scrollTo({ top: prevY, behavior: 'instant' })
  else window.scrollTo({ top: 0, behavior: 'instant' })
  if (r.kind === 'portfolio') {
    drawCharts()
    initPostTrack()
  }
  if (r.kind === 'picsec') drawPicCharts()
  initScrollReveal()
  updateSpy()
}

let revealObserver = null
let revealCleanup = null
function initScrollReveal() {
  if (revealObserver) {
    revealObserver.disconnect()
    revealObserver = null
  }
  if (revealCleanup) {
    revealCleanup()
    revealCleanup = null
  }
  if (reduceMotion || !('IntersectionObserver' in window)) return
  if (document.body.classList.contains('tp-mode')) return

  const raw = $$(
    '#app #beranda > div:last-child, ' +
    '#app section:not(#beranda) > div > div.mb-10, ' +
    '#app section:not(#beranda) > div > div.mb-8, ' +
    '#app section:not(#beranda) > div > div.text-center, ' +
    '#app #tentang .lg\\:col-span-5, ' +
    '#app #kontak .lg\\:col-span-5, ' +
    '#app #kontak form, ' +
    '#app #ups-box, ' +
    '#app section:not(#beranda) article, ' +
    '#app section:not(#beranda) figure, ' +
    '#app section:not(#beranda) .sub-card, ' +
    '#app section:not(#beranda) .grid > a, ' +
    '#app section:not(#beranda) ol > li, ' +
    '#app section:not(#beranda) ul.grid > li, ' +
    '#app .tp-co, ' +
    '#app .tp-role'
  )

  const targets = []
  const seen = new Set()
  raw.forEach((el) => {
    if (seen.has(el)) return
    let p = el.parentElement
    let nested = false
    while (p && p.id !== 'app') {
      if (seen.has(p)) { nested = true; break }
      p = p.parentElement
    }
    if (!nested) {
      seen.add(el)
      targets.push(el)
    }
  })

  if (!targets.length) return

  const revealEl = (el, idxInParent) => {
    if (el.classList.contains('is-in')) return
    if (idxInParent > 0) el.style.transitionDelay = `${Math.min(idxInParent, 4) * 50}ms`
    requestAnimationFrame(() => el.classList.add('is-in'))
    const clearDelay = () => { el.style.transitionDelay = ''; el.removeEventListener('transitionend', clearDelay) }
    el.addEventListener('transitionend', clearDelay)
    if (revealObserver) revealObserver.unobserve(el)
  }

  const parentCounts = new WeakMap()
  const sweepVisible = () => {
    const vh = window.innerHeight || 800
    let pending = 0
    targets.forEach((el) => {
      if (el.classList.contains('is-in')) return
      const rect = el.getBoundingClientRect()
      if (rect.top < vh * 1.04) {
        const p = el.parentElement
        const n = p ? (parentCounts.get(p) || 0) : 0
        if (p) parentCounts.set(p, n + 1)
        revealEl(el, n)
      } else {
        pending++
      }
    })
    if (!pending && revealCleanup) revealCleanup()
  }

  revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return
      const el = entry.target
      const p = el.parentElement
      const n = p ? (parentCounts.get(p) || 0) : 0
      if (p) parentCounts.set(p, n + 1)
      revealEl(el, n)
    })
  }, { threshold: 0.01, rootMargin: '0px 0px 40px 0px' })

  const vh = window.innerHeight || 800
  targets.forEach((el) => {
    el.classList.add('reveal')
    const rect = el.getBoundingClientRect()
    if (rect.top < vh * 1.04) {
      const p = el.parentElement
      const n = p ? (parentCounts.get(p) || 0) : 0
      if (p) parentCounts.set(p, n + 1)
      revealEl(el, n)
    } else {
      revealObserver.observe(el)
    }
  })

  let scrollRaf = 0
  const onScroll = () => {
    if (scrollRaf) return
    scrollRaf = requestAnimationFrame(() => { scrollRaf = 0; sweepVisible() })
  }
  const timer = setTimeout(sweepVisible, 750)
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('resize', onScroll, { passive: true })
  revealCleanup = () => {
    clearTimeout(timer)
    window.removeEventListener('scroll', onScroll)
    window.removeEventListener('resize', onScroll)
  }
}

/* ---------- Carousel postingan ---------- */
function initPostTrack() {
  const tr = $('#post-track')
  if (!tr) return
  let raf = 0
  const sync = () => {
    raf = 0
    const kids = Array.from(tr.children)
    const idx = kids.reduce((best, c, i) => (Math.abs(c.offsetLeft - tr.scrollLeft - kids[0].offsetLeft) < Math.abs(kids[best].offsetLeft - tr.scrollLeft - kids[0].offsetLeft) ? i : best), 0)
    $$('.post-dot').forEach((d, i) => {
      d.classList.toggle('w-7', i === idx)
      d.classList.toggle('bg-[#0F4C81]', i === idx)
      d.classList.toggle('w-2', i !== idx)
      d.classList.toggle('bg-slate-300', i !== idx)
    })
    $('#post-prev').disabled = tr.scrollLeft <= 4
    $('#post-next').disabled = tr.scrollLeft + tr.clientWidth >= tr.scrollWidth - 4
  }
  tr.addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(sync) }, { passive: true })
  sync()
}

/* ---------- UPsociety ---------- */
function upsGo(i) {
  const n = upsSlides.length
  S.ups = (i + n) % n
  $('#ups-inner').innerHTML = upsInner()
  $('#ups-counter').textContent = `Slide ${S.ups + 1} / ${n} · ${upsSlides[S.ups].title}`
}

let touchX = null

/* ---------- Form: kirim ke Google Sheets ---------- */
const wib = () => new Date().toLocaleString('id-ID', { timeZone: 'Asia/Jakarta' })
const sendSheet = (payload) =>
  fetch(SHEETS_URL, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(payload) })

async function submitContact(form) {
  const d = new FormData(form)
  if (d.get('website')) return
  const btn = $('#cf-btn')
  const st = $('#cf-status')
  btn.disabled = true
  btn.textContent = 'Mengirim...'
  try {
    const nama = `${d.get('first')} ${d.get('last')}`.trim()
    const bidang = String(d.get('industry') || '')
    const pesan = String(d.get('message') || '')
    const tasks = [
      sendSheet({
        tipe: 'kontak',
        waktu: wib(),
        nama,
        email: d.get('email'),
        bidang,
        pesan,
      }),
    ]
    if (window.SBDB && typeof window.SBDB.saveContactInquiry === 'function') {
      tasks.push(window.SBDB.saveContactInquiry({ name: nama, email: d.get('email'), service: bidang, message: pesan }).catch(() => false))
    }
    await Promise.all(tasks)
    form.reset()
    st.innerHTML = '<p class="mt-4 rounded-xl bg-mist px-4 py-3 text-center text-sm font-bold text-ocean">Terima kasih! Pesan Anda sudah terkirim. Tim kami akan menghubungi dalam 1x24 jam.</p>'
  } catch {
    st.innerHTML = '<p class="mt-4 rounded-xl bg-red-50 px-4 py-3 text-center text-sm font-bold text-red-600">Pesan gagal terkirim. Periksa koneksi lalu coba lagi.</p>'
  }
  btn.disabled = false
  btn.textContent = 'Kirim Pesan'
}

function showErrors(form, errs) {
  $$('[data-err]', form).forEach((p) => {
    if (p._hint === undefined) p._hint = p.innerHTML
    const id = p.dataset.err
    p.innerHTML = errs[id] ? esc(errs[id]) : p._hint
    const inp = form.elements[id]
    if (inp && inp.type !== 'checkbox') {
      inp.classList.toggle('border-red-500', !!errs[id])
      inp.setAttribute('aria-invalid', errs[id] ? 'true' : 'false')
    }
  })
}

async function submitRegister(form) {
  const v = (n) => (form.elements[n] ? form.elements[n].value : '')
  const f = { name: v('name').trim(), email: v('email').trim().toLowerCase(), phone: v('phone').trim(), pw: v('pw'), pw2: v('pw2'), agree: form.elements.agree.checked }
  const users = readUsers()
  const e = {}
  if (f.name.length < 3) e.name = 'Masukkan nama lengkap (min. 3 karakter).'
  if (!/^\S+@\S+\.\S+$/.test(f.email)) e.email = 'Format email tidak valid.'
  else if (users[f.email]) e.email = 'Email ini sudah terdaftar. Silakan masuk.'
  if (!/^(\+62|62|0)8\d{7,12}$/.test(f.phone.replace(/[\s-]/g, ''))) e.phone = 'Gunakan nomor HP Indonesia, mis. 0812xxxxxxxx.'
  if (f.pw.length < 8) e.pw = 'Kata sandi minimal 8 karakter.'
  if (f.pw2 !== f.pw) e.pw2 = 'Konfirmasi kata sandi tidak sama.'
  if (!f.agree) e.agree = 'Anda perlu menyetujui syarat dan ketentuan.'
  showErrors(form, e)
  if (Object.keys(e).length) return
  const btn = $('#auth-btn')
  btn.disabled = true
  btn.textContent = 'Mendaftarkan...'
  const user = { name: f.name, email: f.email, phone: f.phone, role: 'user', rbacRole: 'Client', portal_role_id: 'klien' }
  if (window.SBDB && typeof window.SBDB.hasClient === 'function' && window.SBDB.hasClient() && typeof window.SBDB.signUpClient === 'function') {
    await window.SBDB.signUpClient(f.name, f.email, f.phone, f.pw).catch(() => {})
  }
  users[f.email] = { user, hash: await sha(f.pw) }
  try { localStorage.setItem(USERS_KEY, JSON.stringify(users)) } catch { /* abaikan */ }
  sendSheet({ tipe: 'daftar', waktu: wib(), nama: user.name, email: user.email, telepon: user.phone }).catch(() => {})
  setAccount(user)
  location.hash = '#/klien'
}

async function submitLogin(form) {
  const btn = $('#auth-btn')
  const err = $('#login-error')
  const fail = (t) => {
    err.textContent = t
    err.classList.remove('hidden')
    btn.disabled = false
    btn.textContent = 'Masuk'
  }
  const pic = form.dataset.role === 'pic'
  const key = form.elements.ident.value.trim().toLowerCase()
  const pw = form.elements.pw.value
  if (!key || !pw) return fail(pic ? 'Email / username dan kata sandi wajib diisi.' : 'Email dan kata sandi wajib diisi.')
  btn.disabled = true
  btn.textContent = 'Memeriksa...'

  // 1. Cek whitelist app_users yang dikelola Direktur (jika ada)
  const appUsers = (typeof TP !== 'undefined' && Array.isArray(TP.appUsers)) ? TP.appUsers : []
  const wl = appUsers.find((u) => {
    const em = String(u.email || '').trim().toLowerCase()
    const uname = String(u.username || '').trim().toLowerCase()
    return (em && em === key) || (uname && uname === key)
  })
  if (wl && wl.active === false) {
    return fail('Akun ini sedang dinonaktifkan oleh Direktur.')
  }

  // 2. Autentikasi Supabase Auth email jika dikonfigurasi & input berformat email
  const emailCandidate = wl ? wl.email : (PIC_EMAIL_MAP[key] || (key.includes('@') && key.includes('.') ? key : ''))
  if (window.SBDB && typeof window.SBDB.hasClient === 'function' && window.SBDB.hasClient() && emailCandidate && emailCandidate.includes('.')) {
    const sbRes = await window.SBDB.signInWithEmail(emailCandidate, pw)
    if (sbRes && sbRes.ok) {
      const authRow = sbRes.appUser || wl
      if (authRow && authRow.active === false) {
        return fail('Akun ini sedang dinonaktifkan oleh Direktur.')
      }
      if (typeof window.tpReloadFromStorage === 'function') window.tpReloadFromStorage()
      if (typeof window.extReloadFromStorage === 'function') window.extReloadFromStorage()
      const resolvePid = (r, em) => {
        const up = String(r || '').trim().toUpperCase().replace(/\s+/g, '_')
        if (typeof CANONICAL_TO_PORTAL_ID !== 'undefined' && CANONICAL_TO_PORTAL_ID[up]) return CANONICAL_TO_PORTAL_ID[up]
        return PIC_ASSIGN[em] || 'pic_konten'
      }
      const targetUser = authRow ? {
        name: authRow.full_name || authRow.name,
        full_name: authRow.full_name || authRow.name || '',
        avatar_url: authRow.avatar_url || '',
        employee_id: authRow.employee_id || '',
        bio: authRow.bio || '',
        wa_number: authRow.wa_number || '',
        email: authRow.email,
        username: authRow.username || authRow.email,
        role: authRow.role === 'Client' ? 'user' : 'pic',
        rbacRole: authRow.role,
        portal_role_id: authRow.portal_role_id || resolvePid(authRow.role, authRow.email),
        brand: authRow.brand || '',
        client_id: authRow.client_id || '',
        allowed_submenus: authRow.allowed_submenus || null,
      } : {
        name: (sbRes.user && sbRes.user.user_metadata && sbRes.user.user_metadata.name) || emailCandidate.split('@')[0],
        email: emailCandidate,
        role: pic ? 'pic' : 'user',
        rbacRole: pic ? ((typeof PORTAL_TO_CANONICAL_ROLE !== 'undefined' && PORTAL_TO_CANONICAL_ROLE[PIC_ASSIGN[emailCandidate]]) || (PIC_ASSIGN[emailCandidate] === 'direktur' ? 'SUPER_ADMIN' : (PIC_ASSIGN[emailCandidate] === 'sekretaris' ? 'SEKRETARIS' : 'PIC'))) : 'Client',
        portal_role_id: pic ? (PIC_ASSIGN[emailCandidate] || 'pic_konten') : 'klien',
      }
      const targetRoleForLimit = targetUser.rbacRole || targetUser.portal_role_id || (pic ? 'PIC' : 'Client')
      if (window.SBDB && typeof window.SBDB.acquirePortalSession === 'function' && (!window.PortalSchema || window.PortalSchema.isMultiDeviceManagedRole(targetUser))) {
        const sessCheck = await window.SBDB.acquirePortalSession(targetUser.email, targetRoleForLimit)
        if (sessCheck && sessCheck.ok === false) {
          if (typeof window.SBDB.signOut === 'function') await window.SBDB.signOut().catch(() => {})
          return fail(sessCheck.error || 'Batas maksimal 3 perangkat aktif bersamaan untuk akun ini telah tercapai.')
        }
      }
      setAccount(targetUser)
      location.hash = targetUser.role === 'pic' ? '#/pic' : '#/klien'
      return
    }
    if (sbRes && sbRes.error && /dinonaktifkan/i.test(sbRes.error)) {
      return fail(sbRes.error)
    }
  }

  // 3. Fallback akun lokal / whitelist internal & DEMO_USERS
  const rec = readUsers()[key] || (wl && {
    user: {
      name: wl.full_name || wl.name,
      full_name: wl.full_name || wl.name || '',
      avatar_url: wl.avatar_url || '',
      employee_id: wl.employee_id || '',
      bio: wl.bio || '',
      wa_number: wl.wa_number || '',
      email: wl.email,
      username: wl.username || wl.email,
      role: wl.role === 'Client' ? 'user' : 'pic',
      rbacRole: wl.role,
      portal_role_id: wl.portal_role_id || (typeof CANONICAL_TO_PORTAL_ID !== 'undefined' && CANONICAL_TO_PORTAL_ID[String(wl.role || '').toUpperCase().replace(/\s+/g, '_')]) || (wl.role === 'Client' ? 'klien' : 'pic_konten'),
      brand: wl.brand || '',
      client_id: wl.client_id || '',
      allowed_submenus: wl.allowed_submenus || null,
    },
    hash: wl.passwordHash || '7dbb7f051b44d7d54584a7bc6c32f00da5a3b5e6973485b9fb176fe56346b3e3',
  })

  if (!rec || (rec.user.role === 'pic') !== pic) return fail(pic ? 'Email / username atau kata sandi salah.' : 'Email atau kata sandi salah.')
  const h = await sha(pw)
  if (rec.hash !== h) {
    if (rec.hash !== legacyB64(pw)) return fail(pic ? 'Email / username atau kata sandi salah.' : 'Email atau kata sandi salah.')
    const users = readUsers()
    if (users[key]) { users[key].hash = h; try { localStorage.setItem(USERS_KEY, JSON.stringify(users)) } catch { /* abaikan */ } }
  }
  const mergedUser = wl ? Object.assign({}, rec.user, {
    name: wl.full_name || wl.name || rec.user.name,
    full_name: wl.full_name || wl.name || rec.user.full_name || '',
    avatar_url: wl.avatar_url || rec.user.avatar_url || '',
    employee_id: wl.employee_id || rec.user.employee_id || '',
    bio: wl.bio || rec.user.bio || '',
    wa_number: wl.wa_number || rec.user.wa_number || '',
    email: wl.email || rec.user.email,
    rbacRole: wl.role || rec.user.rbacRole,
    portal_role_id: wl.portal_role_id || rec.user.portal_role_id,
    brand: wl.brand || rec.user.brand,
    client_id: wl.client_id || rec.user.client_id || '',
    allowed_submenus: wl.allowed_submenus || null,
  }) : rec.user
  const assignedId = mergedUser.portal_role_id || PIC_ASSIGN[key] || PIC_ASSIGN[mergedUser.email]
  if (pic && !assignedId) return fail('Akun ini belum memiliki jabatan. Hubungi Direktur Muda Group.')
  if (window.SBDB && typeof window.SBDB.acquirePortalSession === 'function' && (!window.PortalSchema || window.PortalSchema.isMultiDeviceManagedRole(mergedUser))) {
    const sessCheck = await window.SBDB.acquirePortalSession(mergedUser.email || key, mergedUser.rbacRole || assignedId || 'PIC')
    if (sessCheck && sessCheck.ok === false) {
      return fail(sessCheck.error || 'Batas maksimal 3 perangkat aktif bersamaan untuk akun ini telah tercapai.')
    }
  }
  setAccount(mergedUser)
  location.hash = pic ? '#/pic' : '#/klien'
}

/* ---------- Event: klik ---------- */
const actions = {
  'menu-toggle': () => $('#mobile-menu').classList.toggle('hidden'),
  'menu-close': () => $('#mobile-menu').classList.add('hidden'),
  'acct-toggle': (el) => {
    const p = $('#acct-panel')
    p.classList.toggle('hidden')
    el.setAttribute('aria-expanded', String(!p.classList.contains('hidden')))
  },
  logout: () => {
    const wasPic = isPic()
    const prevEmail = (TP_SESS && (TP_SESS.email || TP_SESS.username)) || (account && account.email) || ''
    TP_SESS = null
    setAccount(null)
    if (window.SBDB) {
      if (typeof window.SBDB.releasePortalSession === 'function' && prevEmail) window.SBDB.releasePortalSession(prevEmail, false).catch(() => {})
      if (typeof window.SBDB.signOut === 'function') window.SBDB.signOut().catch(() => {})
    }
    if (wasPic || location.hash === '#/klien') location.hash = '#beranda'
    toast('Anda sudah keluar.')
  },
  'reviews-toggle': () => {
    S.reviewsAll = !S.reviewsAll
    const w = $('#reviews-wrap')
    if (w) {
      w.outerHTML = reviewGrid()
      initScrollReveal()
    }
  },
  'faq-toggle': (el) => {
    const i = +el.dataset.i
    const was = S.faq.open
    S.faq.open = was === i ? null : i
    $$('[data-faq]').forEach((row) => {
      const on = +row.dataset.faq === S.faq.open
      row.querySelector('button').setAttribute('aria-expanded', String(on))
      const q = row.querySelector('[data-faq-q]')
      q.classList.toggle('text-[#0F4C81]', on)
      q.classList.toggle('text-[#0B1F3A]', !on)
      const ic2 = row.querySelector('[data-faq-icon]')
      ;['rotate-180', 'bg-[#0F4C81]', 'text-white', 'border-[#0F4C81]'].forEach((c) => ic2.classList.toggle(c, on))
      const pn = row.querySelector('[data-faq-panel]')
      pn.classList.toggle('grid-rows-[1fr]', on)
      pn.classList.toggle('opacity-100', on)
      pn.classList.toggle('grid-rows-[0fr]', !on)
      pn.classList.toggle('opacity-0', !on)
    })
  },
  'faq-cat': (el) => {
    S.faq.cat = el.dataset.id
    S.faq.open = null
    $('#faq-body').innerHTML = faqBody()
  },
  range: (el) => {
    S.range = el.dataset.id
    $('#pd-body').innerHTML = portfolioBody(brands.find((x) => x.slug === $('#pd-body').dataset.slug))
    drawCharts()
  },
  'post-step': (el) => {
    const tr = $('#post-track')
    tr.scrollBy({ left: +el.dataset.d * tr.clientWidth * 0.8, behavior: smooth })
  },
  'post-go': (el) => {
    const tr = $('#post-track')
    const c = tr.children[+el.dataset.i]
    tr.scrollTo({ left: c.offsetLeft - tr.children[0].offsetLeft, behavior: smooth })
  },
  'ups-step': (el) => upsGo(S.ups + +el.dataset.d),
  'ups-go': (el) => upsGo(+el.dataset.i),
  'ups-full': () => {
    const st = $('#ups-stage')
    if (document.fullscreenElement) document.exitFullscreen()
    else if (st.requestFullscreen) st.requestFullscreen().catch(() => {})
  },
  copy: async (el) => {
    try {
      await navigator.clipboard.writeText(el.dataset.v)
      toast('Tersalin ke papan klip.')
    } catch {
      toast('Salin manual: ' + el.dataset.v)
    }
  },
  'pw-toggle': (el) => {
    const inp = el.previousElementSibling
    const show = inp.type === 'password'
    inp.type = show ? 'text' : 'password'
    el.innerHTML = ic(show ? 'EyeOff' : 'Eye', 18)
    el.setAttribute('aria-label', show ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi')
  },
  'back-confirm': () => {
    document.body.insertAdjacentHTML('beforeend', confirmModal())
    $('#confirm-no').focus()
  },
  'confirm-no': () => $('#confirm-modal')?.remove(),
  'confirm-yes': () => {
    $('#confirm-modal')?.remove()
    location.hash = '#beranda'
  },
  'wa-qr': () => {
    $('#wa-qr-modal')?.remove()
    document.body.insertAdjacentHTML('beforeend', waQrModal())
    $('#wa-qr-close-btn')?.focus()
  },
  'wa-qr-close': () => $('#wa-qr-modal')?.remove(),
}

Object.assign(actions, picActions)

document.addEventListener('click', (e) => {
  const t = e.target
  if (!(t instanceof Element)) return

  const panel = $('#acct-panel')
  if (panel && !panel.classList.contains('hidden') && !t.closest('#acct')) panel.classList.add('hidden')

  const act = t.closest('[data-act]')
  if (act && actions[act.dataset.act]) {
    if (act.dataset.act !== 'confirm-no-bg' && act.dataset.act !== 'wa-qr-bg') actions[act.dataset.act](act)
  } else if (t.id === 'confirm-modal' || t.id === 'wa-qr-modal') {
    t.remove()
  }

  const a = t.closest('a[href^="#"]')
  if (a && !e.defaultPrevented && !e.metaKey && !e.ctrlKey && !e.shiftKey && a.target !== '_blank') {
    const href = a.getAttribute('href')
    if (/^#[A-Za-z][\w-]*$/.test(href)) {
      const el = document.getElementById(href.slice(1))
      if (el) {
        e.preventDefault()
        el.scrollIntoView({ behavior: smooth, block: 'start' })
        if (location.hash !== href) history.pushState(null, '', href)
        if (current !== 'home') { current = ''; render() }
      }
    }
  }
})

document.addEventListener('submit', (e) => {
  const f = e.target
  if (!(f instanceof HTMLFormElement)) return
  if (f.id === 'contact-form') { e.preventDefault(); submitContact(f) }
  else if (f.id === 'register-form') { e.preventDefault(); submitRegister(f) }
  else if (f.id === 'login-form') { e.preventDefault(); submitLogin(f) }
})

let faqTimer = 0
document.addEventListener('input', (e) => {
  const t = e.target
  if (t.id === 'faq-q') {
    S.faq.q = t.value
    S.faq.open = null
    clearTimeout(faqTimer)
    faqTimer = setTimeout(() => { const b = $('#faq-body'); if (b) b.innerHTML = faqBody() }, 120)
  }
  if (t.closest && t.closest('#login-form')) $('#login-error')?.classList.add('hidden')
})

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    $('#confirm-modal')?.remove()
    $('#wa-qr-modal')?.remove()
  }
  if (parseRoute().kind === 'ups' && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) {
    if (e.key === 'ArrowLeft') upsGo(S.ups - 1)
    if (e.key === 'ArrowRight') upsGo(S.ups + 1)
  }
})

document.addEventListener('touchstart', (e) => {
  touchX = e.target.closest && e.target.closest('#ups-stage') ? e.touches[0].clientX : null
}, { passive: true })
document.addEventListener('touchend', (e) => {
  if (touchX === null) return
  const dx = e.changedTouches[0].clientX - touchX
  touchX = null
  if (Math.abs(dx) > 40) upsGo(S.ups + (dx < 0 ? 1 : -1))
}, { passive: true })

document.addEventListener('fullscreenchange', () => {
  if ($('#ups-inner')) $('#ups-inner').innerHTML = upsInner()
})

let ticking = false
addEventListener('scroll', () => {
  if (ticking) return
  ticking = true
  requestAnimationFrame(() => { ticking = false; updateSpy() })
}, { passive: true })

let rz = 0
let lastW = innerWidth
addEventListener('resize', () => {
  if (innerWidth === lastW) return // bilah alamat HP mengubah tinggi saat scroll: abaikan
  lastW = innerWidth
  clearTimeout(rz)
  rz = setTimeout(() => { drawCharts(); drawPicCharts() }, 150)
}, { passive: true })

addEventListener('hashchange', render)

/* ---------- Tampilan (kaca / tema biru) ---------- */
function applyLook() {
  const h = document.documentElement
  h.dataset.look = TP_PREFS.look === 'kaca' ? 'kaca' : 'standar'
  h.dataset.accent = ['tua', 'laut', 'langit'].includes(TP_PREFS.accent) ? TP_PREFS.accent : 'tua'
}

function drawLookFab() {
  /* Kontrol tampilan tersedia di Portal -> Pengaturan tanpa floating FAB di beranda */
}

/* ---------- Mulai ---------- */
window.mgReloadFrontData = function () {
  drawHeader()
  drawFooter()
  const r = parseRoute()
  if (r.kind === 'home' || r.kind === 'role') {
    const y = window.scrollY
    current = ''
    render()
    window.scrollTo({ top: y, behavior: 'instant' })
  }
}

drawHeader()
drawFooter()
applyLook()
render()

if (typeof TP_SESS !== 'undefined' && TP_SESS && (TP_SESS.email || TP_SESS.username) && window.SBDB && typeof window.SBDB.acquirePortalSession === 'function') {
  const isManaged = window.PortalSchema ? window.PortalSchema.isMultiDeviceManagedRole(TP_SESS) : isPic()
  if (isManaged) {
    window.SBDB.acquirePortalSession(TP_SESS.email || TP_SESS.username, TP_SESS.rbacRole || TP_SESS.id || 'PIC').then((res) => {
      if (res && res.ok === false) {
        TP_SESS = null
        setAccount(null)
        location.hash = '#/masuk/pic'
        toast(res.error || 'Sesi melebihi batas 3 perangkat aktif.')
      }
    }).catch(() => {})
  }
}
