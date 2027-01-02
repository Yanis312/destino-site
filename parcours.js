// « Du premier jour au visa » : l'étape au centre de l'écran fait avancer le dossier ; gros plan sur le passeport ; bascule Démarches / Voyage.
(() => {
  const s = document.querySelector('.parcours3'); if (!s) return
  const calme = matchMedia('(prefers-reduced-motion: reduce)').matches
  const dossier = s.querySelector('.dossier3')
  

  // Bascule Démarches / Voyage : la couleur et l'exemple changent ensemble.
  const boutons = [...s.querySelectorAll('.espace3 button')], glisse = s.querySelector('.espace3 .glisse')
  const placer = (b) => { glisse.style.width = b.offsetWidth + 'px'; glisse.style.transform = `translateX(${b.offsetLeft - 5}px)` }
  boutons.forEach((b) => b.addEventListener('click', () => {
    s.dataset.espace = b.dataset.espace
    boutons.forEach((x) => x.setAttribute('aria-pressed', String(x === b))); placer(b); maj(true)
  }))
  addEventListener('resize', () => placer(boutons.find((b) => b.getAttribute('aria-pressed') === 'true')))
  requestAnimationFrame(() => placer(boutons[0]))

  // L'étape la plus proche du milieu de l'écran est l'étape active.
  let actif = -1
  const etapes = () => [...s.querySelectorAll(`.parcours3-etapes [data-pour='${s.dataset.espace}'] > li`)]
  const lignes = () => [...s.querySelectorAll(`.dossier3-liste[data-pour='${s.dataset.espace}'] li`)]
  const zooms = () => s.querySelectorAll('.dossier3-zoom')
  function maj(force) {
    const E = etapes(), mi = innerHeight / 2
    let i = 0, best = Infinity, prog = 0
    E.forEach((li, k) => { const r = li.getBoundingClientRect(), c = r.top + r.height / 2, d = Math.abs(c - mi); if (d < best) { best = d; i = k; prog = Math.min(1, Math.max(0, (mi - r.top) / r.height)) } })
    if (i !== actif || force) {
      actif = i
      E.forEach((li, k) => li.classList.toggle('actif', k === i))
      lignes().forEach((li, k) => { li.className = k < i ? 'fait' : k === i ? 'encours' : '' })
      const fin = i === E.length - 1
      if (fin) lignes().forEach((li) => { li.className = 'fait' })
      dossier.style.setProperty('--p', String((fin ? E.length : i) / E.length))
      dossier.toggleAttribute('data-fini', fin)
      const nb = fin ? E.length : i
      s.querySelectorAll(`.dossier3-compte[data-pour='${s.dataset.espace}']`).forEach((c) => { c.innerHTML = `<b>${nb}</b> ${nb > 1 ? 'étapes' : 'étape'} sur ${E.length}` })
      const z = E[i]?.dataset.zoom
      zooms().forEach((el) => el.classList.toggle('vu', !!z && el.dataset.zoom === z && el.dataset.pour === s.dataset.espace))
    }
    // Gros plan du passeport : la lecture balaie les deux lignes du bas, puis les champs se cochent.
    const pp = s.querySelector(`.dossier3-zoom.vu .passeport3`)
    if (pp) {
      const p = calme ? 1 : prog
      pp.style.setProperty('--z', calme ? '0' : String(Math.min(1, p * 1.6)))
      pp.style.setProperty('--balaye', String(Math.min(1, p * 1.4)))
      pp.style.setProperty('--ok', p > .62 ? '1' : '0')
      pp.parentElement.style.setProperty('--ok', p > .62 ? '1' : '0')
    }
  }
  let attente = false
  const tic = () => { if (!attente) { attente = true; requestAnimationFrame(() => { attente = false; maj() }) } }
  new IntersectionObserver(([e]) => { if (e.isIntersecting) { addEventListener('scroll', tic, { passive: true }); maj(true) } else removeEventListener('scroll', tic) }).observe(s)

})();

// Points à survoler : un toucher ouvre la bulle sur téléphone, Échap la ferme.
document.querySelectorAll('.point3').forEach((p) => {
  p.addEventListener('click', () => { const o = p.getAttribute('aria-expanded') === 'true'; document.querySelectorAll('.point3').forEach((x) => x.setAttribute('aria-expanded', 'false')); p.setAttribute('aria-expanded', String(!o)) })
  p.addEventListener('keydown', (e) => { if (e.key === 'Escape') p.setAttribute('aria-expanded', 'false') })
})
