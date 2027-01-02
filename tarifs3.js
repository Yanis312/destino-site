// Vue focus des tarifs : « Calculer mon prix » ouvre les 4 cartes en plein écran.
// La carte choisie vient au premier plan, retournée sur le calcul ; les autres tournent sur les côtés.
(() => {
  const zone = document.getElementById('formules'); if (!zone) return
  const cartes = [...zone.querySelectorAll('.formule-carte')]
  const reduit = matchMedia('(prefers-reduced-motion: reduce)').matches
  const svg = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`
  const place = document.createElement('div'); place.className = 'f3-place'; zone.before(place)
  const fermer = Object.assign(document.createElement('button'), { type: 'button', className: 'f3-fermer', innerHTML: svg('M6 6l12 12M18 6L6 18') }); fermer.setAttribute('aria-label', 'Fermer')
  const fl = (s) => { const b = Object.assign(document.createElement('button'), { type: 'button', className: 'f3-fleche', innerHTML: svg(s < 0 ? 'M14.5 6 8.5 12l6 6' : 'M9.5 6l6 6-6 6') }); b.dataset.sens = s; b.setAttribute('aria-label', s < 0 ? 'Formule précédente' : 'Formule suivante'); return b }
  const prec = fl(-1), suiv = fl(1)
  const points = document.createElement('div'); points.className = 'f3-points'
  cartes.forEach((c, i) => { const b = Object.assign(document.createElement('button'), { type: 'button' }); b.setAttribute('aria-label', 'Formule ' + c.querySelector('h3').textContent); b.addEventListener('click', () => aller(i)); points.append(b) })
  const nom = document.createElement('p'); nom.className = 'f3-nom'
  const extras = [fermer, prec, suiv, points, nom]
  let actif = -1, ouvert = false, retour = null

  const retourner = (c, dos) => { const b = c.querySelector(dos ? '[data-tourner]' : '[data-retourner]'); if (dos !== c.classList.contains('tournee')) b.click() }
  // La carte retournée doit tenir entre le haut (compteur) et les points du bas.
  function ajuster() { if (!ouvert) return; const h = Math.max(...cartes.flatMap((c) => [c.offsetHeight, ...[...c.querySelectorAll('.carte-face')].map((f) => f.offsetHeight)])); zone.style.setProperty('--fit', String(Math.min(1, (innerHeight - 130) / h))) }
  function placer() {
    cartes.forEach((c, i) => { const o = i - actif; c.style.setProperty('--o', String(o)); c.style.setProperty('--a', String(Math.abs(o))); c.classList.toggle('actif3', i === actif) })
    ;[...points.children].forEach((b, i) => b.setAttribute('aria-current', String(i === actif)))
    prec.disabled = actif === 0; suiv.disabled = actif === cartes.length - 1
    nom.textContent = `${actif + 1} sur ${cartes.length}`
  }
  function aller(i) {
    if (!ouvert || i < 0 || i >= cartes.length || i === actif) return
    const ancien = cartes[actif]; actif = i; placer()
    if (ancien) retourner(ancien, false)
    setTimeout(() => retourner(cartes[actif], true), reduit ? 0 : 260)
  }
  function ouvrir(carte) {
    if (ouvert) return
    retour = document.activeElement
    place.style.display = 'block'; place.style.height = zone.offsetHeight + 'px'
    ouvert = true; actif = cartes.indexOf(carte)
    zone.classList.add('focus3'); document.documentElement.classList.add('f3-ouvert'); zone.setAttribute('role', 'dialog'); zone.setAttribute('aria-modal', 'true'); zone.setAttribute('aria-label', 'Calculer mon prix')
    document.body.append(...extras); placer(); requestAnimationFrame(ajuster); setTimeout(ajuster, 400)
  }
  function clore() {
    if (!ouvert) return
    cartes.forEach((c) => { retourner(c, false); c.classList.remove('actif3'); c.style.removeProperty('--o'); c.style.removeProperty('--a') })
    zone.classList.remove('focus3'); document.documentElement.classList.remove('f3-ouvert'); zone.removeAttribute('role'); zone.removeAttribute('aria-modal'); zone.removeAttribute('aria-label')
    extras.forEach((e) => e.remove()); zone.style.removeProperty('--fit'); place.style.display = ''; ouvert = false; actif = -1
    retour?.focus({ preventScroll: true })
  }
  // On écoute en capture : la vue s'ouvre avant que la carte ne se retourne.
  cartes.forEach((c, i) => {
    c.querySelector('[data-tourner]').addEventListener('click', () => { if (!ouvert) ouvrir(c) }, true)
    c.querySelector('[data-retourner]').addEventListener('click', (e) => { if (ouvert && i === actif && e.isTrusted) setTimeout(clore, 0) })
    c.addEventListener('click', (e) => { if (ouvert && e.isTrusted && i !== actif) aller(i) })
  })
  addEventListener('resize', ajuster)
  fermer.addEventListener('click', clore)
  prec.addEventListener('click', () => aller(actif - 1)); suiv.addEventListener('click', () => aller(actif + 1))
  zone.addEventListener('click', (e) => { if (ouvert && e.target === zone) clore() })
  addEventListener('keydown', (e) => {
    if (!ouvert) return
    if (e.key === 'Escape') clore()
    if (e.key === 'ArrowLeft' && !e.target.matches('input')) aller(actif - 1)
    if (e.key === 'ArrowRight' && !e.target.matches('input')) aller(actif + 1)
  })
  // Glisser au doigt pour changer de carte.
  let x0 = null
  zone.addEventListener('pointerdown', (e) => { if (ouvert && e.pointerType !== 'mouse') x0 = e.clientX })
  zone.addEventListener('pointerup', (e) => { if (x0 === null) return; const dx = e.clientX - x0; x0 = null; if (Math.abs(dx) > 50) aller(actif + (dx < 0 ? 1 : -1)) })
})()
