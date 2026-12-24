// Changement jour / nuit : la nuit tombe avec des étoiles filantes, le jour se lève avec des confettis dorés.
(() => {
  const html = document.documentElement
  const reduit = matchMedia('(prefers-reduced-motion: reduce)')
  let avant = html.dataset.theme
  let enCours = null

  const toile = () => {
    if (enCours) enCours.remove()
    const c = document.createElement('canvas')
    c.className = 'effet-theme'
    c.setAttribute('aria-hidden', 'true')
    const dpr = Math.min(devicePixelRatio || 1, 2)
    c.width = innerWidth * dpr; c.height = innerHeight * dpr
    document.body.appendChild(c)
    const ctx = c.getContext('2d'); ctx.scale(dpr, dpr)
    enCours = c
    return [c, ctx]
  }
  const origine = () => {
    const l = document.querySelector('.veilleuse-lampe')
    if (!l) return { x: innerWidth - 80, y: 40 }
    const r = l.getBoundingClientRect()
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 }
  }
  const jouer = (duree, dessiner) => {
    const [c, ctx] = toile()
    const t0 = performance.now()
    const image = (t) => {
      const e = (t - t0) / 1000
      ctx.clearRect(0, 0, innerWidth, innerHeight)
      if (e > duree || !c.isConnected) { c.remove(); if (enCours === c) enCours = null; return }
      dessiner(ctx, e)
      requestAnimationFrame(image)
    }
    requestAnimationFrame(image)
  }

  // Nuit : un ciel d'étoiles qui s'allument puis trois étoiles filantes
  const nuit = () => {
    const W = innerWidth, H = innerHeight
    const etoiles = Array.from({ length: Math.round(W * H / 9000) }, () => ({ x: Math.random() * W, y: Math.random() * H * 0.8, r: Math.random() < 0.12 ? 1.6 : 0.5 + Math.random() * 0.9, t: Math.random() * 0.7 }))
    const filantes = [0.15, 0.55, 0.95].map((d, i) => ({ d, x0: W * (0.15 + i * 0.3), y0: -40, dx: W * 0.45, dy: H * 0.55 }))
    jouer(2.6, (ctx, e) => {
      const fond = e < 2 ? 1 : 1 - (e - 2) / 0.6
      for (const s of etoiles) {
        const a = Math.max(0, Math.min(1, (e - s.t) * 3)) * fond * (0.55 + 0.45 * Math.sin(e * 6 + s.x))
        ctx.globalAlpha = a; ctx.fillStyle = '#fdf3d6'
        ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, 7); ctx.fill()
      }
      for (const f of filantes) {
        const p = (e - f.d) / 0.9
        if (p < 0 || p > 1) continue
        const k = 1 - Math.pow(1 - p, 3)
        const x = f.x0 + f.dx * k, y = f.y0 + f.dy * k
        const lg = 320 * (1 - p * 0.5)
        const ang = Math.atan2(f.dy, f.dx)
        const g = ctx.createLinearGradient(x, y, x - Math.cos(ang) * lg, y - Math.sin(ang) * lg)
        g.addColorStop(0, 'rgba(255,246,214,1)'); g.addColorStop(1, 'rgba(230,189,88,0)')
        ctx.globalAlpha = 1 - Math.max(0, p - 0.75) * 4
        ctx.strokeStyle = g; ctx.lineWidth = 3.2; ctx.lineCap = 'round'
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - Math.cos(ang) * lg, y - Math.sin(ang) * lg); ctx.stroke()
        ctx.fillStyle = '#fffaf0'; ctx.beginPath(); ctx.arc(x, y, 2.6, 0, 7); ctx.fill()
      }
      ctx.globalAlpha = 1
    })
  }

  // Jour : une gerbe de confettis dorés, champagne et ivoire, partie de la lampe
  const jour = () => {
    const o = origine()
    const couleurs = ['#e6bd58', '#c9962f', '#f6dc8e', '#fff3d1', '#b8832a', '#ffffff', '#e9b8a0']
    const morceaux = Array.from({ length: Math.min(180, Math.round(innerWidth / 7)) }, () => {
      const a = Math.PI * (0.55 + Math.random() * 0.6) // vers le bas et la gauche
      const v = 6 + Math.random() * 11
      return { x: o.x, y: o.y, vx: Math.cos(a) * v * 1.4, vy: Math.sin(a) * v - 4, w: 6 + Math.random() * 7, h: 3 + Math.random() * 4,
        rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.4, flip: Math.random() * 6, vf: 0.12 + Math.random() * 0.2,
        c: couleurs[(Math.random() * couleurs.length) | 0], rond: Math.random() < 0.18 }
    })
    let dernier = 0
    jouer(3.2, (ctx, e) => {
      const n = Math.max(1, Math.round((e - dernier) * 60)); dernier = e
      for (let k = 0; k < n; k++) for (const m of morceaux) {
        m.vx *= 0.985; m.vy = m.vy * 0.985 + 0.22; m.x += m.vx + Math.sin(m.flip) * 0.6; m.y += m.vy; m.rot += m.vr; m.flip += m.vf
      }
      const fondu = e > 2.4 ? 1 - (e - 2.4) / 0.8 : 1
      for (const m of morceaux) {
        ctx.save(); ctx.globalAlpha = fondu; ctx.translate(m.x, m.y); ctx.rotate(m.rot); ctx.scale(1, Math.cos(m.flip))
        ctx.fillStyle = m.c
        if (m.rond) { ctx.beginPath(); ctx.arc(0, 0, m.h * 0.8, 0, 7); ctx.fill() } else ctx.fillRect(-m.w / 2, -m.h / 2, m.w, m.h)
        ctx.restore()
      }
    })
  }

  new MutationObserver(() => {
    const m = html.dataset.theme
    if (m === avant) return
    avant = m
    if (reduit.matches || html.classList.contains('intro')) return
    m === 'nuit' ? nuit() : jour()
  }).observe(html, { attributes: true, attributeFilter: ['data-theme'] })
})()
