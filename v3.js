// Site v3 : texte machine à écrire, résumé des tarifs, diaporama d'exemples de sites, rendez-vous site web.

const v3Reduit = matchMedia('(prefers-reduced-motion: reduce)').matches

/* ---------- Le titre s'écrit comme à la machine ---------- */
;(() => {
  const el = document.querySelector('.machine')
  if (!el) return
  const mots = el.dataset.mots.split('|')
  if (v3Reduit) { el.textContent = mots[2]; return }
  let i = 0
  const attendre = (ms) => new Promise((r) => setTimeout(r, ms))
  const ecrire = async (mot) => { for (let k = 1; k <= mot.length; k++) { el.textContent = mot.slice(0, k); await attendre(70) } }
  const effacer = async () => { while (el.textContent.length) { el.textContent = el.textContent.slice(0, -1); await attendre(35) } }
  const boucle = async () => {
    el.textContent = ''
    // Attend la fin de l'intro (étoile filante) avant de commencer.
    while (document.documentElement.classList.contains('intro')) await attendre(200)
    await attendre(500)
    for (;;) {
      await ecrire(mots[i])
      await attendre(2200)
      await effacer()
      await attendre(250)
      i = (i + 1) % mots.length
    }
  }
  boucle()
})()

/* ---------- Tarifs : ce que montrent les cartes, écrit juste au-dessus ---------- */
;(() => {
  const offre = document.querySelector('[data-v3-offre]')
  const duree = document.querySelector('[data-v3-duree]')
  if (!offre) return
  const noms = { demarches: 'Destino Démarches', voyage: 'Destino Voyage', deux: 'Démarches et Voyage ensemble, 20 % de moins' }
  const durees = { 1: 'payés chaque mois', 6: 'payés pour 6 mois, 10 % de moins', 12: 'payés pour 12 mois, 2 mois offerts' }
  const piste = document.querySelector('.formules-piste')
  const flash = () => {
    if (!piste || v3Reduit) return
    piste.classList.remove('flash'); void piste.offsetWidth; piste.classList.add('flash')
  }
  const maj = () => {
    const o = document.querySelector('[data-offre][aria-checked="true"]')
    const d = document.querySelector('[data-mois][aria-checked="true"]')
    if (o) offre.textContent = noms[o.dataset.offre]
    if (d) duree.textContent = durees[d.dataset.mois]
    document.documentElement.dataset.choixOffre = o ? o.dataset.offre : 'demarches'
  }
  document.addEventListener('click', (e) => {
    if (e.target.closest('[data-offre], [data-mois]')) setTimeout(() => { maj(); flash() }, 0)
  })
  maj()
})()

/* ---------- Diaporama d'exemples de sites ---------- */
;(() => {
  const piste = document.querySelector('[data-vitrine]')
  if (!piste) return
  // Chaque exemple : une image dans img/vitrine/ et une légende. Ajouter une ligne suffit.
  const EXEMPLES = (window.VITRINE || [])
  if (!EXEMPLES.length) { piste.closest('.vitrine').hidden = true; return }
  // Un site s'affiche dans une fenêtre de navigateur, une application dans un téléphone.
  const ecran = (e) => e.tel
    ? `<div class="vitrine-telephone"><img src="img/vitrine/${e.image}" alt="${e.titre}" loading="lazy" width="390" height="844"></div>`
    : `<div class="vitrine-ecran"><p class="vitrine-barre"><i></i><i></i><i></i></p><img src="img/vitrine/${e.image}" alt="${e.titre}" loading="lazy" width="1440" height="900"></div>`
  const carte = (e) => `<figure class="vitrine-carte${e.tel ? ' vitrine-carte-tel' : ''}">${ecran(e)}<figcaption><b>${e.titre}</b><span>${e.genre}</span></figcaption></figure>`
  // Deux fois la liste pour un défilement sans fin ; la copie est cachée aux lecteurs d'écran.
  piste.innerHTML = `<div class="vitrine-rang">${EXEMPLES.map(carte).join('')}</div><div class="vitrine-rang" aria-hidden="true">${EXEMPLES.map(carte).join('')}</div>`
})()

/* ---------- Rendez-vous pour un site web ---------- */
;(() => {
  const f = document.getElementById('rdv-site')
  if (!f) return
  const etat = f.querySelector('.rdv-site-etat')
  const dire = (t, erreur) => { etat.textContent = t; etat.classList.toggle('erreur', !!erreur) }
  const texte = () => {
    const d = new FormData(f)
    const types = d.getAll('type').join(', ') || 'à définir'
    let t = `Bonjour Yanis, je voudrais un rendez-vous pour un site web. Intérêt : ${types}.`
    if (d.get('nom').trim()) t += ` Je suis ${d.get('nom').trim()}`
    if (d.get('activite').trim()) t += `, de ${d.get('activite').trim()}`
    t += '.'
    if (d.get('message').trim()) t += ` ${d.get('message').trim()}`
    return t
  }
  f.querySelector('[data-rdv-whatsapp]').addEventListener('click', (e) => {
    e.preventDefault()
    window.open(`https://wa.me/14389948668?text=${encodeURIComponent(texte())}`, '_blank', 'noopener')
  })
  f.addEventListener('submit', async (e) => {
    e.preventDefault()
    const obligatoires = ['nom', 'activite', 'tel'].map((n) => f.elements[n])
    const vides = obligatoires.filter((c) => !c.value.trim())
    obligatoires.forEach((c) => c.toggleAttribute('aria-invalid', vides.includes(c)))
    if (vides.length) { vides[0].focus(); return dire('Remplissez votre nom, votre entreprise et votre numéro.', true) }
    const cle = typeof REGLAGES !== 'undefined' ? REGLAGES.formulaire : ''
    if (!cle) return dire("L'envoi n'est pas encore branché. Écrivez à Yanis sur WhatsApp en attendant.", true)
    const d = new FormData(f)
    if (d.get('_honey')) return dire('Demande envoyée.')
    const envoi = new FormData()
    const champs = {
      access_key: cle,
      subject: `Rendez-vous site web : ${d.get('activite')}`,
      from_name: 'Site Destino',
      Nom: d.get('nom'), Entreprise: d.get('activite'), Telephone: d.get('tel'),
      Interet: d.getAll('type').join(', '), Message: d.get('message') || '(pas de message)',
    }
    for (const [k, v] of Object.entries(champs)) envoi.append(k, v ?? '')
    const bouton = f.querySelector('[type=submit]')
    bouton.disabled = true
    dire('Envoi en cours…')
    try {
      const r = await fetch('https://api.web3forms.com/submit', { method: 'POST', headers: { Accept: 'application/json' }, body: envoi })
      const j = await r.json().catch(() => ({}))
      if (!r.ok || j.success === false) throw new Error()
      f.reset()
      dire('Demande envoyée. Yanis vous rappelle pour fixer le rendez-vous.')
    } catch (err) {
      dire("L'envoi n'a pas marché. Écrivez à Yanis sur WhatsApp, c'est aussi rapide.", true)
    } finally { bouton.disabled = false }
  })
})()
