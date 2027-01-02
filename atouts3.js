// Tuile « Votre agence à vos couleurs » : un clic sur une teinte recolore le petit écran du candidat.
document.querySelectorAll('.demo-couleurs').forEach((demo) => {
  const ecran = demo.querySelector('.dc-ecran')
  const teintes = [...demo.querySelectorAll('[role=radio]')]
  const choisir = (b) => { teintes.forEach((t) => t.setAttribute('aria-checked', String(t === b))); ecran.style.setProperty('--m', b.style.getPropertyValue('--m')) }
  teintes.forEach((b, i) => {
    b.addEventListener('click', () => choisir(b))
    b.addEventListener('keydown', (e) => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!d) return; e.preventDefault(); const n = teintes[(i + d + teintes.length) % teintes.length]; n.focus(); choisir(n) })
  })
})
