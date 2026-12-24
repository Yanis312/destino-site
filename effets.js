// Destinations : la piste avance de gauche à droite pendant que la section reste collée à l'écran.
(() => {
  const section = document.querySelector('.destinations');
  const piste = section && section.querySelector('.dest-piste');
  if (!piste) return;
  const ok = matchMedia('(min-width: 960px) and (prefers-reduced-motion: no-preference)');
  let distance = 0;
  const mesurer = () => {
    section.classList.toggle('anime', ok.matches);
    piste.style.transform = '';
    if (!ok.matches) return;
    distance = Math.max(0, piste.scrollWidth - innerWidth);
    section.style.setProperty('--hauteur', `${innerHeight + distance}px`);
    avancer();
  };
  const avancer = () => {
    if (!ok.matches) return;
    const debut = section.offsetTop;
    const p = Math.min(1, Math.max(0, (scrollY - debut) / (section.offsetHeight - innerHeight || 1)));
    piste.style.transform = `translate3d(${-p * distance}px, 0, 0)`;
  };
  addEventListener('scroll', () => requestAnimationFrame(avancer), { passive: true });
  addEventListener('resize', mesurer);
  ok.addEventListener('change', mesurer);
  addEventListener('load', mesurer);
  mesurer();
})();

// Deux espaces : le bouton fait passer tout le site de l'or (Démarches) au violet (Voyage).
(() => {
  const groupe = document.querySelector('.bascule-espace')
  if (!groupe) return
  const boutons = [...groupe.querySelectorAll('button')]
  const curseur = groupe.querySelector('.bascule-curseur')
  const placer = () => {
    const b = boutons.find((x) => x.getAttribute('aria-pressed') === 'true')
    curseur.style.setProperty('--l', `${b.offsetWidth}px`)
    curseur.style.setProperty('--d', `${b.offsetLeft - 6}px`)
  }
  const appliquer = (espace) => {
    document.documentElement.dataset.espace = espace
    boutons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.espace === espace)))
    document.querySelectorAll('.espace-panneau').forEach((p) => { p.hidden = p.dataset.panneau !== espace })
    placer()
  }
  const reduit = matchMedia('(prefers-reduced-motion: reduce)')
  boutons.forEach((b) => b.addEventListener('click', (e) => {
    if (b.getAttribute('aria-pressed') === 'true') return
    const r = b.getBoundingClientRect()
    document.documentElement.style.setProperty('--vt-x', `${r.left + r.width / 2}px`)
    document.documentElement.style.setProperty('--vt-y', `${r.top + r.height / 2}px`)
    if (document.startViewTransition && !reduit.matches) {
      document.documentElement.classList.add('vt-espace')
      document.startViewTransition(() => appliquer(b.dataset.espace)).finished.finally(() => document.documentElement.classList.remove('vt-espace'))
    }
    else appliquer(b.dataset.espace)
  }))
  addEventListener('resize', placer)
  addEventListener('load', placer)
  placer()
})();

// Durée de paiement : 1 mois, 6 mois (-10 %), 12 mois (2 mois offerts). Les prix défilent jusqu'à la nouvelle valeur.
addEventListener('DOMContentLoaded', () => {
  const groupe = document.querySelector('.durees-temps')
  if (!groupe || typeof FORMULES === 'undefined') return
  const FACTEUR = { 1: 1, 6: 0.9, 12: 10 / 12 }
  let mois = 1
  const fmt = (n) => Math.round(n).toLocaleString('fr-FR').replace(/\s/g, ' ')
  const reduit = matchMedia('(prefers-reduced-motion: reduce)').matches
  const animer = (el, vers) => {
    const de = Number(el.dataset.valeur ?? vers)
    el.dataset.valeur = vers
    if (reduit || de === vers) { el.textContent = fmt(vers); return }
    const t0 = performance.now()
    const pas = (t) => {
      const p = Math.min(1, (t - t0) / 650)
      const e = 1 - Math.pow(1 - p, 3)
      el.textContent = fmt(de + (vers - de) * e)
      if (p < 1) requestAnimationFrame(pas)
    }
    requestAnimationFrame(pas)
    el.classList.remove('chiffre-bouge'); void el.offsetWidth; el.classList.add('chiffre-bouge')
  }
  document.querySelectorAll('.formule-carte').forEach((carte) => {
    const prix = carte.querySelector('.carte-prix')
    prix.insertAdjacentHTML('beforebegin', '<span class="prix-barre" aria-hidden="true"></span>')
    prix.insertAdjacentHTML('afterend', '<p class="prix-duree"></p>')
    carte.querySelector('.verso-total')?.insertAdjacentHTML('afterend', '<p class="verso-duree"></p>')
    const b = prix.querySelector('b'); b.dataset.valeur = FORMULES[carte.dataset.formule].full
  })
  const maj = () => {
    const f = FACTEUR[mois]
    document.querySelectorAll('.formule-carte').forEach((carte) => {
      const cle = carte.dataset.formule
      const deux = typeof etat !== 'undefined' && etat.offre === 'deux'
      const base = typeof prixLicence === 'function' ? prixLicence(cle, 'full') : FORMULES[cle].full
      const plein = FORMULES[cle].full * (deux ? 2 : 1)
      const remises = [deux ? '−20 %' : '', mois === 6 ? '−10 %' : mois === 12 ? '2 mois offerts' : ''].filter(Boolean).join(' et ')
      animer(carte.querySelector('.carte-prix b'), base * f)
      carte.querySelector('.prix-barre').innerHTML = remises ? `<s>${fmt(plein)} DA</s><span class="remise-carte">${remises}</span>` : ''
      carte.querySelector('.prix-duree').textContent = mois === 1 ? 'Payé chaque mois, sans engagement' : `Soit ${fmt(base * f * mois)} DA payés pour ${mois} mois`
      const total = typeof totalPour === 'function' ? totalPour(cle) : 0
      const v = carte.querySelector('.verso-duree')
      if (v) v.innerHTML = mois === 1 ? '' : `Sur ${mois} mois : <b>${fmt(total * f * mois)} DA</b> au lieu de ${fmt(total * mois)} DA`
    })
  }
  groupe.querySelectorAll('button').forEach((btn, i) => btn.addEventListener('click', () => {
    mois = Number(btn.dataset.mois)
    groupe.querySelectorAll('button').forEach((x) => x.setAttribute('aria-checked', String(x === btn)))
    groupe.style.setProperty('--i', i)
    maj()
  }))
  document.addEventListener('click', (e) => { if (e.target.closest('[data-pas], [data-offre]')) setTimeout(maj, 0) })
  document.addEventListener('input', (e) => { if (e.target.matches('[data-licence]')) setTimeout(maj, 0) })
  maj()
})
