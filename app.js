// Destino, site vitrine. Aucune bibliothèque.

// À compléter avant la mise en ligne définitive.
const REGLAGES = {
  whatsapp: '14389948668', // numéro au format international sans « + » ni espaces, ex. 213550000000
  // Clé publique Web3Forms : les demandes de démo arrivent dans la boîte mail liée à cette clé.
  formulaire: 'bf652967-dfe0-4e6a-86b6-8bee3656f239',
}

// [clé, ville, pays, côté du texte (g ou d), position du monument dans la photo en %, drapeau]
// Le texte se place du côté libre pour ne jamais cacher le monument ; sur téléphone, la photo se cadre sur lui.
const DESTINATIONS = [
  ['paris', 'Paris', 'France', 'd', 50, 'fr'],
  ['montreal', 'Montréal', 'Canada', 'g', 50, 'ca'],
  ['istanbul', 'Istanbul', 'Turquie', 'd', 50, 'tr'],
  ['rome', 'Rome', 'Italie', 'd', 50, 'it'],
  ['londres', 'Londres', 'Angleterre', 'g', 50, 'gb-eng'],
  ['madrid', 'Madrid', 'Espagne', 'd', 50, 'es'],
  ['kuala-lumpur', 'Kuala Lumpur', 'Malaisie', 'd', 50, 'my'],
  ['new-york', 'New York', 'États-Unis', 'd', 50, 'us'],
  ['sofia', 'Sofia', 'Bulgarie', 'g', 50, 'bg'],
  ['sydney', 'Sydney', 'Australie', 'd', 50, 'au'],
]
const DUREE = 8000
const racine = document.documentElement
const mouvementReduit = matchMedia('(prefers-reduced-motion: reduce)').matches

/* ---------- Mode jour / nuit ---------- */

const hero = document.querySelector('.hero')

const changerMode = (mode) => {
  racine.dataset.theme = mode
  try { sessionStorage.setItem('destino-mode', mode) } catch (e) {}
  veilleuse.etat(mode)
}
// La nouvelle ambiance glisse sur la page comme un voile de soie, depuis le côté de la lampe.
const appliquerMode = (mode, anime = true) => {
  if (racine.dataset.theme === mode) return
  if (!anime || mouvementReduit || !document.startViewTransition) return changerMode(mode)
  racine.classList.add('en-bascule')
  const passage = document.startViewTransition(() => changerMode(mode))
  passage.ready.then(() => {
    racine.animate(
      { maskPosition: ['0% 0', '100% 0'], webkitMaskPosition: ['0% 0', '100% 0'] },
      { duration: 1100, easing: 'cubic-bezier(.6, 0, .25, 1)', pseudoElement: '::view-transition-new(root)' },
    )
  }).catch(() => {})
  passage.finished.finally(() => racine.classList.remove('en-bascule'))
}
const basculerMode = () => appliquerMode(racine.dataset.theme === 'nuit' ? 'jour' : 'nuit')

/* ---------- La veilleuse : le soleil se couche, la lune se lève. On tire le fil pour changer de mode ---------- */

const veilleuse = (() => {
  const boite = document.querySelector('.veilleuse')
  const NS = 'http://www.w3.org/2000/svg'
  const ACCROCHE = { x: 26.4, y: 27.6 }
  const REPOS = 10
  const TRACTION_MAX = 44
  const SEUIL = 20
  const ANGLE_MAX = Math.PI / 2
  const RAIDEUR = 520
  const AMORTI_LONGUEUR = 10
  const PESANTEUR = 80
  const AMORTI_ANGLE = 6
  const borne = (v, min, max) => Math.min(max, Math.max(min, v))

  boite.innerHTML = `
    <button type="button" class="veilleuse-lampe">
      <svg viewBox="0 0 40 40" aria-hidden="true">
        <defs>
          <clipPath id="v-fenetre"><circle cx="20" cy="19" r="10"/></clipPath>
          <linearGradient id="v-ciel-jour" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9fd0ff"/><stop offset=".75" stop-color="#ffe7b3"/></linearGradient>
          <linearGradient id="v-ciel-nuit" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0d1533"/><stop offset="1" stop-color="#2c3770"/></linearGradient>
          <radialGradient id="v-crepuscule" cx=".5" cy=".95" r=".8"><stop offset="0" stop-color="#ff9a4a"/><stop offset=".55" stop-color="#e2557a" stop-opacity=".75"/><stop offset="1" stop-color="#5a3f9a" stop-opacity="0"/></radialGradient>
          <radialGradient id="v-soleil" cx=".4" cy=".35"><stop offset="0" stop-color="#fffbe8"/><stop offset=".55" stop-color="#ffd25a"/><stop offset="1" stop-color="#ec9a1c"/></radialGradient>
          <radialGradient id="v-halo"><stop offset="0" stop-color="#ffe08a" stop-opacity=".95"/><stop offset="1" stop-color="#ffe08a" stop-opacity="0"/></radialGradient>
          <radialGradient id="v-lune" cx=".4" cy=".35"><stop offset="0" stop-color="#fffdf5"/><stop offset="1" stop-color="#d9d3bd"/></radialGradient>
          <linearGradient id="v-or" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f6e3a4"/><stop offset=".5" stop-color="#c39436"/><stop offset="1" stop-color="#e7c46f"/></linearGradient>
          <mask id="v-croissant"><rect x="0" y="30" width="40" height="30" fill="#fff"/><circle cx="18" cy="44.6" r="4.2" fill="#000"/></mask>
        </defs>
        <path d="M20 -14V8.4" stroke="var(--fil)" stroke-width=".8" stroke-linecap="round"/>
        <g clip-path="url(#v-fenetre)">
          <rect x="8" y="7" width="24" height="24" fill="url(#v-ciel-jour)"/>
          <rect class="v-ciel-nuit" x="8" y="7" width="24" height="24" fill="url(#v-ciel-nuit)"/>
          <rect class="v-crepuscule" x="8" y="7" width="24" height="24" fill="url(#v-crepuscule)"/>
          <g class="v-etoiles" fill="#f4ecd6"><circle cx="14" cy="13" r=".55"/><circle cx="25.5" cy="11.5" r=".45"/><circle cx="27" cy="17" r=".35"/></g>
          <g class="v-roue">
            <circle cx="20" cy="19.5" r="7" fill="url(#v-halo)"/>
            <circle cx="20" cy="19.5" r="4.3" fill="url(#v-soleil)"/>
            <g transform="rotate(180 20 46.5)">
              <circle cx="20" cy="46.5" r="4" fill="url(#v-lune)" mask="url(#v-croissant)"/>
            </g>
          </g>
          <path class="v-ville" d="M8 31V25.6h3.2v-2.2h1.6v-1.6h1v1.6h1.4v2.6h2.2v-4.6l1.3-1.6 1.3 1.6v4.6h2v-3.2h2.6v1.8h1.4v-3.4h1.2l.8-1.4.8 1.4v3.4h2.2V31Z"/>
        </g>
        <circle cx="20" cy="19" r="10.4" fill="none" stroke="url(#v-or)" stroke-width="1.3"/>
        <path d="M13.2 12.6a9 9 0 0 1 5-3" stroke="#fff" stroke-opacity=".55" stroke-width=".9" fill="none" stroke-linecap="round"/>
        <rect x="18.4" y="7.4" width="3.2" height="2" rx=".8" fill="url(#v-or)"/>
      </svg>
    </button>
    <svg class="veilleuse-toile" viewBox="0 0 40 40" aria-hidden="true">
      <line x1="${ACCROCHE.x}" y1="${ACCROCHE.y}" x2="${ACCROCHE.x}" y2="${ACCROCHE.y + REPOS}" stroke="var(--fil)" stroke-width=".7" stroke-linecap="round"/>
      <g class="pompon">
        <path d="M-1 0h2l1.6 5.6a2.6 2.6 0 0 1-5.2 0z" fill="url(#v-or)"/>
        <rect x="-1.2" y="1.8" width=".9" height="3" rx=".45" fill="#fff" fill-opacity=".55"/>
        <circle class="veilleuse-poignee" cx="0" cy="6" r="16" fill="transparent"/>
      </g>
    </svg>`

  const lampe = boite.querySelector('.veilleuse-lampe')
  const toile = boite.querySelector('.veilleuse-toile')
  const ligne = toile.querySelector('line')
  const pompon = toile.querySelector('.pompon')
  const poignee = toile.querySelector('.veilleuse-poignee')
  let fil = { angle: 0, vAngle: 0, longueur: REPOS, vLongueur: 0 }
  let image = 0
  let geste = null

  const dessiner = () => {
    const x = ACCROCHE.x + fil.longueur * Math.sin(fil.angle)
    const y = ACCROCHE.y + fil.longueur * Math.cos(fil.angle)
    ligne.setAttribute('x2', x.toFixed(2))
    ligne.setAttribute('y2', y.toFixed(2))
    pompon.setAttribute('transform', `translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${((-fil.angle * 180) / Math.PI).toFixed(2)})`)
  }

  const lancer = () => {
    cancelAnimationFrame(image)
    if (mouvementReduit) {
      fil = { angle: 0, vAngle: 0, longueur: REPOS, vLongueur: 0 }
      return dessiner()
    }
    let avant = performance.now()
    const pas = (maintenant) => {
      const dt = Math.min((maintenant - avant) / 1000, 1 / 30)
      avant = maintenant
      const f = fil
      f.vLongueur += (-RAIDEUR * (f.longueur - REPOS) - AMORTI_LONGUEUR * f.vLongueur) * dt
      f.longueur = borne(f.longueur + f.vLongueur * dt, REPOS - 6, REPOS + TRACTION_MAX)
      f.vAngle += (-PESANTEUR * Math.sin(f.angle) - AMORTI_ANGLE * f.vAngle) * dt
      f.angle += f.vAngle * dt
      if (Math.abs(f.angle) > ANGLE_MAX) {
        f.angle = Math.sign(f.angle) * ANGLE_MAX
        f.vAngle *= -0.3
      }
      dessiner()
      const calme = Math.abs(f.angle) < 0.002 && Math.abs(f.vAngle) < 0.02 && Math.abs(f.longueur - REPOS) < 0.05 && Math.abs(f.vLongueur) < 0.5
      if (calme) {
        fil = { angle: 0, vAngle: 0, longueur: REPOS, vLongueur: 0 }
        return dessiner()
      }
      image = requestAnimationFrame(pas)
    }
    image = requestAnimationFrame(pas)
  }

  const accroche = () => {
    const r = toile.getBoundingClientRect()
    return { x: r.left + ACCROCHE.x, y: r.top + ACCROCHE.y }
  }
  const position = (e) => {
    const a = accroche()
    const dx = e.clientX - a.x
    const dy = e.clientY - a.y
    return { distance: Math.hypot(dx, dy), angle: borne(Math.atan2(dx, dy), -ANGLE_MAX, ANGLE_MAX) }
  }

  poignee.addEventListener('pointerdown', (e) => {
    e.preventDefault()
    try { poignee.setPointerCapture(e.pointerId) } catch (err) {}
    cancelAnimationFrame(image)
    const p = position(e)
    geste = { prise: p.distance - fil.longueur, bascule: false, depart: { x: e.clientX, y: e.clientY }, bouge: false, precedent: { angle: fil.angle, temps: performance.now() } }
  })
  poignee.addEventListener('pointermove', (e) => {
    const g = geste
    if (!g) return
    if (Math.hypot(e.clientX - g.depart.x, e.clientY - g.depart.y) > 12) g.bouge = true
    const p = position(e)
    const maintenant = performance.now()
    const dt = Math.max((maintenant - g.precedent.temps) / 1000, 1 / 120)
    fil.vAngle = fil.vAngle * 0.5 + ((p.angle - g.precedent.angle) / dt) * 0.5
    fil.angle = p.angle
    fil.longueur = borne(p.distance - g.prise, REPOS, REPOS + TRACTION_MAX)
    fil.vLongueur = 0
    g.precedent = { angle: p.angle, temps: maintenant }
    if (!g.bascule && fil.longueur * Math.cos(fil.angle) - REPOS > SEUIL) {
      g.bascule = true
      basculerMode()
    }
    dessiner()
  })
  const lacher = () => {
    const g = geste
    geste = null
    if (!g) return
    // Un toucher, ou un tirage même court vers le bas, change le mode.
    if (!g.bascule && (!g.bouge || fil.longueur * Math.cos(fil.angle) - REPOS > 4)) {
      basculerMode()
      fil.vLongueur = 240
    }
    fil.vAngle = borne(fil.vAngle, -14, 14)
    lancer()
  }
  poignee.addEventListener('pointerup', lacher)
  poignee.addEventListener('pointercancel', lacher)

  lampe.addEventListener('click', () => {
    basculerMode()
    fil.vLongueur = 220
    fil.vAngle += (Math.random() < 0.5 ? -1 : 1) * 1.6
    lancer()
  })

  // La roue tourne toujours dans le même sens : le soleil se couche à droite et revient par la gauche.
  let tour = racine.dataset.theme === 'nuit' ? 180 : 0
  let finTour = 0
  const etat = (mode) => {
    const nuit = mode === 'nuit'
    if (boite.classList.contains('prete') && boite.dataset.etat !== mode) {
      tour += 180
      boite.classList.remove('passe')
      void boite.offsetWidth
      boite.classList.add('passe')
      clearTimeout(finTour)
      finTour = setTimeout(() => boite.classList.remove('passe'), 1700)
    }
    boite.dataset.etat = mode
    boite.style.setProperty('--tour', `${tour}deg`)
    lampe.setAttribute('aria-label', nuit ? 'Passer en mode jour' : 'Passer en mode nuit')
    lampe.title = `${nuit ? 'Mode nuit' : 'Mode jour'}. Tirez le fil ou touchez le soleil.`
  }
  etat(racine.dataset.theme)
  dessiner()
  boite.getBoundingClientRect()
  boite.classList.add('prete')
  return { etat }
})()

/* ---------- En-tête qui se pose sur la page au défilement ---------- */

const barre = document.querySelector('.barre')
const surveiller = () => barre.classList.toggle('collee', scrollY > innerHeight * 0.75 - 60)
addEventListener('scroll', surveiller, { passive: true })
surveiller()

/* ---------- Les villes ---------- */

const scenes = [...hero.querySelectorAll('.ville-photo')]
const ville = hero.querySelector('.ville')
const trajet = hero.querySelector('.trajet')
const compteur = hero.querySelector('.compteur-actuel')
const pause = hero.querySelector('.pause')
const progression = hero.querySelector('.progression')
hero.querySelector('.compteur-total').textContent = DESTINATIONS.length

let index = 0
let visible = 0
// Première ville, déjà dans la page : son côté et son cadrage.
hero.dataset.cote = DESTINATIONS[0][3]
scenes[0].style.setProperty('--x', `${DESTINATIONS[0][4]}%`)
let minuteur = 0
let enPause = mouvementReduit
let reste = DUREE
let debut = 0

// Écran en hauteur (téléphone) : un recadrage vertical, net, au lieu d'une bande de la photo agrandie.
const enHauteur = matchMedia('(max-aspect-ratio: 4/5)')
const sources = (cle, moment) => {
  const f = (suffixe) => `img/villes/${cle}-${moment}-${suffixe}.webp?v=2`
  return enHauteur.matches
    ? { src: f('p1080'), srcset: `${f('p720')} 720w, ${f('p1080')} 1080w, ${f('p1440')} 1440w` }
    : { src: f('1920'), srcset: `${f('960')} 960w, ${f('1920')} 1920w, ${f('2880')} 2880w` }
}
const charger = (img, s) => new Promise((ok) => {
  img.closest('picture')?.querySelectorAll('source').forEach((el) => el.remove())
  img.srcset = s.srcset
  img.src = s.src
  if (img.complete && img.naturalWidth) return ok()
  img.addEventListener('load', ok, { once: true })
  img.addEventListener('error', ok, { once: true })
})
const precharger = (i) => {
  const [cle] = DESTINATIONS[i % DESTINATIONS.length]
  for (const moment of ['jour', 'nuit']) {
    const img = new Image()
    img.sizes = '100vw'
    Object.assign(img, sources(cle, moment))
  }
}

// Le pays puis la ville s'écrivent lettre par lettre, comme à la machine à écrire, et restent affichés.
const elPays = ville.querySelector('.ville-pays')
const elNom = ville.querySelector('.ville-nom')
const elDrapeau = ville.querySelector('.ville-drapeau')
const attendre = (ms) => new Promise((ok) => setTimeout(ok, ms))
let frappe = 0
const ecrireVille = async (nomPays, nomVille, code) => {
  const jeton = ++frappe
  ville.setAttribute('aria-label', `${nomPays}, ${nomVille}`)
  elDrapeau.style.backgroundImage = `url(img/drapeaux/${code}.svg)`
  relancer(elDrapeau, 'apparait')
  if (mouvementReduit) {
    elPays.textContent = nomPays
    elNom.textContent = nomVille
    return
  }
  elPays.textContent = ''
  elNom.textContent = ''
  const taper = async (el, texte, ms) => {
    el.classList.add('curseur')
    for (const c of texte) {
      if (jeton !== frappe) return false
      el.textContent += c
      await attendre(ms + Math.random() * 45)
    }
    return jeton === frappe
  }
  await attendre(250)
  if (!(await taper(elPays, nomPays, 80))) return
  elPays.classList.remove('curseur')
  await attendre(180)
  if (!(await taper(elNom, nomVille, 55))) return
  await attendre(1500)
  if (jeton === frappe) elNom.classList.remove('curseur')
}
const relancer = (el, classe) => {
  el.classList.remove(classe)
  void el.offsetWidth
  el.classList.add(classe)
}

let finBascule = 0
const afficher = async (i) => {
  index = (i + DESTINATIONS.length) % DESTINATIONS.length
  const [cle, nom, nomPays, cote, monument, drapeau] = DESTINATIONS[index]
  const suivante = scenes[1 - visible]
  suivante.dataset.ville = cle
  suivante.style.setProperty('--x', `${monument}%`)
  const [jour, nuit] = suivante.querySelectorAll('img')
  const actuel = racine.dataset.theme
  // Le mode affiché d'abord ; l'autre suit, pour un passage jour/nuit sans attente.
  await charger(actuel === 'jour' ? jour : nuit, sources(cle, actuel))
  charger(actuel === 'jour' ? nuit : jour, sources(cle, actuel === 'jour' ? 'nuit' : 'jour'))
  if (suivante.dataset.ville !== cle) return
  scenes[visible].classList.remove('visible')
  relancer(suivante, 'visible')
  visible = 1 - visible
  const ecrire = () => {
    // En grand le pays, plus parlant pour l'étudiant ; la ville reste sur le trajet.
    elPays.classList.remove('curseur')
    elNom.classList.remove('curseur')
    ecrireVille(nomPays, nom, drapeau)
    relancer(trajet, 'anime')
  }
  if (!hero.dataset.cote || hero.dataset.cote === cote || mouvementReduit) {
    hero.dataset.cote = cote
    ecrire()
  } else {
    // Le texte s'efface, change de côté, puis revient.
    hero.classList.add('bascule')
    clearTimeout(finBascule)
    finBascule = setTimeout(() => {
      hero.dataset.cote = cote
      ecrire()
      hero.classList.remove('bascule')
    }, 480)
  }
  compteur.textContent = index + 1
  relancer(progression, 'court')
  precharger(index + 1)
}

const programmer = (delai) => {
  clearTimeout(minuteur)
  debut = Date.now()
  reste = delai
  minuteur = setTimeout(() => {
    afficher(index + 1)
    programmer(DUREE)
  }, delai)
}
const mettreEnPause = (oui) => {
  enPause = oui
  pause.setAttribute('aria-pressed', String(oui))
  pause.setAttribute('aria-label', oui ? 'Reprendre le défilement des villes' : 'Mettre en pause le défilement des villes')
  hero.classList.toggle('en-pause', oui)
  if (oui) {
    clearTimeout(minuteur)
    reste = Math.max(400, reste - (Date.now() - debut))
  } else programmer(reste)
}

hero.style.setProperty('--duree', `${DUREE / 1000}s`)
ecrireVille(DESTINATIONS[0][2], DESTINATIONS[0][1], DESTINATIONS[0][5])
trajet.classList.add('anime')
progression.classList.add('court')
precharger(1)
pause.addEventListener('click', () => mettreEnPause(!enPause))
hero.querySelectorAll('[data-sens]').forEach((b) => b.addEventListener('click', () => {
  afficher(index + Number(b.dataset.sens))
  if (!enPause) programmer(DUREE)
}))
document.addEventListener('visibilitychange', () => {
  if (enPause) return
  if (document.hidden) {
    clearTimeout(minuteur)
    reste = Math.max(400, reste - (Date.now() - debut))
  } else programmer(reste)
})
if (enPause) mettreEnPause(true)
else programmer(DUREE)

/* ---------- Tarifs : 4 formules, 3 licences, estimation au dos de chaque carte ---------- */

// Prix par licence et par mois, en DA (décision de Yanis du 11 déc.).
const FORMULES = {
  silver: { nom: 'Silver', pays: '2 pays de destination', full: 1200, pro: 1000, basic: 800 },
  gold: { nom: 'Gold', pays: "jusqu'à 5 pays de destination", full: 1500, pro: 1200, basic: 1000 },
  platinum: { nom: 'Platinum', pays: "jusqu'à 10 pays de destination", full: 1800, pro: 1500, basic: 1200 },
  diamond: { nom: 'Diamond', pays: 'pays sans limite', full: 2000, pro: 1800, basic: 1500 },
}
const LICENCES = ['full', 'pro', 'basic']
// Destino Voyage au même prix que Démarches ; les deux espaces ensemble : 20 % de moins (décision de Yanis du 24 déc.).
const OFFRES = {
  demarches: { nom: 'Destino Démarches', facteur: 1 },
  voyage: { nom: 'Destino Voyage', facteur: 1 },
  deux: { nom: 'Destino Démarches et Destino Voyage (−20 %)', facteur: 1.6 },
}
const CLE_ESTIMATION = 'destino-estimation-2'
const da = (n) => `${Math.round(n).toLocaleString('fr-FR').replace(/\s/g, '\u00a0')}\u00a0DA`
const nombre = (n) => Math.round(n).toLocaleString('fr-FR').replace(/\s/g, '\u00a0')

// Une seule estimation pour tout le site : la formule choisie et le nombre de licences.
const etat = { offre: 'demarches', formule: 'silver', full: 1, pro: 0, basic: 2 }
try {
  const garde = JSON.parse(localStorage.getItem(CLE_ESTIMATION) || '{}')
  if (FORMULES[garde.formule]) etat.formule = garde.formule
  if (OFFRES[garde.offre]) etat.offre = garde.offre
  for (const l of LICENCES) if (Number.isInteger(garde[l])) etat[l] = garde[l]
} catch (e) {}

const prixLicence = (cle, l) => FORMULES[cle][l] * OFFRES[etat.offre].facteur
const totalPour = (cle) => LICENCES.reduce((s, l) => s + etat[l] * prixLicence(cle, l), 0)
const resumeEstimation = () => {
  const f = FORMULES[etat.formule]
  return `Mon estimation : ${OFFRES[etat.offre].nom}, formule ${f.nom} (${f.pays}), ${etat.full} licence${etat.full > 1 ? 's' : ''} Full, ${etat.pro} Pro, ${etat.basic} Basic, soit ${da(totalPour(etat.formule))} par mois.`
}
const texteEstimation = () => `Bonjour, je voudrais en savoir plus sur Destino. ${resumeEstimation()}`

const ecrire = (nom, texte) => document.querySelectorAll(`[data-sortie="${nom}"]`).forEach((el) => {
  if (el.tagName === 'INPUT') el.value = texte
  else if (el.textContent !== texte) el.textContent = texte
})

const borner = (champ, n) => Math.min(Number(champ.max), Math.max(Number(champ.min), Number.isFinite(n) ? Math.round(n) : Number(champ.min)))

const majEstimation = () => {
  document.querySelectorAll('.formule-carte').forEach((carte) => {
    const cle = carte.dataset.formule
    carte.querySelector('[data-total]').textContent = nombre(totalPour(cle))
    for (const l of LICENCES) { const t = carte.querySelector(`label[for="l-${cle}-${l}"] span`); if (t) t.textContent = `${da(prixLicence(cle, l))} par mois` }
    carte.querySelectorAll('[data-licence]').forEach((champ) => {
      if (document.activeElement !== champ || champ.value !== '') champ.value = etat[champ.dataset.licence]
    })
  })
  document.querySelectorAll('[data-pas]').forEach((b) => {
    const champ = document.getElementById(b.dataset.pour)
    const v = etat[champ.dataset.licence]
    b.disabled = b.dataset.pas === '-1' ? v <= Number(champ.min) : v >= Number(champ.max)
  })
  document.querySelectorAll('[data-offre]').forEach((b, i) => {
    const choisi = b.dataset.offre === etat.offre
    b.setAttribute('aria-checked', String(choisi))
    if (choisi) b.parentElement.style.setProperty('--i', i)
  })
  ecrire('formule', FORMULES[etat.formule].nom)
  ecrire('total', nombre(totalPour(etat.formule)))
  ecrire('resume', resumeEstimation())
  try { localStorage.setItem(CLE_ESTIMATION, JSON.stringify(etat)) } catch (err) {}
}

const choisirFormule = (carte) => { etat.formule = carte.dataset.formule }
document.querySelectorAll('[data-licence]').forEach((champ) => {
  champ.addEventListener('input', () => {
    if (champ.value === '') return
    etat[champ.dataset.licence] = borner(champ, Number(champ.value))
    choisirFormule(champ.closest('.formule-carte'))
    majEstimation()
  })
  champ.addEventListener('change', () => {
    etat[champ.dataset.licence] = borner(champ, Number(champ.value))
    champ.value = etat[champ.dataset.licence]
    majEstimation()
  })
})
document.querySelectorAll('[data-offre]').forEach((b) => b.addEventListener('click', () => {
  etat.offre = b.dataset.offre
  majEstimation()
}))
document.querySelectorAll('[data-pas]').forEach((b) => b.addEventListener('click', () => {
  const champ = document.getElementById(b.dataset.pour)
  const l = champ.dataset.licence
  etat[l] = borner(champ, etat[l] + Number(b.dataset.pas))
  choisirFormule(champ.closest('.formule-carte'))
  majEstimation()
}))

// Retourner une carte : le dos sert à l'estimation.
const tourner = (carte, dos) => {
  carte.classList.toggle('tournee', dos)
  carte.querySelector('.carte-recto').inert = dos
  carte.querySelector('.carte-verso').inert = !dos
  if (dos) {
    choisirFormule(carte)
    majEstimation()
    carte.style.setProperty('--rx', '0deg')
    carte.style.setProperty('--ry', '0deg')
  }
  setTimeout(() => (dos ? carte.querySelector('.carte-verso .pas[data-pas="1"]') : carte.querySelector('[data-tourner]')).focus({ preventScroll: true }), mouvementReduit ? 0 : 450)
}
document.querySelectorAll('[data-tourner]').forEach((b) => b.addEventListener('click', () => tourner(b.closest('.formule-carte'), true)))
document.querySelectorAll('[data-retourner]').forEach((b) => b.addEventListener('click', () => tourner(b.closest('.formule-carte'), false)))

// Aller à l'estimation : la page se pose pile sous l'en-tête, sur la carte de la formule choisie.
const allerEstimation = (retourner) => {
  const zone = document.getElementById('formules')
  const piste = zone.querySelector('.formules-piste')
  const carte = zone.querySelector(`.formule-carte[data-formule="${etat.formule}"]`)
  const entete = document.querySelector('.barre').getBoundingClientRect().bottom
  const haut = zone.getBoundingClientRect().top + scrollY - entete - 20
  const doux = mouvementReduit ? 'auto' : 'smooth'
  scrollTo({ top: Math.max(0, haut), behavior: doux })
  piste.scrollTo({ left: carte.offsetLeft - piste.offsetLeft - parseFloat(getComputedStyle(piste).paddingLeft), behavior: doux })
  if (retourner && !carte.classList.contains('tournee')) setTimeout(() => tourner(carte, true), mouvementReduit ? 0 : 650)
}
document.querySelectorAll('[data-vers-estimation]').forEach((lien) => lien.addEventListener('click', (e) => {
  e.preventDefault()
  allerEstimation(lien.dataset.versEstimation === 'retourner')
}))
majEstimation()

/* ---------- Cartes : défilement à la souris, flèches, reflet qui suit le pointeur ---------- */

const piste = document.querySelector('.formules-piste')
const fleches = [...document.querySelectorAll('[data-defiler]')]
const pas = () => (piste.querySelector('.formule-carte')?.getBoundingClientRect().width ?? 300) + 24
const majFleches = () => {
  const fin = piste.scrollWidth - piste.clientWidth - 24
  fleches.forEach((b) => { b.disabled = b.dataset.defiler === '-1' ? piste.scrollLeft <= 4 : piste.scrollLeft >= fin })
  document.querySelector('.formules-commandes').hidden = fin <= 0
}
fleches.forEach((b) => b.addEventListener('click', () => {
  piste.scrollBy({ left: Number(b.dataset.defiler) * pas(), behavior: mouvementReduit ? 'auto' : 'smooth' })
}))
piste.addEventListener('scroll', majFleches, { passive: true })
addEventListener('resize', majFleches)
majFleches()

// Glisser à la souris (au doigt, le navigateur s'en charge).
let saisie = null
piste.addEventListener('pointerdown', (e) => {
  if (e.pointerType !== 'mouse' || e.button !== 0 || e.target.closest('button, a')) return
  saisie = { x: e.clientX, depart: piste.scrollLeft, bouge: false }
})
addEventListener('pointermove', (e) => {
  if (!saisie) return
  const dx = e.clientX - saisie.x
  if (!saisie.bouge && Math.abs(dx) > 4) { saisie.bouge = true; piste.classList.add('saisie') }
  if (saisie.bouge) piste.scrollLeft = saisie.depart - dx
})
addEventListener('pointerup', () => {
  if (!saisie) return
  const bouge = saisie.bouge
  saisie = null
  piste.classList.remove('saisie')
  if (bouge) {
    // On se cale sur la carte la plus proche.
    const i = Math.round(piste.scrollLeft / pas())
    piste.scrollTo({ left: i * pas(), behavior: mouvementReduit ? 'auto' : 'smooth' })
  }
})

if (!mouvementReduit && matchMedia('(hover: hover)').matches) {
  document.querySelectorAll('.formule-carte').forEach((carte) => {
    carte.addEventListener('pointermove', (e) => {
      if (saisie?.bouge || carte.classList.contains('tournee')) return
      const r = carte.getBoundingClientRect()
      const x = (e.clientX - r.left) / r.width
      const y = (e.clientY - r.top) / r.height
      carte.style.setProperty('--mx', `${(x * 100).toFixed(1)}%`)
      carte.style.setProperty('--my', `${(y * 100).toFixed(1)}%`)
      carte.style.setProperty('--ry', `${((x - 0.5) * 7).toFixed(2)}deg`)
      carte.style.setProperty('--rx', `${((0.5 - y) * 6).toFixed(2)}deg`)
    })
    carte.addEventListener('pointerleave', () => {
      carte.style.setProperty('--rx', '0deg')
      carte.style.setProperty('--ry', '0deg')
    })
  })
}

/* ---------- Le rappel de l'estimation, en bas de l'écran ---------- */

const rappel = document.querySelector('.rappel')
const zonesSansRappel = [hero, document.querySelector('.formules'), document.getElementById('demo'), document.getElementById('equipe')]
const visibles = new Set()
const observateurRappel = new IntersectionObserver((entrees) => {
  entrees.forEach((en) => (en.isIntersecting ? visibles.add(en.target) : visibles.delete(en.target)))
  // Caché sur le héro, sur les cartes et sur le formulaire, qui montrent déjà le prix.
  rappel.toggleAttribute('data-cache', visibles.size > 0)
}, { threshold: 0.12 })
zonesSansRappel.forEach((z) => observateurRappel.observe(z))

/* ---------- Demande de démo ---------- */

const formulaire = document.querySelector('.demande')
const champs = ['nom', 'cyber', 'email', 'message'].map((n) => formulaire.elements[n])
const obligatoires = champs.slice(0, 3)
const etatDemande = formulaire.querySelector('.demande-etat')
const CLE_BROUILLON = 'destino-demande'

// Le brouillon reste seulement dans ce navigateur (stockage local), jamais envoyé sans clic.
try {
  const brouillon = JSON.parse(localStorage.getItem(CLE_BROUILLON) || '{}')
  champs.forEach((c) => { if (brouillon[c.name]) c.value = brouillon[c.name] })
} catch (e) {}
const garder = () => {
  try {
    const valeurs = Object.fromEntries(champs.map((c) => [c.name, c.value]))
    if (champs.some((c) => c.value.trim())) localStorage.setItem(CLE_BROUILLON, JSON.stringify(valeurs))
    else localStorage.removeItem(CLE_BROUILLON)
  } catch (e) {}
}
champs.forEach((c) => c.addEventListener('input', () => {
  c.removeAttribute('aria-invalid')
  if (etatDemande.classList.contains('erreur')) message('')
  garder()
}))

const emailValide = (t) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(t.trim())
const message = (texte, erreur = false) => {
  etatDemande.textContent = texte
  etatDemande.classList.toggle('erreur', erreur)
}

const texteWhatsapp = () => {
  const [nom, cyber, , mot] = champs.map((c) => c.value.trim())
  let t = 'Bonjour, je voudrais essayer Destino avec mon agence'
  if (cyber) t += ` pour ${cyber}`
  t += '.'
  if (nom) t += ` Je suis ${nom}.`
  if (mot) t += ` ${mot}`
  return t
}
document.querySelectorAll('[data-whatsapp]').forEach((lien) => lien.addEventListener('click', (e) => {
  e.preventDefault()
  const texte = lien.dataset.whatsapp === 'estimation' ? texteEstimation() : `${texteWhatsapp()} ${resumeEstimation()}`
  const base = REGLAGES.whatsapp ? `https://wa.me/${REGLAGES.whatsapp}` : 'https://wa.me/'
  window.open(`${base}?text=${encodeURIComponent(texte)}`, '_blank', 'noopener')
}))

formulaire.addEventListener('submit', async (e) => {
  e.preventDefault()
  const vides = obligatoires.filter((c) => !c.value.trim())
  vides.forEach((c) => c.setAttribute('aria-invalid', 'true'))
  if (vides.length) {
    vides[0].focus()
    return message('Remplissez votre nom, le nom de votre agence et votre e-mail.', true)
  }
  if (!emailValide(champs[2].value)) {
    champs[2].setAttribute('aria-invalid', 'true')
    champs[2].focus()
    return message('Cette adresse e-mail semble incomplète. Exemple : nom@exemple.com.', true)
  }
  if (!REGLAGES.formulaire) return message("L'envoi n'est pas encore branché. Écrivez-nous sur WhatsApp en attendant.", true)
  const bouton = formulaire.querySelector('[type=submit]')
  bouton.disabled = true
  message('Envoi en cours…')
  try {
    const donnees = Object.fromEntries(new FormData(formulaire))
    // Piège à robots : ce champ caché reste vide pour une vraie personne.
    if (donnees._honey) return message('Demande envoyée.')
    // Envoi en FormData : requête simple, sans contrôle CORS préalable.
    const envoi = new FormData()
    const champs = {
      access_key: REGLAGES.formulaire,
      subject: `Demande de démo Destino : ${donnees.cyber}`,
      from_name: 'Site Destino',
      Nom: donnees.nom,
      Cyber: donnees.cyber,
      // « email » : la réponse part directement vers le visiteur.
      email: donnees.email.trim(),
      Message: donnees.message.trim() || '(pas de message)',
      Estimation: donnees.estimation,
    }
    for (const [cle, valeur] of Object.entries(champs)) envoi.append(cle, valeur ?? '')
    const reponse = await fetch('https://api.web3forms.com/submit', { method: 'POST', headers: { Accept: 'application/json' }, body: envoi })
    const retour = await reponse.json().catch(() => ({}))
    if (!reponse.ok || String(retour.success) !== 'true') throw new Error(String(reponse.status))
    localStorage.removeItem(CLE_BROUILLON)
    formulaire.reset()
    message('Demande envoyée. Nous vous répondons par e-mail pour fixer la présentation.')
  } catch (err) {
    message("La demande n'est pas partie. Vérifiez votre connexion et réessayez, ou écrivez-nous sur WhatsApp.", true)
  } finally {
    bouton.disabled = false
  }
})

// En-tête : le lien de la section où l'on se trouve passe en or.
const liensBarre = [...document.querySelectorAll('.barre-liens a')]
const sectionsBarre = liensBarre.map((a) => document.querySelector(a.getAttribute('href'))).filter(Boolean)
const suivreSection = new IntersectionObserver((entrees) => {
  for (const e of entrees) {
    if (!e.isIntersecting) continue
    liensBarre.forEach((a) => a.classList.toggle('actif', a.getAttribute('href') === '#' + e.target.id))
  }
}, { rootMargin: '-45% 0px -50% 0px' })
sectionsBarre.forEach((s) => suivreSection.observe(s))

// Navigateurs sans « popover » : la fenêtre d'aide s'ouvre quand même.
if (!HTMLElement.prototype.hasOwnProperty('popover')) {
  const aide = document.getElementById('aide-licences')
  aide.hidden = true
  aide.classList.add('aide-secours')
  document.querySelectorAll('[popovertarget="aide-licences"]').forEach((b) => b.addEventListener('click', () => {
    aide.hidden = b.getAttribute('popovertargetaction') === 'hide' ? true : !aide.hidden
  }))
}
