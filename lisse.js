// Défilement doux (Lenis), seulement à la souris sur ordinateur.
// Le téléphone garde le défilement natif, et rien ne change si « réduire les animations » est actif.
(() => {
  if (!window.Lenis) return
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return

  const racine = document.documentElement
  const entete = () => (document.querySelector('.barre')?.offsetHeight ?? 72) + 16
  const lenis = new Lenis({
    duration: 1.1,
    easing: (t) => 1 - Math.pow(1 - t, 4),
    anchors: { offset: -entete() },
    // Fenêtre « Calculer mon prix » ouverte : son contenu défile normalement.
    prevent: (n) => n.classList?.contains('focus3'),
  })
  window.lenis = lenis

  const boucle = (t) => { lenis.raf(t); requestAnimationFrame(boucle) }
  requestAnimationFrame(boucle)

  // Intro du logo ou fenêtre ouverte : la page ne bouge pas derrière.
  const figer = () => (racine.classList.contains('intro') || racine.classList.contains('f3-ouvert')) ? lenis.stop() : lenis.start()
  new MutationObserver(figer).observe(racine, { attributes: true, attributeFilter: ['class'] })
  figer()
})()
