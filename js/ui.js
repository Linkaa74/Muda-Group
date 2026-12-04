/* Helper, komponen kecil, header, footer, dan data akun */

const $ = (s, r = document) => r.querySelector(s)
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s))
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))
const A = (f) => `images/${f}`
const brand = { name: 'Muda Group', logo: A('brand/logo-muda-group.png') }

const ic = (name, size = 18, cls = '', fill = 'none') =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="${fill}" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="${cls}" aria-hidden="true">${ICONS[name]}</svg>`

const gradBtn = (href, label, cls = '') =>
  `<a href="${href}" class="inline-flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-[#0F4C81] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#0B3B66] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284C7] ${cls}">${label}</a>`

const heroPrimaryBtn = (href, label, cls = '') =>
  `<a href="${href}" class="inline-flex min-h-[46px] items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-[#38BDF8] px-6 py-3 text-sm font-bold text-[#0B1F3A] transition hover:bg-[#7DD3FC] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${cls}">${label}</a>`

const backLinkDark = (href, label = 'Kembali ke Beranda') =>
  `<a href="${href}" class="mb-6 inline-flex min-h-[40px] items-center gap-2 whitespace-nowrap rounded-lg border border-white/25 px-4 py-2 text-sm font-medium text-white/90 transition hover:border-white/50 hover:bg-white/10 hover:text-white">${ic('ArrowLeft', 16)} ${label}</a>`

const sectionTitle = (title, sub = '', kicker = '') => `
  <div class="mx-auto mb-12 max-w-2xl text-center">
    ${kicker ? `<p class="mb-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#0284C7]">${kicker}</p>` : ''}
    <h2 class="font-display text-3xl font-bold tracking-tight text-[#0B1F3A] sm:text-4xl lg:text-[2.65rem] lg:leading-[1.12]">${title}</h2>
    ${sub ? `<p class="mt-3 text-base leading-relaxed text-slate-600">${sub}</p>` : ''}
  </div>`

/* Logo resmi Muda Group: langsung di latar putih header, atau dalam wadah putih bersih di footer gelap */
const logo = (onDark = false, href = '#beranda', name = brand.name) => `
  <a href="${href}" class="inline-flex shrink-0 items-center whitespace-nowrap rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 ${onDark ? 'bg-white px-3 py-1.5' : ''}" aria-label="${esc(name)}">
    <img src="${brand.logo}" alt="${esc(name)}" class="h-8 w-auto object-contain sm:h-9" />
  </a>`

const notFound = (title, text, href) => `
  <section class="hero-surface px-6 pb-24 pt-28 text-center text-white">
    <div class="mx-auto max-w-xl">
      <h1 class="font-display text-3xl font-bold tracking-tight sm:text-5xl">${title}</h1>
      <p class="mt-4 text-base leading-relaxed text-slate-300">${text}</p>
      ${heroPrimaryBtn(href, 'Kembali ke Beranda', 'mt-8')}
    </div>
  </section>`

/* ---------- Akun (disimpan di localStorage browser) ---------- */
const USERS_KEY = 'muda_users'
const SESSION_KEY = 'muda_session'

const initials = (n) => n.trim().split(/\s+/).slice(0, 2).map((w) => (w[0] || '').toUpperCase()).join('')

const readUsers = () => {
  let stored = {}
  try { stored = JSON.parse(localStorage.getItem(USERS_KEY) || '{}') } catch { stored = {} }
  return { ...stored, ...DEMO_USERS }
}

const SHA_PRIMES = (() => { const p = []; for (let n = 2; p.length < 64; n++) if (p.every((q) => n % q)) p.push(n); return p })()
const shaFrac32 = (x) => Math.floor((x - Math.floor(x)) * 4294967296) >>> 0
const SHA_K = SHA_PRIMES.map((p) => shaFrac32(Math.cbrt(p)))
const SHA_H0 = SHA_PRIMES.slice(0, 8).map((p) => shaFrac32(Math.sqrt(p)))

function sha256Hex(str) {
  const bytes = new TextEncoder().encode(str)
  const bitLen = bytes.length * 8
  const buf = new Uint8Array(((bytes.length + 9 + 63) >> 6) << 6)
  buf.set(bytes)
  buf[bytes.length] = 0x80
  const dv = new DataView(buf.buffer)
  dv.setUint32(buf.length - 8, Math.floor(bitLen / 4294967296))
  dv.setUint32(buf.length - 4, bitLen >>> 0)
  const H = SHA_H0.slice()
  const W = new Uint32Array(64)
  const rotr = (x, n) => (x >>> n) | (x << (32 - n))
  for (let off = 0; off < buf.length; off += 64) {
    for (let i = 0; i < 16; i++) W[i] = dv.getUint32(off + i * 4)
    for (let i = 16; i < 64; i++) {
      const s0 = rotr(W[i - 15], 7) ^ rotr(W[i - 15], 18) ^ (W[i - 15] >>> 3)
      const s1 = rotr(W[i - 2], 17) ^ rotr(W[i - 2], 19) ^ (W[i - 2] >>> 10)
      W[i] = (W[i - 16] + s0 + W[i - 7] + s1) >>> 0
    }
    let [a, b, c, d, e, f, g, h] = H
    for (let i = 0; i < 64; i++) {
      const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25)
      const ch = (e & f) ^ (~e & g)
      const t1 = (h + S1 + ch + SHA_K[i] + W[i]) >>> 0
      const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22)
      const maj = (a & b) ^ (a & c) ^ (b & c)
      const t2 = (S0 + maj) >>> 0
      h = g; g = f; f = e; e = (d + t1) >>> 0
      d = c; c = b; b = a; a = (t1 + t2) >>> 0
    }
    H[0] = (H[0] + a) >>> 0; H[1] = (H[1] + b) >>> 0; H[2] = (H[2] + c) >>> 0; H[3] = (H[3] + d) >>> 0
    H[4] = (H[4] + e) >>> 0; H[5] = (H[5] + f) >>> 0; H[6] = (H[6] + g) >>> 0; H[7] = (H[7] + h) >>> 0
  }
  return H.map((x) => x.toString(16).padStart(8, '0')).join('')
}

const sha = async (t) => {
  if (globalThis.crypto && crypto.subtle) {
    const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t))
    return Array.from(new Uint8Array(b), (x) => x.toString(16).padStart(2, '0')).join('')
  }
  return sha256Hex(t)
}
const legacyB64 = (t) => btoa(unescape(encodeURIComponent(t)))

let account = null
try {
  const s = JSON.parse(localStorage.getItem(SESSION_KEY) || 'null')
  account = s && s.id ? roleAccount(s) : null
} catch { account = null }

const isPic = () => !!account && account.role === 'pic'

function setAccount(u) {
  const s = u ? sessionFor(u) : null
  TP_SESS = s && s.id ? s : null
  account = TP_SESS ? roleAccount(TP_SESS) : null
  try { TP_SESS ? localStorage.setItem(SESSION_KEY, JSON.stringify(TP_SESS)) : localStorage.removeItem(SESSION_KEY) } catch { /* abaikan */ }
  drawHeader()
  drawFooter()
}

/* ---------- Header: 3-Zone Top Bar Contract ---------- */
function drawHeader() {
  const items = isPic()
    ? picNav
    : account
      ? [{ label: 'Dashboard', href: '#/klien' }, ...navItems.slice(1)]
      : navItems
  spy = { scrolled: null, cur: null }
  $('#site-header').innerHTML = `
    <div class="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-8 px-6">
      ${logo(false, isPic() ? '#/pic' : account ? '#/klien' : '#beranda')}
      <nav aria-label="Navigasi utama" class="hidden items-center gap-6 lg:flex">
        ${items.map((n) => `<a href="${n.href}" data-nav="${n.href}" class="relative shrink-0 whitespace-nowrap py-2 text-sm font-medium text-slate-600 transition-colors hover:text-[#0B1F3A] after:absolute after:inset-x-0 after:bottom-0 after:h-[2px] after:bg-[#0F4C81] after:origin-left after:transition-transform after:duration-200 after:scale-x-0 hover:after:scale-x-100">${n.label}</a>`).join('')}
      </nav>
      <div id="auth-desktop" class="hidden shrink-0 items-center lg:flex"></div>
      <button type="button" class="grid size-10 place-items-center rounded-lg text-[#0B1F3A] transition hover:bg-slate-100 lg:hidden" aria-label="Buka menu navigasi" data-act="menu-toggle">${ic('Menu', 22)}</button>
    </div>
    <div id="mobile-menu" class="hidden flex-col gap-1 border-t border-slate-200 bg-white px-6 pb-5 pt-3 lg:hidden [&:not(.hidden)]:flex">
      ${items.map((n) => `<a href="${n.href}" data-act="menu-close" class="min-h-[44px] flex items-center rounded-lg px-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 hover:text-[#0F4C81]">${n.label}</a>`).join('')}
      <div id="auth-mobile" class="mt-2 flex items-center gap-3 border-t border-slate-200 pt-4"></div>
    </div>`
  drawAuth()
  updateSpy()
}

function drawAuth() {
  const d = $('#auth-desktop')
  const m = $('#auth-mobile')
  if (!d || !m) return
  if (account) {
    d.innerHTML = `
      <div id="acct" class="relative">
        <button type="button" data-act="acct-toggle" aria-expanded="false" class="flex min-h-[40px] items-center gap-2.5 whitespace-nowrap rounded-lg border border-slate-200 bg-white py-1.5 pl-1.5 pr-3 text-sm font-semibold text-[#0B1F3A] transition hover:border-slate-300 hover:bg-slate-50">
          <span class="grid size-7 place-items-center rounded-md bg-[#0F4C81] text-xs font-bold text-white">${esc(initials(account.name))}</span>
          <span class="max-w-[120px] truncate">${esc(account.name.split(' ')[0])}</span>
          ${ic('ChevronDown', 14, 'text-slate-500')}
        </button>
        <div id="acct-panel" class="absolute right-0 top-full mt-2 hidden w-64 animate-[fadeUp_.2s_ease-out] rounded-xl border border-slate-200 bg-white p-4 text-[#0F172A] shadow-lg">
          <p class="truncate font-display text-base font-bold text-[#0B1F3A]">${esc(account.name)}</p>
          ${account.email ? `<p class="truncate text-xs text-slate-500">${esc(account.email)}</p>` : ''}
          ${isPic() ? `<p class="mt-1.5 text-xs font-medium text-[#0284C7]">PIC · ${esc(account.jabatan || 'Tim')}</p>` : ''}
          ${account.company && !isPic() ? `<p class="mt-1 truncate text-xs font-medium text-slate-600">${esc(account.company)}</p>` : ''}
          <a href="${isPic() ? '#/pic' : '#/klien'}" class="mt-3 flex min-h-[40px] w-full items-center justify-center gap-2 rounded-lg bg-[#0F4C81] py-2 text-xs font-semibold text-white transition hover:bg-[#0B3B66]">Buka Dashboard</a>
          <button type="button" data-act="logout" class="mt-2 flex min-h-[40px] w-full items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50">${ic('LogOut', 14)} Keluar</button>
        </div>
      </div>`
    m.innerHTML = `
      <span class="flex items-center gap-2 text-sm font-semibold text-[#0B1F3A]"><span class="grid size-8 place-items-center rounded-md bg-[#0F4C81] text-xs font-bold text-white">${esc(initials(account.name))}</span><span class="truncate">${esc(account.name.split(' ')[0])}</span></span>
      <button type="button" data-act="logout" class="ml-auto inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-200 px-3 text-xs font-semibold text-slate-700">${ic('LogOut', 14)} Keluar</button>`
  } else {
    d.innerHTML = `<a href="#/peran" class="inline-flex min-h-[40px] shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg bg-[#0F4C81] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#0B3B66]">Portal &amp; Masuk</a>`
    m.innerHTML = `<a href="#/peran" data-act="menu-close" class="inline-flex min-h-[44px] w-full items-center justify-center rounded-lg bg-[#0F4C81] px-4 py-2.5 text-sm font-semibold text-white">Portal &amp; Masuk</a>`
  }
}

let spy = { scrolled: null, cur: null }
function updateSpy() {
  const header = $('#site-header')
  if (!header) return
  const scrolled = window.scrollY > 12
  let cur = ''
  if (isPic()) {
    cur = location.hash || '#/pic'
  } else {
    for (const n of navItems) {
      if (!n.href.startsWith('#') || n.href.startsWith('#/')) continue
      const el = document.getElementById(n.href.slice(1))
      if (el && el.getBoundingClientRect().top <= 140) cur = n.href
    }
    if (location.hash === '#/kontak') cur = '#/kontak'
  }

  if (scrolled !== spy.scrolled) {
    spy.scrolled = scrolled
    header.classList.toggle('shadow-sm', scrolled)
  }
  if (cur !== spy.cur) {
    spy.cur = cur
    $$('[data-nav]').forEach((a) => {
      const on = a.dataset.nav === cur
      a.classList.toggle('text-[#0B1F3A]', on)
      a.classList.toggle('font-semibold', on)
      a.classList.toggle('after:scale-x-100', on)
      a.classList.toggle('after:scale-x-0', !on)
    })
  }
}

/* ---------- Footer ---------- */
function drawFooter() {
  if (isPic()) {
    $('#footer').innerHTML = `
      <div class="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-4 px-6 py-8">
        ${logo(true, '#/pic', 'Muda Group')}
        <p class="text-xs text-slate-300">Portal PIC · Data internal dan rahasia Muda Group.</p>
      </div>
      <p class="border-t border-white/10 py-5 text-center text-xs text-slate-400">&copy; 2026 Muda Group. Hak cipta dilindungi.</p>`
    return
  }
  $('#footer').innerHTML = `
    <div class="mx-auto grid max-w-[1200px] gap-10 px-6 py-16 md:grid-cols-[1.5fr_1fr_1fr_1.3fr]">
      <div>
        ${logo(true, '#beranda', 'Muda Group')}
        <p class="mt-4 max-w-xs text-sm leading-relaxed text-slate-300">Adidaya dan teknologi jasa. Agensi pemasaran digital, pengelolaan media sosial, dan produksi konten terukur.</p>
        ${SOCIAL_LINKS.length ? `<div class="mt-5 flex gap-3">
          ${SOCIAL_LINKS.map((s) => `<a href="${s.href}" target="_blank" rel="noopener noreferrer" aria-label="${s.label}" class="grid size-10 place-items-center rounded-lg bg-white/10 transition hover:bg-white/20"><img loading="lazy" decoding="async" src="${A(s.icon)}" alt="" class="size-4" /></a>`).join('')}
        </div>` : ''}
      </div>
      ${footerLinks.map((c) => `
        <div>
          <h4 class="mb-4 font-display text-sm font-semibold text-white">${c.title}</h4>
          <ul class="space-y-2.5 text-sm text-slate-300">
            ${c.links.map((l) => `<li><a href="${l.href}" class="transition hover:text-white">${l.label}</a></li>`).join('')}
          </ul>
        </div>`).join('')}
      <div class="space-y-3 text-sm text-slate-300">
        <h4 class="mb-4 font-display text-sm font-semibold text-white"><a href="#/kontak" class="transition hover:text-white">Kontak</a></h4>
        <p class="flex items-center gap-2.5">${ic('Mail', 15, 'shrink-0 text-[#38BDF8]')} <span>${company.email}</span></p>
        <p class="flex items-center gap-2.5">${ic('Phone', 15, 'shrink-0 text-[#38BDF8]')} <span class="tabular-nums">${company.phone}</span></p>
        <p class="flex items-center gap-2.5">${ic('MapPin', 15, 'shrink-0 text-[#38BDF8]')} <span>Mojokerto · Surabaya · Malang</span></p>
      </div>
    </div>
    <div class="mx-auto max-w-[1200px] px-6 pb-10">
      <div class="flex flex-col gap-4 rounded-xl border border-white/15 bg-white/5 px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p class="font-display text-base font-bold text-white">Portal Mitra &amp; Tim Internal</p>
          <p class="mt-0.5 text-sm text-slate-300">Masuk atau daftar sesuai peran Anda untuk memantau laporan dan jadwal.</p>
        </div>
        <a href="#/peran" class="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-[#38BDF8] px-5 py-2.5 text-sm font-bold text-[#0B1F3A] transition hover:bg-[#7DD3FC]">Pilih Peran (Masuk / Daftar) ${ic('ArrowRight', 16)}</a>
      </div>
    </div>
    <p class="border-t border-white/10 py-5 text-center text-xs text-slate-400">&copy; 2026 Muda Group. Hak cipta dilindungi.</p>`
}
