// Ouverture du site : jouée une fois par visite, jamais avec « réduire les animations ».
(() => {
  const html = document.documentElement
  const boite = document.getElementById('intro')
  if (!boite || !html.classList.contains('intro')) return
  const fin = () => {
    if (!html.classList.contains('intro')) return
    html.classList.remove('intro')
    boite.remove()
    try { sessionStorage.setItem('destino-intro', 'vue') } catch (e) {}
  }
  boite.querySelector('.intro-passer').addEventListener('click', fin)
  addEventListener('keydown', (e) => { if (e.key === 'Escape') fin() })

  // Ciel : étoiles à positions fixes (générateur à graine)
  const ciel = boite.querySelector('.intro-ciel')
  let g = 11
  const r = () => (g = (g * 16807) % 2147483647) / 2147483647
  const ns = 'http://www.w3.org/2000/svg'
  for (let i = 0; i < 160; i++) {
    const c = document.createElementNS(ns, 'circle')
    c.setAttribute('cx', (r() * 100).toFixed(2) + '%'); c.setAttribute('cy', (r() * 92).toFixed(2) + '%')
    c.setAttribute('r', (r() > 0.9 ? 1.6 : 0.5 + r() * 0.9).toFixed(2))
    c.setAttribute('fill', r() > 0.6 ? '#fde9b8' : '#fff'); c.setAttribute('opacity', (0.25 + r() * 0.7).toFixed(2))
    ciel.appendChild(c)
  }

  const bille = boite.querySelector('.intro-bille')
  const comete = boite.querySelector('.intro-comete')
  const queue = boite.querySelector('.intro-queue')
  const traits = [...boite.querySelectorAll('.intro-trait')]
  const lettres = [...boite.querySelectorAll('.intro-nom span')]
  const sous = boite.querySelector('.intro-reflet')

  requestAnimationFrame(() => {
    const b = bille.getBoundingClientRect()
    const P = { x: b.left + b.width / 2, y: b.top + b.height / 2 }
    const D = { x: -120, y: P.y - Math.min(innerHeight * 0.7, P.x * 0.62) }
    queue.style.transform = `rotate(${Math.atan2(P.y - D.y, P.x - D.x)}rad)`

    const E = 'cubic-bezier(.22,.8,.3,1)'
    comete.animate([{ transform: `translate(${D.x}px,${D.y}px)`, opacity: 0 }, { opacity: 1, offset: .1 }, { transform: `translate(${P.x}px,${P.y}px)`, opacity: 1 }],
      { duration: 620, delay: 60, easing: 'cubic-bezier(.2,.7,.25,1)', fill: 'forwards' })
    queue.animate([{ width: queue.offsetWidth + 'px' }, { width: queue.offsetWidth + 'px', offset: .45 }, { width: '20px' }], { duration: 620, delay: 60, easing: 'ease-in', fill: 'forwards' })
    comete.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 100, delay: 680, fill: 'forwards' })
    bille.animate([{ transform: 'scale(0)' }, { transform: 'scale(1.25)', offset: .6 }, { transform: 'scale(1)' }], { duration: 380, delay: 660, easing: E, fill: 'both' })
    traits.forEach((t, i) => t.animate([{ strokeDashoffset: 1.1 }, { strokeDashoffset: 0 }], { duration: 560, delay: 740 + (i === 2 ? -30 : 0), easing: 'cubic-bezier(.5,0,.3,1)', fill: 'both' }))
    traits[2].animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, delay: 1300, fill: 'forwards' })
    sous.animate([{ opacity: 0 }, { opacity: .7 }], { duration: 300, delay: 1320, fill: 'forwards' })
    // « estino » s'écrit lettre par lettre à droite du D, dès que le trait se ferme
    lettres.forEach((l, i) => l.animate([{ opacity: 0, transform: 'translateX(-.18em)', filter: 'blur(4px)' }, { opacity: 1, transform: 'none', filter: 'none' }], { duration: 360, delay: 1180 + i * 60, easing: E, fill: 'forwards' }))
    const ouverture = boite.animate([{ maskPosition: '0% 0', webkitMaskPosition: '0% 0' }, { maskPosition: '100% 100%', webkitMaskPosition: '100% 100%' }], { duration: 650, delay: 1950, easing: 'cubic-bezier(.6,0,.25,1)', fill: 'forwards' })
    boite.animate([{ opacity: 1 }, { opacity: 1, offset: .7 }, { opacity: 0 }], { duration: 650, delay: 1950, fill: 'forwards' })
    ouverture.finished.then(fin, fin)
  })
  setTimeout(fin, 4000) // filet de sécurité
})()
