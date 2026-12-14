/* Template setiap halaman. Interaksi ada di widgets.js */

const S = {
  faq: { cat: 'Perusahaan', q: '', open: null },
  range: '3b',
  ups: 0,
  reviewsAll: false,
}

const fieldCls = 'mt-1.5 w-full min-h-[44px] rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0F172A] outline-none transition placeholder:text-slate-400 focus:border-[#0284C7] focus:ring-2 focus:ring-[#0284C7]/20 font-normal'
const stars = (n, size = 16) => [0, 1, 2, 3, 4].map((i) => ic('Star', size, '', i < n ? 'currentColor' : 'none')).join('')

const EDITORIAL_IMAGES = {
  hero: A('hero-team-transparent.png'),
  about: '/src/assets/images/about_creative_team_1796360889479.jpg',
  fnb: '/src/assets/images/portfolio_fnb_campaign_1796360889341.jpg',
  beauty: '/src/assets/images/portfolio_beauty_campaign_1796360889667.jpg',
  studio: '/src/assets/images/portfolio_studio_production_1796360890934.jpg',
}

/* ---------- Beranda ---------- */
function mgResolveFrontImg(raw, fallback) {
  const s = String(raw || '').trim()
  if (!s) return fallback || ''
  if (typeof PortalSchema !== 'undefined' && PortalSchema.resolvePortalAssetUrl) {
    return PortalSchema.resolvePortalAssetUrl(s, fallback || '')
  }
  return (/^https?:\/\/|^data:image\//i.test(s) || s.startsWith('/')) ? s : A(s)
}

function heroSection() {
  const fc = typeof mgFrontConfig === 'function' ? mgFrontConfig() : {
    heroKicker: 'Agensi Pemasaran Digital & Teknologi',
    heroHeadline: 'Klien yang Kuat Dibangun dengan Strategi Terukur',
    heroSubtitle: 'Muda Group membantu bisnis tumbuh secara online melalui pengelolaan media sosial, produksi konten kreatif, SEO, iklan berbayar, dan pengembangan platform digital.',
    ctaPrimary: 'Mulai Booking Jasa',
    ctaSecondary: 'Lihat Portofolio',
    heroThumb: 'hero-team-transparent.png',
  }
  const marqueeList = (typeof mgMarqueeClients === 'function' ? mgMarqueeClients() : clients).filter((c) => c && c.is_active !== false && (c.src || c.logo_url))
  const renderLogoItems = (extra = false) => marqueeList.map((c) => {
    const rawSrc = c.logo_url || c.src || ''
    const src = mgResolveFrontImg(rawSrc, '')
    if (!src) return ''
    return `
      <li class="flex h-12 shrink-0 items-center justify-center px-1 sm:h-14 ${extra ? 'logo-marquee-extra' : ''}">
        <img loading="eager" decoding="async" referrerpolicy="no-referrer" src="${esc(src)}" alt="Logo ${esc(c.name)}" class="${esc(c.cls || 'h-10 sm:h-11')} w-auto max-w-[160px] object-contain opacity-100 transition-transform duration-300 hover:scale-105" />
      </li>`
  }).join('')
  const groupHtml = `${renderLogoItems(false)}${renderLogoItems(true)}`
  const heroThumbUrl = mgResolveFrontImg(fc.heroThumb, EDITORIAL_IMAGES.hero)
  return `
  <section id="beranda" class="hero-surface overflow-hidden text-white">
    <div class="mx-auto grid max-w-[1200px] items-end gap-8 px-6 pt-10 sm:pt-14 lg:grid-cols-12 lg:gap-10 lg:pt-16">
      <div class="hero-in flex flex-col justify-center pb-2 lg:col-span-6 lg:self-center lg:pb-16">
        <p class="text-xs font-semibold uppercase tracking-[0.16em] text-[#38BDF8]">${esc(fc.heroKicker)}</p>
        <h1 class="mt-4 font-display text-3xl font-bold leading-[1.1] tracking-tight text-white sm:text-5xl lg:text-[3.35rem]">
          ${esc(fc.heroHeadline)}
        </h1>
        <p class="mt-5 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
          ${esc(fc.heroSubtitle)}
        </p>
        <div class="mt-7 flex flex-wrap items-center gap-3 sm:mt-8 sm:gap-4">
          ${heroPrimaryBtn('#kontak', fc.ctaPrimary || 'Mulai Booking Jasa')}
          <a href="#portofolio" class="inline-flex min-h-[46px] items-center gap-2 whitespace-nowrap rounded-lg border border-white/25 px-5 py-3 text-sm font-semibold text-white transition hover:border-white/50 hover:bg-white/10">${esc(fc.ctaSecondary || 'Lihat Portofolio')} ${ic('ArrowRight', 16)}</a>
        </div>
      </div>
      <div class="hero-in-delay relative flex items-end justify-center lg:col-span-6">
        <div aria-hidden="true" class="pointer-events-none absolute inset-x-6 bottom-0 top-8 rounded-full bg-[radial-gradient(circle_at_50%_55%,rgba(56,189,248,0.22),transparent_68%)]"></div>
        <img src="${esc(heroThumbUrl)}" loading="eager" decoding="async" referrerpolicy="no-referrer" alt="Tim strategi dan kreatif Muda Group berkolaborasi meninjau kampanye klien" class="relative z-10 mx-auto max-h-[340px] w-auto max-w-full object-contain object-bottom drop-shadow-[0_18px_36px_rgba(2,12,27,0.45)] sm:max-h-[430px] lg:max-h-[490px]" />
      </div>
    </div>
    <div class="border-y border-slate-200 bg-white py-8 text-[#0F172A]">
      <div class="mx-auto max-w-[1200px] px-6">
        <p class="mb-5 text-center text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">Dipercaya oleh klien dan mitra kami</p>
      </div>
      <div class="logo-marquee mx-auto max-w-[1440px]" role="region" aria-label="Klien dan mitra Muda Group">
        <div class="logo-marquee-track">
          <ul class="logo-marquee-group">${groupHtml}</ul>
          <ul class="logo-marquee-group logo-marquee-group--dup" aria-hidden="true">${groupHtml}</ul>
        </div>
      </div>
    </div>
  </section>`
}

function reviewCard(r) {
  return `
  <figure class="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6">
    <div>
      <div class="flex items-center gap-1 text-amber-500" aria-label="${r.rating} dari 5 bintang">${stars(r.rating, 15)}</div>
      <blockquote class="mt-4 text-sm leading-relaxed text-slate-700">"${esc(r.text)}"</blockquote>
    </div>
    <figcaption class="mt-5 flex items-center gap-3 border-t border-slate-100 pt-4">
      <span class="grid size-9 shrink-0 place-items-center rounded-lg bg-[#EFF6FF] font-display text-sm font-bold text-[#0F4C81]">${esc(r.name[0])}</span>
      <div class="min-w-0">
        <p class="truncate text-sm font-semibold text-[#0B1F3A]">${esc(r.name)}</p>
        <p class="truncate text-xs text-slate-500">${esc(r.role)}</p>
      </div>
    </figcaption>
  </figure>`
}

function reviewGrid() {
  const shown = S.reviewsAll ? reviews : reviews.slice(0, 3)
  return `
  <div id="reviews-wrap">
    <div class="grid gap-5 md:grid-cols-3">${shown.map(reviewCard).join('')}</div>
    <div class="mt-6 text-center">
      <button type="button" data-act="reviews-toggle" class="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-[#0B1F3A] transition hover:border-[#0F4C81] hover:bg-slate-50">
        ${S.reviewsAll ? 'Tampilkan lebih ringkas' : `Lihat semua ulasan (${reviews.length})`}
      </button>
    </div>
  </div>`
}

function aboutSection() {
  const fc = typeof mgFrontConfig === 'function' ? mgFrontConfig() : { aboutTitle: 'Tentang Muda Group', aboutSubtitle: 'Menghadirkan solusi pemasaran digital, manajemen media sosial, dan teknologi bisnis yang berdampak nyata.', visi: VISI }
  const subsList = (typeof mgSubsidiaries === 'function' ? mgSubsidiaries() : subsidiaries).filter((s) => s && s.is_active !== false)
  const subCards = subsList.map((s) => {
    const isUps = String(s.name || '').toLowerCase() === 'upsociety' || s.id === 'upsociety'
    const href = isUps ? '#/upsociety' : s.href
    const linkLabel = isUps ? 'Lihat portofolio' : (s.linkLabel || (href ? 'Kunjungi situs' : ''))
    const rawLogo = s.logo || s.logo_url || ''
    const logoSrc = rawLogo ? mgResolveFrontImg(rawLogo, '') : ''
    const mark = logoSrc
      ? (s.darkBadge
          ? `<span class="beerdy-badge"><img loading="lazy" decoding="async" referrerpolicy="no-referrer" src="${esc(logoSrc)}" alt="Logo ${esc(s.name)}" /></span>`
          : `<img loading="lazy" decoding="async" referrerpolicy="no-referrer" src="${esc(logoSrc)}" alt="Logo ${esc(s.name)}" class="sub-logo ${s.logoH || 'h-6'} w-auto max-w-full object-contain" />`)
      : `<span class="sub-text font-display font-bold text-[#0B1F3A]">${esc(s.mark || s.text || (s.name || 'M').slice(0, 2).toUpperCase())}</span>`
    const safeHref = href && (href.startsWith('#') || /^https?:\/\//i.test(href)) ? href : ''
    const link = safeHref
      ? `<a href="${esc(safeHref)}" ${s.ext ? 'target="_blank" rel="noopener noreferrer"' : ''} class="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#0F4C81] hover:underline">${esc(linkLabel)} ${ic('ArrowRight', 12)}</a>`
      : ''
    return `
      <li class="sub-card flex flex-col items-center rounded-xl border border-slate-200 bg-white p-4 text-center transition hover:border-slate-300">
        <span class="sub-mark grid place-items-center">${mark}</span>
        <p class="mt-2.5 font-display text-sm font-bold text-[#0B1F3A]">${esc(s.name)}</p>
        ${s.desc ? `<p class="mt-1 text-xs leading-relaxed text-slate-600">${esc(s.desc)}</p>` : ''}
        ${link}
      </li>`
  }).join('')
  return `
  <section id="tentang" class="bg-white py-20 lg:py-24">
    <div class="mx-auto max-w-[1200px] px-6">
      ${sectionTitle(fc.aboutTitle || 'Tentang Muda Group', fc.aboutSubtitle || 'Menghadirkan solusi pemasaran digital, manajemen media sosial, dan teknologi bisnis yang berdampak nyata.', 'Profil Perusahaan')}
      <div class="grid items-start gap-12 lg:grid-cols-12">
        <div class="lg:col-span-5">
          <div class="overflow-hidden rounded-2xl border border-slate-200 bg-slate-100">
            <img loading="lazy" decoding="async" referrerpolicy="no-referrer" src="${esc(mgResolveFrontImg(fc.aboutThumb, EDITORIAL_IMAGES.about))}" alt="Tim Muda Group meninjau panduan klien dan materi produksi" class="aspect-[4/3] w-full object-cover" />
          </div>
          <div class="mt-5 rounded-xl border border-slate-200 bg-[#F8FAFC] p-6">
            <p class="text-xs font-semibold uppercase tracking-[0.12em] text-[#0284C7]">Visi Perusahaan</p>
            <p class="mt-2 text-sm leading-relaxed text-slate-700">${esc(fc.visi || VISI)}</p>
          </div>
        </div>
        <div class="lg:col-span-7">
          <div class="mb-4 flex items-baseline justify-between gap-4">
            <h3 class="font-display text-lg font-bold text-[#0B1F3A]">Anak Perusahaan &amp; Entitas</h3>
            <span class="text-xs text-slate-500">Ekosistem layanan terintegrasi</span>
          </div>
          <ul class="sub-grid">${subCards}</ul>
        </div>
      </div>
      <div class="mt-20 border-t border-slate-200 pt-16">
        <div class="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p class="text-xs font-semibold uppercase tracking-[0.14em] text-[#0284C7]">Testimoni Klien</p>
            <h3 class="mt-1 font-display text-2xl font-bold text-[#0B1F3A] sm:text-3xl">Apa Kata Mereka</h3>
          </div>
          <div class="flex items-center gap-3 text-sm text-slate-600">
            <span class="font-mono text-2xl font-bold tabular-nums text-[#0B1F3A]">4,9</span>
            <span class="flex text-amber-500" aria-hidden="true">${stars(5, 16)}</span>
            <span>dari 5,0 bintang</span>
          </div>
        </div>
        ${reviewGrid()}
      </div>
    </div>
  </section>`
}

function servicesSection() {
  const slugMap = {
    Agency: 'creative-digital-agency',
    Platform: 'digital-platform',
    Event: 'media-sosial-konten',
  }
  const primary = homeServices.slice(0, 3)
  const secondary = homeServices.slice(3)
  return `
  <section id="layanan" class="border-y border-slate-200 bg-[#F8FAFC] py-20 lg:py-24">
    <div class="mx-auto max-w-[1200px] px-6">
      ${sectionTitle('Layanan Kami', 'Pilih solusi pemasaran digital, platform, atau produksi media sesuai tahap pertumbuhan klien Anda.', 'Kapabilitas')}
      <div class="grid gap-6 lg:grid-cols-3">
        ${primary.map((s, idx) => {
          const slug = slugMap[s.title]
          return `
          <article class="flex flex-col rounded-2xl border border-slate-200 bg-white p-7 transition hover:border-slate-300">
            <div class="flex items-center justify-between">
              <span class="font-mono text-xs font-bold tabular-nums text-[#0284C7]">0${idx + 1}.</span>
              <span class="grid size-10 place-items-center rounded-lg bg-[#EFF6FF] text-[#0F4C81]">${ic(s.icon, 20)}</span>
            </div>
            <h3 class="mt-5 font-display text-xl font-bold text-[#0B1F3A]">${esc(s.title)}</h3>
            <p class="mt-2 text-sm leading-relaxed text-slate-600">${esc(s.desc)}</p>
            ${s.items ? `<ul class="mt-5 flex-1 space-y-2 border-t border-slate-100 pt-5 text-sm text-slate-700">${s.items.slice(0, 6).map((i) => `<li class="flex items-start gap-2.5">${ic('Check', 15, 'mt-0.5 shrink-0 text-[#0284C7]')}<span>${esc(i)}</span></li>`).join('')}${s.items.length > 6 ? `<li class="text-xs font-medium text-slate-500">+ ${s.items.length - 6} cakupan layanan lainnya</li>` : ''}</ul>` : ''}
            ${slug ? `<a href="#/layanan/${slug}" class="mt-6 inline-flex min-h-[40px] items-center gap-1.5 text-sm font-semibold text-[#0F4C81] hover:underline">Lihat detail layanan ${ic('ArrowRight', 14)}</a>` : ''}
          </article>`
        }).join('')}
      </div>
      <div class="mt-6 grid gap-6 md:grid-cols-3">
        ${secondary.map((s) => {
          const badge = s.logo && s.darkBadge
            ? `<span class="beerdy-badge beerdy-badge--sm"><img loading="lazy" decoding="async" referrerpolicy="no-referrer" src="${esc(mgResolveFrontImg(s.logo, ''))}" alt="Logo ${esc(s.title)}" /></span>`
            : `<span class="grid size-9 shrink-0 place-items-center rounded-lg bg-slate-100 text-[#0F4C81]">${ic(s.icon, 18)}</span>`
          return `
          <article class="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6">
            <div>
              <div class="flex items-center gap-3">
                ${badge}
                <h3 class="font-display text-base font-bold text-[#0B1F3A]">${esc(s.title)}</h3>
              </div>
              <p class="mt-3 text-sm leading-relaxed text-slate-600">${esc(s.desc)}</p>
            </div>
            ${s.href ? `<a href="${s.href}" target="_blank" rel="noopener noreferrer" class="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F4C81] hover:underline">${esc(s.linkLabel)} ${ic('ArrowRight', 12)}</a>` : ''}
          </article>`
        }).join('')}
      </div>
    </div>
  </section>`
}

function portfolioSection() {
  const mediaList = portfolioMedia.filter((m) => !!m.src)
  const cmsList = typeof mgPortfolios === 'function' ? mgPortfolios().filter((p) => p && p.is_active !== false) : []
  const showcases = cmsList.length
    ? cmsList.map((p) => {
        const clientLabel = p.client_name || p.client_brand || p.brand || ''
        const slug = String(clientLabel).toLowerCase().replace(/[^a-z0-9]+/g, '')
        const matchedBrand = brands.find((b) => b.slug === slug)
        const fallbackHref = p.href || p.external_url || (matchedBrand ? '#/portofolio/' + matchedBrand.slug : '#kontak')
        const rawImg = (!p.image_url || p.image_url === 'logos/milkypedia.jpg') ? EDITORIAL_IMAGES.fnb : p.image_url
        const imgSrc = mgResolveFrontImg(rawImg, EDITORIAL_IMAGES.fnb)
        return {
          img: imgSrc,
          title: p.title || clientLabel,
          tag: [clientLabel, p.category].filter(Boolean).join(' · '),
          desc: p.summary || '',
          metric: p.metrics_highlight || '',
          cta: matchedBrand ? 'Lihat portofolio' : 'Konsultasi serupa',
          href: fallbackHref,
        }
      })
    : [
        {
          img: EDITORIAL_IMAGES.fnb,
          title: 'Kampanye Konten & Edukasi F&B',
          tag: 'Milkypedia · Konten & Visual',
          desc: 'Menawarkan perencanaan pilar konten, produksi foto serta video pendek edukatif, dan penulisan copy untuk mendorong interaksi audiens.',
          metric: '',
          cta: 'Lihat portofolio',
          href: '#/portofolio/milkypedia',
        },
        {
          img: EDITORIAL_IMAGES.beauty,
          title: 'Identitas Visual & Tutorial Produk',
          tag: 'Nea Beauty · Branding & Kecantikan',
          desc: 'Menawarkan perancangan identitas visual klien, konten tutorial produk, ulasan terstruktur, dan penguatan kepercayaan pelanggan.',
          metric: '',
          cta: 'Lihat portofolio',
          href: '#/portofolio/neabeauty',
        },
        {
          img: EDITORIAL_IMAGES.studio,
          title: 'Produksi Video & Live Streaming Studio',
          tag: 'UPSociety Studio · Live & Video',
          desc: 'Menawarkan pengelolaan siaran live commerce, setup studio produksi profesional, host terlatih, serta laporan performa berkala.',
          metric: '',
          cta: 'Lihat layanan',
          href: '#/upsociety',
        },
      ]
  return `
  <section id="portofolio" class="bg-white py-20 lg:py-24">
    <div class="mx-auto max-w-[1200px] px-6">
      ${sectionTitle('Portofolio', 'Eksplorasi produksi kreatif, pengelolaan media sosial, dan capaian klien yang bekerja sama dengan kami.', 'Karya Pilihan')}
      <div class="grid gap-6 md:grid-cols-3">
        ${showcases.map((s) => `
          <a href="${esc(s.href)}" class="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white transition hover:border-[#0F4C81] hover:shadow-md">
            <div class="relative aspect-[16/10] overflow-hidden bg-slate-100">
              <img loading="lazy" decoding="async" referrerpolicy="no-referrer" src="${esc(s.img)}" alt="${esc(s.title)}" onerror="this.src='${EDITORIAL_IMAGES.studio}'" class="size-full object-cover transition duration-500 group-hover:scale-[1.03]" />
            </div>
            <div class="flex flex-1 flex-col justify-between p-6">
              <div>
                <p class="text-xs font-semibold uppercase tracking-wider text-[#0284C7]">${esc(s.tag)}${s.metric ? ' · ' + esc(s.metric) : ''}</p>
                <h3 class="mt-1.5 font-display text-lg font-bold leading-snug text-[#0B1F3A] group-hover:text-[#0F4C81]">${esc(s.title)}</h3>
                <p class="mt-2 text-sm leading-relaxed text-slate-600">${esc(s.desc)}</p>
              </div>
              <span class="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F4C81]">${esc(s.cta)} ${ic('ArrowRight', 13)}</span>
            </div>
          </a>`).join('')}
      </div>

      ${mediaList.length ? `
        <div class="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          ${mediaList.map((m) => `
            <figure class="overflow-hidden rounded-2xl border border-slate-200 bg-white">
              ${m.type === 'video'
                ? `<video controls preload="none" class="aspect-video w-full bg-[#0B1F3A] object-cover" src="${A(m.src)}" aria-label="${esc(m.alt)}"></video>`
                : `<img loading="lazy" decoding="async" referrerpolicy="no-referrer" src="${A(m.src)}" alt="${esc(m.alt)}" class="aspect-[4/3] w-full object-cover" />`}
            </figure>`).join('')}
        </div>` : ''}

      <div class="mt-12">
        <div class="mb-5 flex flex-wrap items-baseline justify-between gap-2">
          <h3 class="font-display text-lg font-bold text-[#0B1F3A]">Portofolio Klien</h3>
          <span class="text-xs text-slate-500">Pilih klien untuk melihat metrik &amp; grafik awareness</span>
        </div>
        <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          ${brands.map((b) => `
            <a href="#/portofolio/${b.slug}" class="group flex flex-col justify-between rounded-xl border border-slate-200 bg-[#F8FAFC] p-5 transition hover:border-[#0F4C81] hover:bg-white">
              <div>
                <div class="flex items-center justify-between gap-4">
                  <div class="grid h-12 w-28 place-items-center rounded-lg border border-slate-200 bg-white px-3 py-1.5">
                    <img loading="lazy" decoding="async" referrerpolicy="no-referrer" src="${A(b.logo)}" alt="Logo ${esc(b.name)}" class="max-h-8 w-auto object-contain" />
                  </div>
                  <span class="text-xs font-medium text-slate-500">${esc(b.handle)}</span>
                </div>
                <h4 class="mt-4 font-display text-base font-bold text-[#0B1F3A] group-hover:text-[#0F4C81]">${esc(b.name)}</h4>
                <p class="mt-0.5 text-xs text-slate-500">${esc(b.category)}</p>
                <p class="mt-2 line-clamp-2 text-sm leading-relaxed text-slate-600">${esc(b.about)}</p>
              </div>
              <span class="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#0F4C81]">Lihat data performa ${ic('ArrowRight', 13)}</span>
            </a>`).join('')}
        </div>
      </div>
    </div>
  </section>`
}

function clientFormSection() {
  return `
  <section id="kontak" class="border-t border-slate-200 bg-[#F8FAFC] py-20 lg:py-24">
    <div class="mx-auto grid max-w-[1200px] gap-12 px-6 lg:grid-cols-12">
      <div class="flex flex-col justify-between lg:col-span-5">
        <div>
          <p class="text-xs font-semibold uppercase tracking-[0.14em] text-[#0284C7]">Hubungi Kami</p>
          <h2 class="mt-2 font-display text-3xl font-bold tracking-tight text-[#0B1F3A] sm:text-4xl">Diskusikan Kebutuhan Klien Anda</h2>
          <p class="mt-4 text-base leading-relaxed text-slate-600">Ceritakan target kampanye atau kebutuhan pengelolaan media sosial bisnis Anda. Tim kami merespons dalam 1x24 jam kerja.</p>
          <dl class="mt-8 space-y-4 border-t border-slate-200 pt-6 text-sm">
            <div>
              <dt class="text-xs font-semibold uppercase tracking-wider text-slate-500">Email Resmi</dt>
              <dd class="mt-1 font-semibold text-[#0B1F3A]"><a href="mailto:${company.email}" class="hover:text-[#0F4C81] hover:underline">${company.email}</a></dd>
            </div>
            <div>
              <dt class="text-xs font-semibold uppercase tracking-wider text-slate-500">WhatsApp &amp; Telepon</dt>
              <dd class="mt-1 font-mono font-semibold tabular-nums text-[#0B1F3A]"><a href="tel:${company.wa}" class="hover:text-[#0F4C81] hover:underline">${company.phone}</a></dd>
            </div>
            <div>
              <dt class="text-xs font-semibold uppercase tracking-wider text-slate-500">Kantor Pusat</dt>
              <dd class="mt-1 text-slate-700">${company.address}</dd>
            </div>
          </dl>
          <div class="mt-6 flex flex-wrap gap-3">
            <a href="https://wa.me/${company.wa}" target="_blank" rel="noreferrer" class="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#0F4C81] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#0B3B66]">${ic('MessageCircle', 17)} Chat WhatsApp</a>
            <button type="button" data-act="wa-qr" class="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-[#0B1F3A] transition hover:border-[#0F4C81] hover:bg-slate-50">${ic('QrCode', 17)} Scan QR</button>
          </div>
        </div>
        <div class="mt-8">
          <a href="#/kontak" class="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F4C81] hover:underline">Lihat alamat cabang Surabaya &amp; Malang ${ic('ArrowRight', 14)}</a>
        </div>
      </div>
      <div class="lg:col-span-7">
        <form id="contact-form" class="relative rounded-2xl border border-slate-200 bg-white p-7 sm:p-9">
          <h3 class="font-display text-xl font-bold text-[#0B1F3A]">Formulir Klien</h3>
          <p class="mt-1 text-sm text-slate-500">Isi data singkat di bawah ini untuk menjadwalkan konsultasi.</p>
          <div class="mt-6 grid gap-4 sm:grid-cols-2">
            <label class="block text-xs font-semibold text-[#0B1F3A]">Nama Depan<input required name="first" placeholder="Budi" class="${fieldCls}" /></label>
            <label class="block text-xs font-semibold text-[#0B1F3A]">Nama Belakang<input required name="last" placeholder="Santoso" class="${fieldCls}" /></label>
          </div>
          <label class="mt-4 block text-xs font-semibold text-[#0B1F3A]">Email<input required type="email" name="email" placeholder="nama@perusahaan.com" class="${fieldCls}" /></label>
          <label class="mt-4 block text-xs font-semibold text-[#0B1F3A]">Bidang Usaha<input name="industry" placeholder="Contoh: Kuliner, Kecantikan, Pendidikan" class="${fieldCls}" /></label>
          <label class="mt-4 block text-xs font-semibold text-[#0B1F3A]">Pesan &amp; Kebutuhan<textarea name="message" rows="4" placeholder="Ceritakan target atau layanan yang Anda butuhkan..." class="${fieldCls} resize-none"></textarea></label>
          <input name="website" tabindex="-1" autocomplete="off" aria-hidden="true" class="absolute -left-[9999px] h-0 w-0 opacity-0" />
          <button type="submit" id="cf-btn" class="mt-6 inline-flex min-h-[46px] w-full items-center justify-center rounded-lg bg-[#0F4C81] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#0B3B66] disabled:opacity-60">Kirim Pesan</button>
          <div id="cf-status" aria-live="polite"></div>
        </form>
      </div>
    </div>
  </section>`
}

function homePage() {
  return heroSection() + aboutSection() + servicesSection() + portfolioSection() + clientFormSection()
}

/* ---------- FAQ ---------- */
function faqItem(f, i, open) {
  return `
  <div data-faq="${i}" class="border-b border-slate-200">
    <button type="button" data-act="faq-toggle" data-i="${i}" aria-expanded="${open}" class="group flex min-h-[56px] w-full items-center justify-between gap-6 py-4 text-left">
      <span data-faq-q class="text-base font-semibold transition-colors group-hover:text-[#0F4C81] ${open ? 'text-[#0F4C81]' : 'text-[#0B1F3A]'}">${esc(f.q)}</span>
      <span data-faq-icon class="grid size-8 shrink-0 place-items-center rounded-lg border border-slate-200 text-slate-600 transition duration-200 group-hover:border-[#0F4C81] group-hover:text-[#0F4C81] ${open ? 'rotate-180 bg-[#0F4C81] text-white border-[#0F4C81]' : ''}">${ic('ChevronDown', 16)}</span>
    </button>
    <div data-faq-panel class="grid transition-all duration-200 ease-out ${open ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}">
      <p class="overflow-hidden pr-12 text-sm leading-relaxed text-slate-600"><span class="block pb-5">${esc(f.a)}</span></p>
    </div>
  </div>`
}

function faqBody() {
  const term = S.faq.q.trim().toLowerCase()
  const list = faqs.map((f, i) => ({ f, i })).filter(({ f }) => (term ? (f.q + f.a).toLowerCase().includes(term) : f.cat === S.faq.cat))
  return `
  <div class="inline-flex flex-wrap gap-1 rounded-xl border border-slate-200 bg-slate-100 p-1" role="tablist" aria-label="Kategori FAQ">
    ${faqCategories.map((c) => `
      <button type="button" role="tab" aria-selected="${S.faq.cat === c.id && !term}" data-act="faq-cat" data-id="${c.id}" class="min-h-[40px] whitespace-nowrap rounded-lg px-4 py-2 text-xs font-semibold transition ${S.faq.cat === c.id && !term ? 'bg-white text-[#0B1F3A] shadow-sm' : 'text-slate-600 hover:text-[#0B1F3A]'}">${c.label}</button>`).join('')}
  </div>
  <div class="mt-8 rounded-2xl border border-slate-200 bg-white px-6 py-4 sm:px-8">
    <p class="border-b border-slate-200 py-3 text-xs font-medium text-slate-500">${term ? `${list.length} hasil untuk "${esc(S.faq.q)}"` : `Menampilkan ${list.length} pertanyaan umum`}</p>
    ${list.length === 0 ? '<p class="py-8 text-sm text-slate-600">Tidak ada pertanyaan yang cocok. Coba kata kunci lain atau <a href="#kontak" class="font-semibold text-[#0F4C81] underline">hubungi kami</a>.</p>' : ''}
    ${list.map(({ f, i }) => faqItem(f, i, S.faq.open === i)).join('')}
  </div>`
}

function faqPage() {
  return `
  <section class="hero-surface px-6 pb-16 pt-16 text-white">
    <div class="mx-auto max-w-4xl text-center">
      ${backLinkDark('#beranda')}
      <h1 class="font-display text-3xl font-bold tracking-tight sm:text-5xl">Pertanyaan yang Sering Diajukan</h1>
      <p class="mx-auto mt-3 max-w-2xl text-base text-slate-300">Temukan jawaban seputar layanan, paket kerja sama UMKM, korporasi, hingga skema white-label agensi.</p>
      <label class="relative mx-auto mt-7 block max-w-xl">
        <span class="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">${ic('Search', 18)}</span>
        <input id="faq-q" value="" placeholder="Cari pertanyaan atau kata kunci..." aria-label="Cari pertanyaan" class="min-h-[48px] w-full rounded-xl border border-white/15 bg-white/10 pl-11 pr-4 text-sm text-white outline-none transition placeholder:text-slate-300 focus:border-[#38BDF8] focus:bg-white/15" />
      </label>
    </div>
  </section>
  <section class="mx-auto max-w-4xl px-6 py-12">
    <div id="faq-body">${faqBody()}</div>
    <div class="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6">
      <div>
        <p class="font-display text-lg font-bold text-[#0B1F3A]">Belum menemukan jawaban yang Anda cari?</p>
        <p class="mt-0.5 text-sm text-slate-600">Tim kami siap menjelaskan skema kerja sama yang paling sesuai.</p>
      </div>
      ${gradBtn('#kontak', 'Hubungi Kami')}
    </div>
  </section>`
}

/* ---------- Detail layanan ---------- */
function serviceDetail(slug) {
  const sv = services.find((x) => x.slug === slug)
  if (!sv) return notFound('Layanan tidak ditemukan', 'Halaman yang Anda cari tidak tersedia. Silakan pilih layanan dari beranda.', '#layanan')
  const others = services.filter((x) => x.slug !== sv.slug)
  return `
  <section class="hero-surface px-6 pb-16 pt-14 text-white">
    <div class="mx-auto max-w-[1200px]">
      ${backLinkDark('#layanan')}
      <div class="grid items-center gap-10 lg:grid-cols-12">
        <div class="lg:col-span-7">
          <p class="text-xs font-semibold uppercase tracking-[0.14em] text-[#38BDF8]">Layanan Muda Group</p>
          <h1 class="mt-3 font-display text-3xl font-bold leading-tight tracking-tight sm:text-5xl">${sv.title}</h1>
          <p class="mt-4 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">${sv.intro}</p>
          <div class="mt-7 flex flex-wrap gap-3">${heroPrimaryBtn('#kontak', 'Mulai Booking Jasa')}</div>
        </div>
        <div class="lg:col-span-5">
          <div class="relative aspect-[431/205] overflow-hidden rounded-2xl border border-white/15 bg-slate-900">
            <img referrerpolicy="no-referrer" src="${A('fce45.webp')}" alt="${esc(sv.title)}" style="top:${sv.top}" class="absolute left-0 h-[377%] w-full max-w-none" />
          </div>
        </div>
      </div>
    </div>
  </section>
  <section class="mx-auto max-w-[1200px] px-6 py-14">
    <div class="grid gap-4 sm:grid-cols-2">
      <div class="rounded-xl border border-slate-200 bg-white p-6"><p class="text-xs font-semibold uppercase tracking-wider text-slate-500">Cocok Untuk</p><p class="mt-1.5 font-semibold text-[#0B1F3A]">${sv.forWho}</p></div>
      <div class="rounded-xl border border-slate-200 bg-white p-6"><p class="text-xs font-semibold uppercase tracking-wider text-slate-500">Estimasi Durasi</p><p class="mt-1.5 font-mono font-bold tabular-nums text-[#0B1F3A]">${sv.duration}</p></div>
    </div>
    <h2 class="mb-6 mt-14 font-display text-2xl font-bold text-[#0B1F3A] sm:text-3xl">Cakupan Layanan</h2>
    <div class="grid gap-5 md:grid-cols-2">
      ${sv.scope.map((c, i) => `
        <article class="rounded-xl border border-slate-200 bg-white p-6">
          <span class="font-mono text-xs font-bold tabular-nums text-[#0284C7]">0${i + 1}.</span>
          <h3 class="mt-2 font-display text-lg font-bold text-[#0B1F3A]">${c.title}</h3>
          <p class="mt-1.5 text-sm leading-relaxed text-slate-600">${c.text}</p>
        </article>`).join('')}
    </div>
    <h2 class="mb-6 mt-14 font-display text-2xl font-bold text-[#0B1F3A] sm:text-3xl">Alur Kerja</h2>
    <ol class="grid gap-4 md:grid-cols-4">
      ${sv.steps.map((st, i) => `
        <li class="rounded-xl border border-slate-200 bg-[#0B1F3A] p-6 text-white">
          <span class="font-mono text-2xl font-bold tabular-nums text-[#38BDF8]">0${i + 1}</span>
          <h3 class="mt-2 font-display text-base font-bold">${st.title}</h3>
          <p class="mt-1.5 text-sm leading-relaxed text-slate-300">${st.text}</p>
        </li>`).join('')}
    </ol>
    <h2 class="mb-6 mt-14 font-display text-2xl font-bold text-[#0B1F3A] sm:text-3xl">Hasil yang Anda Dapatkan</h2>
    <ul class="grid gap-3 sm:grid-cols-2">
      ${sv.results.map((r) => `<li class="flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-700">${ic('CheckCircle2', 18, 'mt-0.5 shrink-0 text-[#0284C7]')} <span>${r}</span></li>`).join('')}
    </ul>
    <div class="mt-14 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-[#0B1F3A] p-8 text-white">
      <div>
        <h2 class="font-display text-2xl font-bold">Siap memulai ${sv.title.toLowerCase()}?</h2>
        <p class="mt-1 text-sm text-slate-300">Ceritakan kebutuhan Anda dan tim kami akan menghubungi dalam 1x24 jam kerja.</p>
      </div>
      <div class="flex flex-wrap gap-3">
        ${heroPrimaryBtn('#kontak', 'Hubungi Kami')}
        <a href="#layanan" class="inline-flex min-h-[46px] items-center gap-2 rounded-lg border border-white/25 px-5 py-3 text-sm font-semibold transition hover:bg-white/10">${ic('ArrowLeft', 16)} Kembali ke Beranda</a>
      </div>
    </div>
    <h2 class="mb-5 mt-14 font-display text-xl font-bold text-[#0B1F3A]">Layanan Lainnya</h2>
    <div class="grid gap-4 md:grid-cols-2">
      ${others.map((o) => `
        <a href="#/layanan/${o.slug}" class="group flex items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5 transition hover:border-[#0F4C81]">
          <span><span class="block font-display text-base font-bold text-[#0B1F3A]">${o.title}</span><span class="mt-1 block text-xs text-slate-600">${o.desc.slice(0, 90)}...</span></span>
          ${ic('ArrowRight', 18, 'shrink-0 text-[#0F4C81] transition group-hover:translate-x-1')}
        </a>`).join('')}
    </div>
  </section>`
}

/* ---------- Detail portofolio ---------- */
function postCarousel() {
  const stats = [{ l: 2480, c: 142 }, { l: 3915, c: 208 }, { l: 5320, c: 317 }]
  const btn = 'grid size-10 place-items-center rounded-lg border border-slate-300 bg-white text-[#0B1F3A] transition hover:border-[#0F4C81] hover:bg-[#0F4C81] hover:text-white disabled:opacity-30 disabled:hover:bg-white disabled:hover:text-[#0B1F3A]'
  return `
  <div>
    <div class="mb-5 flex items-center justify-between">
      <h2 class="font-display text-2xl font-bold text-[#0B1F3A]">Contoh Postingan</h2>
      <div class="flex gap-2">
        <button type="button" id="post-prev" data-act="post-step" data-d="-1" disabled aria-label="Sebelumnya" class="${btn}">${ic('ChevronLeft', 20)}</button>
        <button type="button" id="post-next" data-act="post-step" data-d="1" aria-label="Berikutnya" class="${btn}">${ic('ChevronRight', 20)}</button>
      </div>
    </div>
    <div id="post-track" class="flex snap-x snap-mandatory gap-5 overflow-x-auto pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      ${postImages.map((img, i) => `
        <figure class="w-[82%] shrink-0 snap-start overflow-hidden rounded-xl border border-slate-200 bg-white sm:w-[44%] lg:w-[32%]">
          <img loading="lazy" decoding="async" referrerpolicy="no-referrer" src="${A(img)}" alt="Contoh postingan ${i + 1}" draggable="false" class="aspect-[4/5] w-full object-cover" />
          <figcaption class="flex items-center justify-between px-4 py-3 text-xs font-semibold text-[#0B1F3A]">
            <span>Postingan ${i + 1}</span>
            <span class="flex items-center gap-3 font-mono tabular-nums text-slate-600"><span class="flex items-center gap-1">${ic('Heart', 14)} ${nf.format(stats[i].l)}</span><span class="flex items-center gap-1">${ic('MessageCircle', 14)} ${stats[i].c}</span></span>
          </figcaption>
        </figure>`).join('')}
    </div>
    <div class="mt-2 flex justify-center gap-2">
      ${postImages.map((_, i) => `<button type="button" data-act="post-go" data-i="${i}" aria-label="Slide ${i + 1}" class="post-dot h-2 rounded-full transition-all ${i === 0 ? 'w-7 bg-[#0F4C81]' : 'w-2 bg-slate-300'}"></button>`).join('')}
    </div>
  </div>`
}

function portfolioBody(b) {
  const data = buildSeries(b, S.range)
  const cfg = ranges.find((x) => x.id === S.range)
  const kpis = [
    { label: 'Total Views', icon: 'Eye', key: 'views' },
    { label: 'Jangkauan (Awareness)', icon: 'Radio', key: 'reach' },
    { label: 'Kunjungan Profil', icon: 'MousePointerClick', key: 'visits' },
  ].map((k) => {
    const xs = data.map((d) => d[k.key])
    return { ...k, total: xs.reduce((a, c) => a + c, 0), pct: growthPct(xs) }
  })
  const followers = Math.round(kpis[2].total * 0.14)
  const cards = [...kpis.map((k) => ({ label: k.label, icon: k.icon, value: compact(k.total), pct: k.pct })), { label: 'Follower Baru', icon: 'UserPlus', value: compact(followers), pct: kpis[2].pct * 0.8 }]
  const funnel = [
    { label: 'Views', value: kpis[0].total },
    { label: 'Jangkauan', value: kpis[1].total },
    { label: 'Kunjungan profil', value: kpis[2].total },
    { label: 'Follower baru', value: followers },
  ]
  return `
  <div class="flex flex-wrap items-center justify-between gap-4">
    <div>
      <h2 class="font-display text-2xl font-bold text-[#0B1F3A]">Perkembangan Awareness</h2>
      <p class="mt-1 text-sm text-slate-600">Ringkasan performa Instagram ${cfg.long}.</p>
    </div>
    <div role="tablist" class="inline-flex rounded-xl border border-slate-200 bg-slate-100 p-1">
      ${ranges.map((r) => `<button type="button" role="tab" aria-selected="${S.range === r.id}" data-act="range" data-id="${r.id}" class="min-h-[38px] whitespace-nowrap rounded-lg px-4 py-1.5 text-xs font-semibold transition ${S.range === r.id ? 'bg-white text-[#0B1F3A] shadow-sm' : 'text-slate-600 hover:text-[#0B1F3A]'}">${r.label}</button>`).join('')}
    </div>
  </div>
  <div class="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
    ${cards.map((k) => `
      <div class="rounded-xl border border-slate-200 bg-white p-5">
        <div class="flex items-center justify-between text-xs font-medium text-slate-500"><span>${k.label}</span>${ic(k.icon, 16, 'text-[#0284C7]')}</div>
        <p class="mt-2 font-mono text-2xl font-bold tabular-nums text-[#0B1F3A]">${k.value}</p>
        <p class="mt-1 flex items-center gap-1 font-mono text-xs font-semibold tabular-nums text-emerald-700">${ic('TrendingUp', 13)} +${k.pct.toFixed(1)}% <span class="font-sans font-normal text-slate-500">sepanjang periode</span></p>
      </div>`).join('')}
  </div>
  <div class="mt-6 grid gap-6 lg:grid-cols-[1.5fr_1fr]">
    <div class="rounded-xl border border-slate-200 bg-white p-6">
      <h3 class="font-display text-base font-bold text-[#0B1F3A]">Views &amp; Jangkauan per ${cfg.unit}</h3>
      <div id="chart-views" class="relative mt-4 h-72"></div>
      <div class="mt-3 flex gap-5 text-xs font-semibold"><span class="flex items-center gap-2 text-[#0284C7]"><i class="size-2.5 rounded-sm bg-[#0284C7]"></i> Views</span><span class="flex items-center gap-2 text-[#0F4C81]"><i class="size-2.5 rounded-sm bg-[#0F4C81]"></i> Jangkauan</span></div>
    </div>
    <div class="rounded-xl border border-slate-200 bg-[#0B1F3A] p-6 text-white">
      <h3 class="font-display text-base font-bold">Alur Awareness</h3>
      <p class="mt-0.5 text-xs text-slate-300">Dari views hingga follower baru</p>
      <ul class="mt-6 space-y-4">
        ${funnel.map((f) => `
          <li>
            <div class="mb-1.5 flex justify-between text-xs font-semibold"><span>${f.label}</span><span class="font-mono tabular-nums">${compact(f.value)}</span></div>
            <div class="h-2.5 overflow-hidden rounded-full bg-white/15"><div class="h-full rounded-full bg-[#38BDF8] transition-all duration-500" style="width:${Math.max(4, (f.value / funnel[0].value) * 100)}%"></div></div>
          </li>`).join('')}
      </ul>
    </div>
  </div>
  <div class="mt-6 rounded-xl border border-slate-200 bg-white p-6">
    <h3 class="font-display text-base font-bold text-[#0B1F3A]">Kunjungan Profil per ${cfg.unit}</h3>
    <div id="chart-visits" class="relative mt-4 h-56"></div>
  </div>`
}

function portfolioDetail(slug) {
  const b = brands.find((x) => x.slug === slug)
  if (!b) return notFound('Klien tidak ditemukan', 'Halaman yang Anda cari tidak tersedia. Silakan pilih klien dari portofolio.', '#portofolio')
  return `
  <section class="hero-surface px-6 pb-16 pt-14 text-white">
    <div class="mx-auto max-w-[1200px]">
      ${backLinkDark('#portofolio')}
      <div class="grid items-center gap-8 lg:grid-cols-[auto_1fr]">
        <div class="grid h-36 w-52 place-items-center overflow-hidden rounded-2xl bg-white px-6 py-5">
          <img referrerpolicy="no-referrer" src="${A(b.logo)}" alt="Logo ${b.name}" class="max-h-20 w-auto max-w-[150px] object-contain" />
        </div>
        <div>
          <p class="text-xs font-semibold uppercase tracking-[0.14em] text-[#38BDF8]">Portofolio Instagram · ${b.category}</p>
          <h1 class="mt-2 font-display text-3xl font-bold sm:text-5xl">${b.name}</h1>
          <p class="mt-1 font-mono text-sm font-medium text-slate-300">${b.handle}</p>
          <p class="mt-3 max-w-2xl text-base leading-relaxed text-slate-300">${b.about}</p>
        </div>
      </div>
    </div>
  </section>
  <section class="mx-auto max-w-[1200px] px-6 py-12">
    <div id="pd-body" data-slug="${b.slug}">${portfolioBody(b)}</div>
    <div class="mt-12">${postCarousel()}</div>
    <div class="mt-12 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-7">
      <p class="font-display text-lg font-bold text-[#0B1F3A]">Ingin hasil terukur serupa untuk bisnis Anda?</p>
      <div class="flex flex-wrap gap-3">
        ${gradBtn('#kontak', 'Hubungi Kami')}
        <a href="#portofolio" class="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-[#0B1F3A] transition hover:bg-slate-50">${ic('ArrowLeft', 16)} Kembali ke Beranda</a>
      </div>
    </div>
  </section>`
}

/* ---------- UPsociety ---------- */
function upsInner() {
  const i = S.ups
  const n = upsSlides.length
  const prev = upsSlides[(i - 1 + n) % n]
  const next = upsSlides[(i + 1) % n]
  const round = 'grid size-10 place-items-center rounded-lg border border-slate-300 bg-white text-[#0B1F3A] transition hover:bg-[#0F4C81] hover:text-white lg:hidden'
  const side = 'group relative hidden h-[60%] overflow-hidden rounded-xl border border-slate-200 opacity-60 transition hover:opacity-100 lg:block'
  const full = !!document.fullscreenElement
  return `
  <div class="grid grid-cols-[auto_1fr_auto] items-center gap-3 sm:gap-5 lg:grid-cols-[1fr_5fr_1fr]">
    <button type="button" data-act="ups-step" data-d="-1" aria-label="Slide sebelumnya" class="${side}">
      <img referrerpolicy="no-referrer" src="${A(prev.src)}" alt="" class="absolute inset-0 size-full object-cover" />
      <span class="absolute inset-0 grid place-items-center bg-[#0B1F3A]/40">${ic('ChevronLeft', 36, 'text-white transition group-hover:-translate-x-1')}</span>
    </button>
    <button type="button" data-act="ups-step" data-d="-1" aria-label="Slide sebelumnya" class="${round}">${ic('ChevronLeft', 20)}</button>
    <div id="ups-stage" class="relative overflow-hidden rounded-xl border border-slate-200 bg-white">
      <img referrerpolicy="no-referrer" src="${A(upsSlides[i].src)}" alt="Slide ${i + 1}: ${upsSlides[i].title}" draggable="false" class="aspect-video w-full select-none object-cover" />
      <button type="button" data-act="ups-full" aria-label="Layar penuh" class="absolute bottom-3 right-3 grid size-10 place-items-center rounded-lg bg-[#0B1F3A]/80 text-white transition hover:bg-[#0F4C81]">${ic(full ? 'Minimize2' : 'Maximize2', 16)}</button>
      <div class="absolute inset-x-0 bottom-0 h-1 bg-slate-200"><div class="h-full bg-[#0284C7] transition-all duration-300" style="width:${((i + 1) / n) * 100}%"></div></div>
    </div>
    <button type="button" data-act="ups-step" data-d="1" aria-label="Slide berikutnya" class="${side}">
      <img referrerpolicy="no-referrer" src="${A(next.src)}" alt="" class="absolute inset-0 size-full object-cover" />
      <span class="absolute inset-0 grid place-items-center bg-[#0B1F3A]/40">${ic('ChevronRight', 36, 'text-white transition group-hover:translate-x-1')}</span>
    </button>
    <button type="button" data-act="ups-step" data-d="1" aria-label="Slide berikutnya" class="${round}">${ic('ChevronRight', 20)}</button>
  </div>
  <div class="mt-5 flex gap-2.5 overflow-x-auto pb-2 [scrollbar-width:thin]">
    ${upsSlides.map((sl, k) => `
      <button type="button" data-act="ups-go" data-i="${k}" aria-label="Ke slide ${k + 1}: ${sl.title}" class="relative w-28 shrink-0 overflow-hidden rounded-lg border-2 transition ${k === i ? 'border-[#0F4C81]' : 'border-transparent opacity-60 hover:opacity-100'}">
        <img loading="lazy" decoding="async" referrerpolicy="no-referrer" src="${A(sl.src)}" alt="" class="aspect-video w-full object-cover" />
        <span class="absolute left-1 top-1 rounded bg-[#0B1F3A]/85 px-1.5 font-mono text-[10px] font-bold text-white">${k + 1}</span>
      </button>`).join('')}
  </div>`
}

function upsocietyPage() {
  const n = upsSlides.length
  return `
  <section class="hero-surface px-6 pb-16 pt-14 text-white">
    <div class="mx-auto max-w-[1200px]">
      ${backLinkDark('#tentang')}
      <div class="grid items-center gap-8 lg:grid-cols-[auto_1fr]">
        <div class="grid h-24 w-full max-w-[260px] place-items-center rounded-xl bg-white px-5"><img referrerpolicy="no-referrer" src="${A('brand/logo-upsociety.png')}" alt="Logo upsociety" class="h-10 w-auto object-contain" /></div>
        <div>
          <p class="text-xs font-semibold uppercase tracking-[0.14em] text-[#38BDF8]">Anak Perusahaan Muda Group</p>
          <h1 class="mt-2 font-display text-3xl font-bold sm:text-5xl">Social Media Specialist</h1>
          <p class="mt-3 max-w-2xl text-base leading-relaxed text-slate-300">Pengelolaan dan pengembangan media sosial untuk brand, perusahaan, dan kreator agar membangun citra positif, meningkatkan interaksi audiens, dan mencapai target pemasaran.</p>
          <p class="mt-4 text-xs font-medium text-slate-300">Sektor yang ditangani: ${upsSectors.join(' · ')}</p>
          <div class="mt-7 flex flex-wrap gap-3">
            <a href="#/klien" class="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-white/25 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10">Masuk sebagai Klien</a>
          </div>
        </div>
      </div>
    </div>
  </section>
  <section class="mx-auto max-w-[1200px] px-6 py-14">
    <div class="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h2 class="font-display text-2xl font-bold text-[#0B1F3A] sm:text-3xl">Portofolio UPSociety 2025</h2>
        <p class="mt-1 text-sm text-slate-600">Navigasi slide menggunakan panah, thumbnail, swipe, atau tombol keyboard kiri dan kanan.</p>
      </div>
      <span id="ups-counter" class="font-mono text-xs font-semibold tabular-nums text-slate-600">Slide ${S.ups + 1} / ${n} · ${upsSlides[S.ups].title}</span>
    </div>
    <div id="ups-box" class="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6"><div id="ups-inner">${upsInner()}</div></div>

    <div class="mt-16 text-center">
      <p class="text-xs font-semibold uppercase tracking-[0.14em] text-[#0284C7]">Paket Layanan</p>
      <h2 class="mt-2 font-display text-2xl font-bold text-[#0B1F3A] sm:text-3xl">Gratis Trial 1 Bulan Pertama</h2>
      <p class="mx-auto mt-2 max-w-xl text-sm text-slate-600">Untuk seluruh pelaku usaha, tanpa syarat dan ketentuan. Harga flat per bulan.</p>
    </div>
    <div class="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
      ${upsPlans.map((pl) => `
        <article class="flex flex-col rounded-2xl border p-6 ${pl.hot ? 'border-[#0B1F3A] bg-[#0B1F3A] text-white' : 'border-slate-200 bg-white text-[#0F172A]'}">
          <div class="flex items-baseline justify-between gap-2">
            <h3 class="font-display text-lg font-bold">${pl.name}</h3>
            ${pl.hot ? '<span class="text-xs font-semibold text-[#38BDF8]">Direkomendasikan</span>' : ''}
          </div>
          <p class="mt-3 text-xs ${pl.hot ? 'text-slate-300' : 'text-slate-500'}">Mulai dari</p>
          <p class="font-mono text-2xl font-bold tabular-nums ${pl.hot ? 'text-[#38BDF8]' : 'text-[#0F4C81]'}">${pl.price}</p>
          <ul class="mt-5 flex-1 space-y-2.5 border-t ${pl.hot ? 'border-white/15' : 'border-slate-100'} pt-5 text-sm">
            ${pl.items.map((it) => `<li class="flex items-start gap-2">${ic('Check', 15, `mt-0.5 shrink-0 ${pl.hot ? 'text-[#38BDF8]' : 'text-[#0284C7]'}`)} <span>${it}</span></li>`).join('')}
          </ul>
          <a href="#kontak" class="mt-6 inline-flex min-h-[42px] items-center justify-center rounded-lg text-sm font-semibold transition ${pl.hot ? 'bg-[#38BDF8] text-[#0B1F3A] hover:bg-[#7DD3FC]' : 'bg-[#0F4C81] text-white hover:bg-[#0B3B66]'}">Pilih Paket</a>
        </article>`).join('')}
    </div>
    <div class="mt-14 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-7">
      <p class="font-display text-lg font-bold text-[#0B1F3A]">Siap mengembangkan media sosial klien Anda?</p>
      <div class="flex flex-wrap gap-3">
        ${gradBtn('#kontak', 'Hubungi Kami')}
        <a href="#tentang" class="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-[#0B1F3A] transition hover:bg-slate-50">${ic('ArrowLeft', 16)} Kembali ke Beranda</a>
      </div>
    </div>
  </section>`
}

/* ---------- Kontak ---------- */
const contactRow = (icon, label, value, copy, href = '') => `
  <div class="flex items-start gap-4 rounded-xl border border-slate-200 bg-white p-5">
    <span class="grid size-10 shrink-0 place-items-center rounded-lg bg-[#EFF6FF] text-[#0F4C81]">${ic(icon, 18)}</span>
    <div class="min-w-0 flex-1">
      <p class="text-xs font-semibold uppercase tracking-wider text-slate-500">${label}</p>
      ${href ? `<a href="${href}" class="mt-1 block text-sm font-semibold text-[#0B1F3A] hover:text-[#0F4C81] hover:underline" style="overflow-wrap:anywhere">${value}</a>` : `<p class="mt-1 text-sm font-semibold text-[#0B1F3A]" style="overflow-wrap:anywhere">${value}</p>`}
    </div>
    <button type="button" data-act="copy" data-v="${esc(copy)}" class="min-h-[36px] rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-[#0B1F3A] transition hover:border-[#0F4C81] hover:bg-white">Salin</button>
  </div>`

function contactPage() {
  return `
  <section class="hero-surface px-6 pb-16 pt-14 text-white">
    <div class="mx-auto grid max-w-[1200px] items-center gap-10 lg:grid-cols-12">
      <div class="lg:col-span-6">
        ${backLinkDark('#beranda')}
        <p class="text-xs font-semibold uppercase tracking-[0.14em] text-[#38BDF8]">Kontak &amp; Profil</p>
        <h1 class="mt-2 font-display text-3xl font-bold leading-tight sm:text-5xl">Mari Berdiskusi Tentang Pertumbuhan Klien Anda</h1>
        <p class="mt-4 max-w-lg text-base leading-relaxed text-slate-300">Punya rencana kampanye atau ingin konsultasi? Hubungi tim Muda Group melalui kanal resmi di bawah ini. Kami membalas dalam 1x24 jam kerja.</p>
        <div class="mt-7 flex flex-wrap gap-3">
          <a href="https://wa.me/${company.wa}" target="_blank" rel="noreferrer" class="inline-flex min-h-[46px] items-center gap-2 rounded-lg bg-[#38BDF8] px-5 py-3 text-sm font-bold text-[#0B1F3A] transition hover:bg-[#7DD3FC]">${ic('MessageCircle', 18)} Chat WhatsApp</a>
          <button type="button" data-act="wa-qr" class="inline-flex min-h-[46px] items-center gap-2 rounded-lg border border-white/25 bg-white/10 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/20">${ic('QrCode', 18)} Scan QR</button>
        </div>
      </div>
      <div class="lg:col-span-6">
        <img referrerpolicy="no-referrer" src="${A('contact/1766066014237-00645c74e9c6.jpg')}" alt="Staf layanan pelanggan Muda Group" class="aspect-[4/3] w-full rounded-2xl border border-white/15 object-cover" />
      </div>
    </div>
  </section>
  <section class="mx-auto max-w-[1200px] px-6 py-16">
    <div class="grid min-w-0 grid-cols-1 gap-4 md:grid-cols-2">
      ${contactRow('MapPin', 'Alamat kantor pusat', company.address, company.address)}
      ${company.offices.map((o) => contactRow('MapPin', 'Cabang / sub area', o, o)).join('')}
      ${contactRow('Phone', 'Telepon / WhatsApp', company.phone, company.phone, `tel:${company.wa}`)}
      ${contactRow('Mail', 'Email', company.email, company.email, `mailto:${company.email}`)}
    </div>
    <div class="mt-16 grid items-center gap-10 lg:grid-cols-2">
      <img referrerpolicy="no-referrer" src="${A('contact/1758518727734-98f0a55983b6.jpg')}" alt="Tim Muda Group berdiskusi di kantor" loading="lazy" class="aspect-[16/10] w-full rounded-2xl border border-slate-200 object-cover" />
      <div>
        <p class="text-xs font-semibold uppercase tracking-[0.14em] text-[#0284C7]">Profil Perusahaan</p>
        <h2 class="mt-2 font-display text-2xl font-bold text-[#0B1F3A] sm:text-3xl">Muda Group</h2>
        <p class="mt-3 text-sm leading-relaxed text-slate-600">Muda Group adalah agensi pemasaran digital yang membantu klien tumbuh melalui media sosial, pembuatan konten, iklan berbayar, dan strategi kreatif. Kami menaungi beberapa entitas, termasuk UPSociety sebagai spesialis pengelolaan media sosial.</p>
        <div class="mt-5 rounded-xl border border-slate-200 bg-white p-5">
          <p class="font-display text-sm font-bold text-[#0B1F3A]">Visi</p>
          <p class="mt-1 text-sm leading-relaxed text-slate-600">${VISI}</p>
        </div>
      </div>
    </div>
    <div class="mt-16 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-[#0B1F3A] p-8 text-white">
      <p class="font-display text-lg font-bold">Sudah siap memulai kerja sama?</p>
      <div class="flex flex-wrap gap-3">
        ${heroPrimaryBtn('#kontak', 'Isi Formulir Klien')}
        <a href="#beranda" class="inline-flex min-h-[46px] items-center gap-2 rounded-lg border border-white/25 px-5 py-3 text-sm font-semibold transition hover:bg-white/10">${ic('ArrowLeft', 16)} Kembali ke Beranda</a>
      </div>
    </div>
  </section>`
}

/* ---------- Daftar & Masuk ---------- */
const authInput = 'w-full min-h-[44px] rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0F172A] outline-none transition placeholder:text-slate-400 focus:border-[#0284C7] focus:ring-2 focus:ring-[#0284C7]/20'

const authField = (label, id, control, hint = '') => `
  <div>
    <label for="${id}" class="mb-1.5 block text-xs font-semibold text-[#0B1F3A]">${label}</label>
    ${control}
    <p data-err="${id}" role="alert" class="mt-1 text-xs font-medium text-red-600">${hint ? `<span class="font-normal text-slate-500">${hint}</span>` : ''}</p>
  </div>`

const textInput = (id, attrs = '') => `<input id="${id}" name="${id}" class="${authInput}" ${attrs} />`

const pwInput = (id, autocomplete) => `
  <div class="relative">
    <input id="${id}" name="${id}" type="password" autocomplete="${autocomplete}" placeholder="Minimal 8 karakter" class="${authInput} pr-11" />
    <button type="button" data-act="pw-toggle" aria-label="Tampilkan kata sandi" class="absolute right-2.5 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-md text-slate-500 hover:bg-slate-100 hover:text-[#0F4C81]">${ic('Eye', 16)}</button>
  </div>`

const authShell = (title, sub, body) => `
  <section class="min-h-[calc(100vh-64px)] bg-[#F8FAFC] px-6 py-12 sm:py-16">
    <div class="mx-auto max-w-lg">
      <div class="rounded-2xl border border-slate-200 bg-white p-7 sm:p-9">
        <h1 class="font-display text-2xl font-bold text-[#0B1F3A] sm:text-3xl">${title}</h1>
        <p class="mt-1.5 text-sm leading-relaxed text-slate-600">${sub}</p>
        <div class="mt-6">${body}</div>
      </div>
    </div>
  </section>`

const authSubmit = (label) => `<button id="auth-btn" class="min-h-[44px] w-full rounded-lg bg-[#0F4C81] py-2.5 text-sm font-semibold text-white transition hover:bg-[#0B3B66] disabled:opacity-60">${label}</button>`

const roleTabs = (base, role) => `
  <div role="tablist" aria-label="Pilih jenis akun" class="mb-6 grid grid-cols-2 rounded-xl border border-slate-200 bg-slate-100 p-1 text-xs font-semibold">
    ${[['user', 'Klien / User', 'User', `#/${base}`], ['pic', 'PIC / Pimpinan', 'Briefcase', `#/${base}/pic`]].map(([id, label, icon, href]) => `
      <a role="tab" aria-selected="${role === id}" href="${href}" class="flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-center transition ${role === id ? 'bg-white text-[#0B1F3A] shadow-sm' : 'text-slate-600 hover:text-[#0B1F3A]'}">${ic(icon, 14)} ${label}</a>`).join('')}
  </div>`

const agreeField = (text) => `
  <div>
    <label class="flex cursor-pointer items-start gap-2.5 text-xs leading-relaxed text-slate-600">
      <input type="checkbox" name="agree" class="mt-0.5 size-4 rounded border-slate-300 accent-[#0F4C81]" />
      <span>${text}</span>
    </label>
    <p data-err="agree" role="alert" class="mt-1 text-xs font-medium text-red-600"></p>
  </div>`

function registerPage() {
  return authShell('Daftar Akun Klien', 'Buat akun klien untuk masuk ke dasbor klien Anda.', `
    <form id="register-form" data-role="user" novalidate class="space-y-4">
      ${authField('Nama lengkap', 'name', textInput('name', 'autocomplete="name" placeholder="Nama sesuai identitas"'))}
      <div class="grid gap-4 sm:grid-cols-2">
        ${authField('Email', 'email', textInput('email', 'type="email" autocomplete="email" placeholder="nama@email.com"'))}
        ${authField('Nomor HP', 'phone', textInput('phone', 'type="tel" autocomplete="tel" placeholder="0812xxxxxxxx"'))}
      </div>
      <div class="grid gap-4 sm:grid-cols-2">
        ${authField('Kata sandi', 'pw', pwInput('pw', 'new-password'))}
        ${authField('Ulangi kata sandi', 'pw2', pwInput('pw2', 'new-password'))}
      </div>
      ${agreeField('Saya menyetujui syarat dan ketentuan serta kebijakan privasi Muda Group.')}
      ${authSubmit('Daftar')}
      <p class="text-center text-xs text-slate-600">Sudah punya akun? <a href="#/masuk" class="font-semibold text-[#0F4C81] hover:underline">Masuk</a></p>
    </form>
    <button type="button" data-act="back-confirm" class="mt-5 flex min-h-[42px] w-full items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white py-2.5 text-xs font-semibold text-[#0B1F3A] transition hover:bg-slate-50">${ic('ArrowLeft', 15)} Kembali ke Beranda</button>`)
}

function loginPage(role = 'user') {
  const pic = role === 'pic'
  const identField = pic
    ? authField('Email atau Username', 'ident', textInput('ident', 'autocomplete="username" placeholder="mis. ariqoh@direktur.id atau ariqoh@direktur"'))
    : authField('Email', 'ident', textInput('ident', 'type="email" autocomplete="email" placeholder="nama@email.com"'))
  return authShell(pic ? 'Masuk Portal PIC' : 'Masuk', pic ? 'Khusus pimpinan dan penanggung jawab (PIC) Muda Group. Gunakan email atau username dan kata sandi.' : 'Masuk dengan email dan kata sandi Anda.', `
    ${roleTabs('masuk', role)}
    <form id="login-form" data-role="${role}" novalidate class="space-y-4">
      ${identField}
      ${authField('Kata sandi', 'pw', pwInput('pw', 'current-password'))}
      <p id="login-error" role="alert" class="hidden rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-700"></p>
      ${authSubmit(pic ? 'Masuk ke Portal PIC' : 'Masuk')}
      ${pic
        ? '<p class="text-center text-xs text-slate-500">Akun PIC dikelola secara internal oleh Direktur Muda Group.</p>'
        : '<p class="text-center text-xs text-slate-600">Belum punya akun? <a href="#/daftar" class="font-semibold text-[#0F4C81] hover:underline">Daftar</a></p>'}
    </form>
    <a href="#beranda" class="mt-5 flex min-h-[42px] w-full items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white py-2.5 text-xs font-semibold text-[#0B1F3A] transition hover:bg-slate-50">${ic('ArrowLeft', 15)} Kembali ke Beranda</a>`)
}

function waQrModal() {
  return `
  <div id="wa-qr-modal" class="fixed inset-0 z-50 grid place-items-center bg-slate-950/60 p-6 backdrop-blur-xs" data-act="wa-qr-bg">
    <div role="dialog" aria-modal="true" aria-labelledby="waqr-title" class="w-full max-w-sm animate-[fadeUp_.2s_ease-out] rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-xl">
      <div class="flex items-start justify-between gap-3">
        <div class="text-left">
          <p class="text-xs font-semibold uppercase tracking-wider text-[#0284C7]">WhatsApp Resmi</p>
          <h2 id="waqr-title" class="font-display text-xl font-bold text-[#0B1F3A]">Scan QR WhatsApp</h2>
        </div>
        <button type="button" data-act="wa-qr-close" aria-label="Tutup" class="grid size-9 place-items-center rounded-lg border border-slate-200 text-slate-600 transition hover:bg-slate-100 hover:text-[#0B1F3A]">${ic('X', 18)}</button>
      </div>
      <div class="mt-5 flex justify-center">
        <img src="/api/wa-qr" alt="QR Code WhatsApp ${esc(company.phone)}" width="208" height="208" class="size-52 rounded-xl border border-slate-200 bg-white p-2" />
      </div>
      <p class="mt-4 font-mono text-sm font-bold tabular-nums text-[#0B1F3A]">${esc(company.phone)}</p>
      <p class="mt-1 text-xs leading-relaxed text-slate-600">Pindai QR di atas menggunakan kamera atau aplikasi WhatsApp untuk terhubung langsung ke tim Muda Group.</p>
      <div class="mt-5 grid grid-cols-2 gap-3">
        <button type="button" id="wa-qr-close-btn" data-act="wa-qr-close" class="min-h-[42px] rounded-lg border border-slate-300 bg-white py-2 text-sm font-semibold text-[#0B1F3A] transition hover:bg-slate-50">Tutup</button>
        <a href="https://wa.me/${company.wa}" target="_blank" rel="noreferrer" class="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-lg bg-[#0F4C81] py-2 text-sm font-semibold text-white transition hover:bg-[#0B3B66]">${ic('MessageCircle', 16)} Buka Chat</a>
      </div>
    </div>
  </div>`
}

function confirmModal() {
  return `
  <div id="confirm-modal" class="fixed inset-0 z-50 grid place-items-center bg-slate-950/60 p-6 backdrop-blur-xs" data-act="confirm-no-bg">
    <div role="alertdialog" aria-modal="true" aria-labelledby="cb-title" class="w-full max-w-sm animate-[fadeUp_.2s_ease-out] rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-xl">
      <h2 id="cb-title" class="font-display text-xl font-bold text-[#0B1F3A]">Yakin ingin kembali?</h2>
      <p class="mt-2 text-sm text-slate-600">Data yang sudah Anda isi di formulir pendaftaran tidak akan tersimpan.</p>
      <div class="mt-6 grid grid-cols-2 gap-3">
        <button type="button" id="confirm-no" data-act="confirm-no" class="min-h-[42px] rounded-lg border border-slate-300 bg-white py-2 text-sm font-semibold text-[#0B1F3A] transition hover:bg-slate-50">Tidak</button>
        <button type="button" data-act="confirm-yes" class="min-h-[42px] rounded-lg bg-[#0F4C81] py-2 text-sm font-semibold text-white transition hover:bg-[#0B3B66]">Iya, kembali</button>
      </div>
    </div>
  </div>`
}
