// Fond du haut de page : un globe en traits fins et les départs depuis Alger,
// dorés pour les études et visas, violets pour les voyages. Tracés une seule fois.
(() => {
  const section = document.querySelector('.ouverture')
  const fond = section && section.querySelector('.ouverture-fond')
  const tete = section && section.querySelector('.ouverture-tete')
  if (!fond || !tete) return
  const NS = 'http://www.w3.org/2000/svg'
  const el = (nom, attrs = {}, parent) => {
    const e = document.createElementNS(NS, nom)
    for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v)
    if (parent) parent.appendChild(e)
    return e
  }

  // Positions en fractions de la zone dessinée. Alger en bas, au centre.
  const DISPOSITIONS = {
    large: {
      alger: [.5, .9],
      departs: [
        ['Montréal', 'ca', .1, .2, 'or'], ['New York', 'us', .04, .5, 'or'], ['Paris', 'fr', .2, .36, 'or'], ['Madrid', 'es', .13, .74, 'or'],
        ['Istanbul', 'tr', .8, .22, 'violet'], ['Rome', 'it', .85, .5, 'violet'], ['Kuala Lumpur', 'my', .95, .33, 'violet'], ['Sydney', 'au', .93, .72, 'violet'],
      ],
    },
    etroit: {
      departs: [['Montréal', 'ca', 'or'], ['Paris', 'fr', 'or'], ['Madrid', 'es', 'or'], ['Istanbul', 'tr', 'violet'], ['Rome', 'it', 'violet'], ['Kuala Lumpur', 'my', 'violet']],
    },
  }

  let svg = null, traceA = 0, cle = ''
  function dessiner() {
    const W = Math.round(section.clientWidth)
    const etroit = W < 760
    const H = Math.round(tete.offsetTop + tete.offsetHeight + (etroit ? 10 : 80))
    const nouvelleCle = `${W}x${H}`
    if (nouvelleCle === cle) return
    cle = nouvelleCle
    const disp = DISPOSITIONS[etroit ? 'etroit' : 'large']
    // Sur téléphone, la carte tient dans la bande laissée sous le prix.
    const A = etroit ? { x: W / 2, y: H - 30 } : { x: disp.alger[0] * W, y: disp.alger[1] * H }
    const departs = etroit
      ? disp.departs.map(([v, p, t], i, l) => {
          const a = Math.PI * (1 - (i + .5) / l.length)
          return [v, p, (W / 2 + Math.cos(a) * W * .4) / W, (A.y - Math.sin(a) * 150) / H, t]
        })
      : disp.departs

    const s = el('svg', { class: 'carte-departs', viewBox: `0 0 ${W} ${H}`, width: W, height: H, 'aria-hidden': 'true', focusable: 'false' })
    const defs = el('defs', {}, s)
    const grad = el('linearGradient', { id: 'carte-trait', x1: '0', x2: '1', y1: '0', y2: '0' }, defs)
    el('stop', { offset: '0', class: 'carte-stop-or' }, grad)
    el('stop', { offset: '1', class: 'carte-stop-violet' }, grad)

    // Le globe : son sommet passe par Alger.
    const R = Math.max(W * .9, 700)
    const cy = A.y + R
    const clip = el('clipPath', { id: 'carte-globe' }, defs)
    el('circle', { cx: A.x, cy, r: R }, clip)
    const globe = el('g', { class: 'carte-globe', 'clip-path': 'url(#carte-globe)', stroke: 'url(#carte-trait)' }, s)
    for (let i = 1; i <= 5; i++) el('ellipse', { cx: A.x, cy: cy + i * 30, rx: R - i * 60, ry: R - i * 90 }, globe)
    for (const k of [.15, .38, .62, .85]) el('ellipse', { cx: A.x, cy, rx: R * k, ry: R }, globe)
    el('circle', { cx: A.x, cy, r: R, class: 'carte-horizon', stroke: 'url(#carte-trait)' }, s)

    const trajets = el('g', { class: 'carte-trajets' }, s)
    const points = el('g', { class: 'carte-points' }, s)
    departs.forEach(([ville, pays, fx, fy, t], i) => {
      const D = { x: fx * W, y: fy * H }
      const dist = Math.hypot(D.x - A.x, D.y - A.y)
      const sens = Math.sign(D.x - A.x) || 1
      // Sur ordinateur, le trajet part à plat sous les boutons puis remonte par le côté, sans barrer le texte.
      const d = etroit
        ? `M${A.x} ${A.y} Q${(A.x + D.x) / 2} ${(A.y + D.y) / 2 - dist * .25} ${D.x} ${D.y}`
        : `M${A.x} ${A.y} C${A.x + sens * Math.min(420, Math.abs(D.x - A.x) * .75)} ${A.y + 14} ${D.x} ${A.y - 10} ${D.x} ${D.y}`
      const p = el('path', { d, class: `carte-trajet carte-${t}`, pathLength: 1 }, trajets)
      p.style.setProperty('--i', i)
      const g = el('g', { class: `carte-escale carte-${t}`, transform: `translate(${D.x} ${D.y})` }, points)
      g.style.setProperty('--i', i)
      el('circle', { r: 15, class: 'carte-anneau' }, g)
      const c = el('clipPath', { id: `carte-drapeau-${i}` }, defs)
      el('circle', { r: 11 }, c)
      el('image', { href: `img/drapeaux/${pays}.svg`, x: -16, y: -11, width: 32, height: 22, preserveAspectRatio: 'xMidYMid slice', 'clip-path': `url(#carte-drapeau-${i})` }, g)
      // Le nom au-dessus du drapeau : le trajet arrive par le bas.
      const txt = el('text', { y: -24, class: 'carte-ville', 'text-anchor': fx < .1 ? 'start' : fx > .9 ? 'end' : 'middle', x: fx < .1 ? -14 : fx > .9 ? 14 : 0 }, g)
      txt.textContent = ville
    })
    const depart = el('g', { class: 'carte-alger', transform: `translate(${A.x} ${A.y})` }, points)
    el('circle', { r: 5, class: 'carte-alger-point' }, depart)
    el('circle', { r: 11, class: 'carte-alger-anneau' }, depart)

    if (traceA) s.classList.add('trace', ...(performance.now() - traceA > 2600 ? ['sans-anim'] : []))
    if (svg) svg.replaceWith(s); else fond.appendChild(s)
    svg = s
  }

  dessiner()
  let attente
  addEventListener('resize', () => { clearTimeout(attente); attente = setTimeout(dessiner, 150) })
  if (document.fonts) document.fonts.ready.then(dessiner)

  // Le tracé démarre quand l'ouverture du site est finie.
  const lancer = () => requestAnimationFrame(() => { svg.classList.add('trace'); traceA = performance.now() })
  if (!document.documentElement.classList.contains('intro')) return lancer()
  new MutationObserver((_, o) => {
    if (!document.documentElement.classList.contains('intro')) { o.disconnect(); lancer() }
  }).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })
})()
