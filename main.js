/* ============================================
   TASKMASTER — Logique principale
   ============================================ */

// ---- Données initiales ----
const DEMO_TACHES = [
  {
    id: 1, titre: "Réviser le rapport mensuel",
    desc: "Vérifier les chiffres du mois et préparer le résumé pour l'équipe",
    categorie: "travail", priorite: "haute", statut: "todo",
    echeance: today(0), urgente: true, creee: Date.now()
  },
  {
    id: 2, titre: "Appeler le médecin",
    desc: "Prendre rendez-vous pour le bilan annuel",
    categorie: "sante", priorite: "moyenne", statut: "todo",
    echeance: today(1), urgente: false, creee: Date.now()
  },
  {
    id: 3, titre: "Courses au marché",
    desc: "Tomates, oignons, mil, huile, savon",
    categorie: "courses", priorite: "basse", statut: "en-cours",
    echeance: today(0), urgente: false, creee: Date.now()
  },
  {
    id: 4, titre: "Lire 30 pages",
    desc: "Continuer le livre sur la productivité",
    categorie: "perso", priorite: "basse", statut: "en-cours",
    echeance: today(2), urgente: false, creee: Date.now()
  },
  {
    id: 5, titre: "Envoyer email à Mohamed",
    desc: "Confirmer la réunion de vendredi prochain",
    categorie: "travail", priorite: "moyenne", statut: "termine",
    echeance: today(-1), urgente: false, creee: Date.now()
  }
];

// ---- State ----
let taches = [];
let filtreStatut = 'tous';
let filtreCategorie = 'toutes';
let filtreTexte = '';
let vueActuelle = 'kanban'; // kanban | liste
let editId = null;

// ---- Utilitaires date ----
function today(delta = 0) {
  const d = new Date();
  d.setDate(d.getDate() + delta);
  return d.toISOString().split('T')[0];
}

function formaterDate(str) {
  if (!str) return '';
  const d = new Date(str + 'T00:00:00');
  const j = ['dim','lun','mar','mer','jeu','ven','sam'][d.getDay()];
  const m = ['jan','fév','mar','avr','mai','jun','jul','aoû','sep','oct','nov','déc'][d.getMonth()];
  return `${j} ${d.getDate()} ${m}`;
}

function estRetard(str) {
  if (!str) return false;
  return str < today(0);
}

// ---- Persistence ----
function sauvegarder() {
  localStorage.setItem('taskmaster_taches', JSON.stringify(taches));
}

function charger() {
  const data = localStorage.getItem('taskmaster_taches');
  if (data) {
    taches = JSON.parse(data);
  } else {
    taches = [...DEMO_TACHES];
    sauvegarder();
  }
}

// ---- Génération ID ----
function genId() {
  return Date.now() + Math.floor(Math.random() * 1000);
}

// ---- Filtres ----
function tachesFiltrees() {
  return taches.filter(t => {
    const okStatut = filtreStatut === 'tous'
      ? true
      : filtreStatut === 'urgentes'
        ? t.urgente && t.statut !== 'termine'
        : t.statut === filtreStatut;
    const okCat = filtreCategorie === 'toutes' || t.categorie === filtreCategorie;
    const okTexte = !filtreTexte || t.titre.toLowerCase().includes(filtreTexte.toLowerCase());
    return okStatut && okCat && okTexte;
  });
}

// ---- Stats ----
function compterParStatut(statut) {
  if (statut === 'tous') return taches.length;
  if (statut === 'urgentes') return taches.filter(t => t.urgente && t.statut !== 'termine').length;
  return taches.filter(t => t.statut === statut).length;
}

function compterParCat(cat) {
  return taches.filter(t => t.categorie === cat).length;
}

function pctTermine() {
  if (!taches.length) return 0;
  return Math.round((taches.filter(t => t.statut === 'termine').length / taches.length) * 100);
}

// ============================================
//   RENDU
// ============================================

function rendreSidebar() {
  // Date
  const d = new Date();
  const jours = ['Dimanche','Lundi','Mardi','Mercredi','Jeudi','Vendredi','Samedi'];
  const mois = ['Janvier','Février','Mars','Avril','Mai','Juin','Juillet','Août','Septembre','Octobre','Novembre','Décembre'];
  document.getElementById('date-jour').textContent = String(d.getDate()).padStart(2,'0');
  document.getElementById('date-mois').textContent = jours[d.getDay()] + ' · ' + mois[d.getMonth()] + ' ' + d.getFullYear();

  // Counts
  document.getElementById('cnt-tous').textContent     = compterParStatut('tous');
  document.getElementById('cnt-actives').textContent  = compterParStatut('todo') + compterParStatut('en-cours');
  document.getElementById('cnt-termines').textContent = compterParStatut('termine');
  document.getElementById('cnt-urgentes').textContent = compterParStatut('urgentes');

  // Progression
  const pct = pctTermine();
  document.getElementById('prog-bar').style.width = pct + '%';
  document.getElementById('prog-pct').textContent = pct + '%';
  document.getElementById('prog-detail').textContent = taches.filter(t => t.statut === 'termine').length + ' / ' + taches.length;

  // Catégories
  const cats = ['travail','perso','sante','courses','autre'];
  const icons = { travail:'💼', perso:'🏠', sante:'❤️', courses:'🛒', autre:'✨' };
  const ul = document.getElementById('cat-list');
  ul.innerHTML = `<li>
    <button class="cat-btn ${filtreCategorie==='toutes'?'actif':''}" data-cat="toutes">
      <span class="cat-label">🗂️ Toutes</span>
      <span class="cat-badge">${taches.length}</span>
    </button>
  </li>` + cats.map(c => `<li>
    <button class="cat-btn ${filtreCategorie===c?'actif':''}" data-cat="${c}">
      <span class="cat-label">${icons[c]} ${c.charAt(0).toUpperCase()+c.slice(1)}</span>
      <span class="cat-badge">${compterParCat(c)}</span>
    </button>
  </li>`).join('');

  ul.querySelectorAll('.cat-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      filtreCategorie = btn.dataset.cat;
      rendreTout();
    });
  });

  // Activer stat items
  document.querySelectorAll('.stat-item').forEach(el => {
    el.classList.toggle('actif', el.dataset.filtre === filtreStatut);
  });
}

function rendreKanban() {
  const colonnes = { 'todo': 'col-todo', 'en-cours': 'col-en-cours', 'termine': 'col-termine' };
  const filtrees = tachesFiltrees();

  Object.entries(colonnes).forEach(([statut, colId]) => {
    const list = document.getElementById(colId + '-list');
    const count = document.getElementById(colId + '-count');
    const items = filtrees.filter(t => t.statut === statut);
    count.textContent = items.length;

    if (!items.length) {
      list.innerHTML = `<div class="vide"><div class="vide-icon">
        ${statut==='todo'?'📋':statut==='en-cours'?'⚡':'✅'}
      </div><p>Aucune tâche</p></div>`;
    } else {
      list.innerHTML = items.map(t => carteHTML(t)).join('');
    }
  });

  bindCartes();
}

function rendreListe() {
  const filtrees = tachesFiltrees();
  const el = document.getElementById('liste-container');

  if (!filtrees.length) {
    el.innerHTML = `<div class="vide" style="padding:3rem"><div class="vide-icon">🔍</div><p>Aucune tâche trouvée</p></div>`;
    return;
  }

  el.innerHTML = filtrees.map(t => `
    <div class="liste-item ${t.statut==='termine'?'terminee':''}" data-id="${t.id}">
      <div class="liste-check ${t.statut==='termine'?'coche':''}" data-id="${t.id}" title="Marquer comme terminé">
        ${t.statut==='termine'?'✓':''}
      </div>
      <div class="liste-titre ${t.statut==='termine'?'barre':''}">${t.titre}</div>
      <span class="tag-cat ${t.categorie}">${t.categorie}</span>
      <span class="tag-prio ${t.priorite}">${t.priorite}</span>
      ${t.echeance ? `<span class="tache-echeance ${estRetard(t.echeance)&&t.statut!=='termine'?'retard':''}">📅 ${formaterDate(t.echeance)}</span>` : ''}
      <div class="liste-actions">
        <button class="action-btn edit" data-id="${t.id}" title="Modifier">✏️</button>
        <button class="action-btn suppr" data-id="${t.id}" title="Supprimer">🗑️</button>
      </div>
    </div>
  `).join('');

  // Bindings liste
  el.querySelectorAll('.liste-check').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const id = parseInt(btn.dataset.id);
      toggleTermine(id);
    });
  });
  el.querySelectorAll('.action-btn.edit').forEach(btn => {
    btn.addEventListener('click', () => ouvrirEdition(parseInt(btn.dataset.id)));
  });
  el.querySelectorAll('.action-btn.suppr').forEach(btn => {
    btn.addEventListener('click', () => supprimerTache(parseInt(btn.dataset.id)));
  });
}

function carteHTML(t) {
  const retard = estRetard(t.echeance) && t.statut !== 'termine';
  return `
  <div class="tache-card ${t.statut==='termine'?'terminee':''} ${t.urgente?'urgente':''}" data-id="${t.id}">
    <div class="tache-top">
      <div class="tache-titre">${t.titre}</div>
      <div class="tache-actions">
        ${t.statut !== 'termine' ? `<button class="action-btn check" data-id="${t.id}" title="Terminer">✓</button>` : ''}
        <button class="action-btn edit" data-id="${t.id}" title="Modifier">✏</button>
        <button class="action-btn suppr" data-id="${t.id}" title="Supprimer">✕</button>
      </div>
    </div>
    ${t.desc ? `<div class="tache-desc">${t.desc}</div>` : ''}
    <div class="tache-meta">
      <span class="tag-cat ${t.categorie}">${t.categorie}</span>
      <span class="tag-prio ${t.priorite}">${t.priorite}</span>
      ${t.echeance ? `<span class="tache-echeance ${retard?'retard':''}" title="Échéance">📅 ${formaterDate(t.echeance)}</span>` : ''}
    </div>
  </div>`;
}

function bindCartes() {
  document.querySelectorAll('.action-btn.check').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = parseInt(btn.dataset.id);
      changerStatut(id, 'termine');
    });
  });
  document.querySelectorAll('.action-btn.edit').forEach(btn => {
    btn.addEventListener('click', () => ouvrirEdition(parseInt(btn.dataset.id)));
  });
  document.querySelectorAll('.action-btn.suppr').forEach(btn => {
    btn.addEventListener('click', () => supprimerTache(parseInt(btn.dataset.id)));
  });
  document.querySelectorAll('.tache-card').forEach(card => {
    card.addEventListener('dblclick', () => {
      const id = parseInt(card.dataset.id);
      const t = taches.find(x => x.id === id);
      if (t && t.statut !== 'termine') {
        const order = ['todo','en-cours','termine'];
        const idx = order.indexOf(t.statut);
        changerStatut(id, order[(idx+1) % order.length]);
      }
    });
  });
}

function rendreTout() {
  rendreSidebar();
  if (vueActuelle === 'kanban') {
    rendreKanban();
  } else {
    rendreListe();
  }
}

// ============================================
//   ACTIONS
// ============================================

function changerStatut(id, statut) {
  const t = taches.find(x => x.id === id);
  if (!t) return;
  t.statut = statut;
  sauvegarder();
  rendreTout();
  toast(statut === 'termine' ? '✅ Tâche terminée !' : '🔄 Statut mis à jour', 'succes');
}

function toggleTermine(id) {
  const t = taches.find(x => x.id === id);
  if (!t) return;
  t.statut = t.statut === 'termine' ? 'todo' : 'termine';
  sauvegarder();
  rendreTout();
}

function supprimerTache(id) {
  if (!confirm('Supprimer cette tâche ?')) return;
  taches = taches.filter(x => x.id !== id);
  sauvegarder();
  rendreTout();
  toast('🗑️ Tâche supprimée', 'erreur');
}

function ouvrirEdition(id) {
  const t = taches.find(x => x.id === id);
  if (!t) return;
  editId = id;
  document.getElementById('modal-titre-h2').textContent = '✏️ Modifier la tâche';
  document.getElementById('f-titre').value = t.titre;
  document.getElementById('f-desc').value = t.desc || '';
  document.getElementById('f-categorie').value = t.categorie;
  document.getElementById('f-priorite').value = t.priorite;
  document.getElementById('f-statut').value = t.statut;
  document.getElementById('f-echeance').value = t.echeance || '';
  document.getElementById('f-urgente').checked = t.urgente;
  ouvrirModal();
}

function ouvrirNouvelle(statutInit = 'todo') {
  editId = null;
  document.getElementById('modal-titre-h2').textContent = '✨ Nouvelle tâche';
  document.getElementById('form-tache').reset();
  document.getElementById('f-statut').value = statutInit;
  ouvrirModal();
}

function ouvrirModal() {
  document.getElementById('modal').classList.add('open');
  document.getElementById('f-titre').focus();
}

function fermerModal() {
  document.getElementById('modal').classList.remove('open');
  editId = null;
}

// ============================================
//   INIT
// ============================================

document.addEventListener('DOMContentLoaded', () => {
  charger();

  // Navigation sidebar stats
  document.querySelectorAll('.stat-item').forEach(el => {
    el.addEventListener('click', () => {
      filtreStatut = el.dataset.filtre;
      rendreTout();
    });
  });

  // Bouton ajouter principal
  document.getElementById('btn-ajouter').addEventListener('click', () => ouvrirNouvelle());

  // Boutons ajouter dans colonnes
  document.querySelectorAll('.btn-add-col').forEach(btn => {
    btn.addEventListener('click', () => ouvrirNouvelle(btn.dataset.statut || 'todo'));
  });

  // Fermer modal
  document.getElementById('modal-close').addEventListener('click', fermerModal);
  document.getElementById('btn-annuler').addEventListener('click', fermerModal);
  document.getElementById('modal').addEventListener('click', e => {
    if (e.target === document.getElementById('modal')) fermerModal();
  });

  // Soumettre formulaire
  document.getElementById('form-tache').addEventListener('submit', e => {
    e.preventDefault();
    const titre = document.getElementById('f-titre').value.trim();
    if (!titre) { toast('⚠️ Le titre est obligatoire', 'erreur'); return; }

    const data = {
      titre,
      desc:      document.getElementById('f-desc').value.trim(),
      categorie: document.getElementById('f-categorie').value,
      priorite:  document.getElementById('f-priorite').value,
      statut:    document.getElementById('f-statut').value,
      echeance:  document.getElementById('f-echeance').value,
      urgente:   document.getElementById('f-urgente').checked,
    };

    if (editId !== null) {
      const idx = taches.findIndex(x => x.id === editId);
      if (idx !== -1) taches[idx] = { ...taches[idx], ...data };
      toast('✅ Tâche modifiée', 'succes');
    } else {
      taches.unshift({ id: genId(), creee: Date.now(), ...data });
      toast('✨ Nouvelle tâche ajoutée !', 'succes');
    }

    sauvegarder();
    fermerModal();
    rendreTout();
  });

  // Recherche
  document.getElementById('recherche').addEventListener('input', e => {
    filtreTexte = e.target.value;
    rendreTout();
  });

  // Vue kanban / liste
  document.getElementById('vue-kanban').addEventListener('click', () => {
    vueActuelle = 'kanban';
    document.getElementById('vue-kanban').classList.add('actif');
    document.getElementById('vue-liste').classList.remove('actif');
    document.getElementById('kanban-view').classList.remove('cache');
    document.getElementById('liste-view').classList.remove('actif');
    rendreTout();
  });

  document.getElementById('vue-liste').addEventListener('click', () => {
    vueActuelle = 'liste';
    document.getElementById('vue-liste').classList.add('actif');
    document.getElementById('vue-kanban').classList.remove('actif');
    document.getElementById('kanban-view').classList.add('cache');
    document.getElementById('liste-view').classList.add('actif');
    rendreTout();
  });

  // Chips de filtre rapide
  document.querySelectorAll('.chip').forEach(chip => {
    chip.addEventListener('click', () => {
      document.querySelectorAll('.chip').forEach(c => c.classList.remove('actif'));
      chip.classList.add('actif');
      filtreStatut = chip.dataset.filtre;
      rendreTout();
    });
  });

  // Escape pour fermer modal
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') fermerModal();
  });

  // Premier rendu
  rendreTout();
});

// ============================================
//   TOAST
// ============================================
function toast(msg, type = 'info') {
  const container = document.getElementById('toast-container');
  const el = document.createElement('div');
  el.className = `toast ${type}`;
  el.textContent = msg;
  container.appendChild(el);
  requestAnimationFrame(() => {
    requestAnimationFrame(() => el.classList.add('show'));
  });
  setTimeout(() => {
    el.classList.remove('show');
    setTimeout(() => el.remove(), 400);
  }, 2800);
}
