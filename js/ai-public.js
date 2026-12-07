/* =========================================================
   Asisten AI Website Muda Group (Halaman Publik & Pilihan Peran)
   Tersembunyi otomatis saat masuk ke Dashboard Portal (.tp-mode),
   karena di dalam dashboard digantikan oleh #tp-help (Panduan PIC).
   ========================================================= */
;(function () {
  const PUBLIC_CHIPS = [
    'Layanan apa saja di Muda Group?',
    'Info gratis trial & paket UPSociety',
    'Cara masuk dashboard PIC & Klien',
    'Cara konsultasi & booking jasa',
  ]
  const ALLOWED_HASHES = ['#kontak', '#/daftar', '#/peran', '#/upsociety', '#layanan', '#portofolio', '#/faq']
  const state = { open: false, loading: false, msgs: [] }

  function fmtText(raw) {
    return esc(String(raw || ''))
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/\n{2,}/g, '<br><br>')
      .replace(/\n/g, '<br>')
  }

  function mount() {
    if ($('#mg-ai-wrap')) return
    const wrap = document.createElement('div')
    wrap.id = 'mg-ai-wrap'
    wrap.className = 'mg-ai-wrap'
    wrap.innerHTML = `<button type="button" id="mg-ai-btn" class="mg-ai-fab" aria-expanded="false" aria-controls="mg-ai-panel">${ic('Sparkles', 19)}<span>Asisten AI</span></button>
      <section id="mg-ai-panel" class="mg-ai-panel" role="dialog" aria-modal="false" aria-label="Asisten AI Muda Group" hidden></section>`
    document.body.appendChild(wrap)
  }

  function renderPanel() {
    const p = $('#mg-ai-panel')
    if (!p) return
    const msgsHtml = state.msgs.map((m) => {
      if (m.who === 'me') return `<div class="tp-msg-b tp-msg-b--me">${esc(m.text)}</div>`
      if (m.who === 'err') return `<div class="tp-msg-b tp-msg-b--err">${esc(m.text)}</div>`
      const links = (m.links || [])
        .filter((l) => l && ALLOWED_HASHES.includes(l.hash))
        .slice(0, 2)
        .map((l) => `<button type="button" class="tp-ai-act" data-mg-go="${esc(l.hash)}">${ic('ArrowRight', 14)} ${esc(l.label || l.hash)}</button>`)
        .join('')
      return `<div class="tp-msg-b tp-msg-b--bot"><div>${fmtText(m.text)}</div>${links ? `<div class="tp-ai-acts">${links}</div>` : ''}</div>`
    }).join('')
    const loadingHtml = state.loading ? `<div class="tp-msg-b tp-msg-b--bot tp-msg-b--loading">${ic('Loader2', 15, 'animate-spin')} <span>Menyiapkan jawaban...</span></div>` : ''

    p.innerHTML = `
      <header class="tp-help-h">
        <strong>${ic('Sparkles', 18)} Asisten AI Muda Group</strong>
        <div style="display:flex;align-items:center;gap:.25rem">
          ${state.msgs.length ? '<button type="button" class="tp-ai-clear-h" data-mg-clear="1">Reset</button>' : ''}
          <button type="button" class="tp-x-sm" data-mg-close="1" aria-label="Tutup asisten AI">${ic('X', 18)}</button>
        </div>
      </header>
      <div class="tp-help-body" id="mg-ai-body">
        <div class="tp-chips">
          ${PUBLIC_CHIPS.map((q) => `<button type="button" class="tp-chip-btn" data-mg-ask="${esc(q)}" ${state.loading ? 'disabled' : ''}>${esc(q)}</button>`).join('')}
        </div>
        <div class="tp-msgs" aria-live="polite">
          ${msgsHtml || '<p class="tp-hint">Halo! Tanyakan tentang layanan Muda Group, paket UPSociety, portofolio, atau cara mengakses portal PIC &amp; Klien.</p>'}
          ${loadingHtml}
        </div>
        <form id="mg-ai-form" class="tp-ask">
          <label for="mg-ai-in" class="tp-sr">Pertanyaan untuk Asisten AI</label>
          <input id="mg-ai-in" name="q" class="tp-input" placeholder="Tulis pertanyaan Anda..." ${state.loading ? 'disabled' : ''} required />
          <button type="submit" class="tp-btn tp-btn--primary tp-btn--sm" ${state.loading ? 'disabled' : ''}>${state.loading ? '...' : 'Kirim'}</button>
        </form>
      </div>`
    const b = $('#mg-ai-body')
    if (b) b.scrollTop = b.scrollHeight
  }

  function toggle(force) {
    state.open = typeof force === 'boolean' ? force : !state.open
    const p = $('#mg-ai-panel')
    const btn = $('#mg-ai-btn')
    if (!p || !btn) return
    p.hidden = !state.open
    btn.setAttribute('aria-expanded', String(state.open))
    if (state.open) {
      renderPanel()
      const inp = $('#mg-ai-in')
      if (inp) inp.focus()
    }
  }

  async function ask(q) {
    const query = String(q || '').trim()
    if (!query || state.loading) return
    if (!state.open) toggle(true)
    state.msgs.push({ who: 'me', text: query })
    state.msgs = state.msgs.slice(-10)
    state.loading = true
    renderPanel()

    try {
      const history = state.msgs.filter((m) => m.who === 'me' || m.who === 'bot')
      const res = await fetch('/api/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'public',
          messages: history,
          context: { route: location.hash || '#beranda' },
        }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        state.msgs.push({ who: 'err', text: data.error || 'Terjadi gangguan pada layanan AI. Silakan coba lagi.' })
      } else {
        state.msgs.push({
          who: 'bot',
          text: data.answer || 'Maaf, belum ada respons dari asisten.',
          links: Array.isArray(data.suggestedLinks) ? data.suggestedLinks : [],
        })
      }
    } catch {
      state.msgs.push({ who: 'err', text: 'Gagal terhubung ke server AI. Periksa koneksi lalu coba lagi.' })
    } finally {
      state.loading = false
      state.msgs = state.msgs.slice(-10)
      renderPanel()
    }
  }

  document.addEventListener('click', (e) => {
    const t = e.target
    if (!(t instanceof Element)) return
    if (t.closest('#mg-ai-btn')) { toggle(); return }
    if (t.closest('[data-mg-close]')) { toggle(false); return }
    if (t.closest('[data-mg-clear]')) { state.msgs = []; renderPanel(); return }
    const chip = t.closest('[data-mg-ask]')
    if (chip) { ask(chip.dataset.mgAsk); return }
    const go = t.closest('[data-mg-go]')
    if (go) {
      const hash = go.dataset.mgGo
      toggle(false)
      if (/^#[A-Za-z][\w-]*$/.test(hash)) {
        const el = document.getElementById(hash.slice(1))
        if (el) { el.scrollIntoView({ behavior: smooth, block: 'start' }); history.pushState(null, '', hash); return }
      }
      location.hash = hash
      return
    }
    if (state.open) {
      const wrap = $('#mg-ai-wrap')
      if (wrap && !wrap.contains(t)) toggle(false)
    }
  })

  document.addEventListener('submit', (e) => {
    const f = e.target
    if (!(f instanceof HTMLFormElement) || f.id !== 'mg-ai-form') return
    e.preventDefault()
    const q = String(f.elements.q.value || '').trim()
    if (q) ask(q)
  })

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && state.open) toggle(false)
  })

  mount()
})()
