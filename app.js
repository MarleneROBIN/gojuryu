// ═══════════════════════════════════════════════════════════════
//  GOJU-RYU PLATEAU · Application JS
//  Karaté Club Tremblay en France
// ═══════════════════════════════════════════════════════════════

// ─────────────────────────── DATA STORE
let state = {
  joueurs: [],
  brackets: {}, // { categorie: { rounds: [[match,...]], ...] } }
  arbitres: { arb1: '', arb2: '', arb3: '' },
  tatamis: { t1cats: '', t2cats: '' },
  fightHistory: [],
  sortField: 'nom',
  sortDir: 1,
  nextId: 1
};

// ─────────────────────────── CONSTANTS
const BELTS = {
  blanche: '#e0e0e0', jaune: '#f0c800', orange: '#f07800',
  verte: '#28a745', bleue: '#0d6efd', marron: '#8B4513', noire: '#222'
};

const CATEGORIES = ['Poussin','Benjamin','Minime','Cadet','Junior','Senior','Vétéran'];

const FIRST_NAMES_M = ['Kaito','Ryu','Takeshi','Hayato','Kenji','Yuki','Hiroshi','Akira','Sora','Naoto',
  'Lucas','Thomas','Hugo','Maxime','Antoine','Baptiste','Théo','Luca','Nathan','Enzo',
  'Mehdi','Kylian','Bilal','Samir','Yassin','Axel','Damien','Romain','Julien','Adrien'];
const FIRST_NAMES_F = ['Sakura','Yuna','Hana','Akemi','Mei','Natsuki','Yui','Aoi','Rin','Chiaki',
  'Emma','Léa','Jade','Manon','Inès','Camille','Sofia','Lucie','Chloé','Amélie',
  'Yasmine','Fatima','Nour','Sarah','Amina','Julie','Clara','Eva','Laura','Nina'];
const LAST_NAMES = ['Tanaka','Yamamoto','Suzuki','Nakamura','Kobayashi','Ito','Watanabe','Saito',
  'Martin','Bernard','Petit','Durand','Leroy','Moreau','Simon','Dupont','Laurent','Michel',
  'Benali','Diallo','Mbaye','Traoré','Kouassi','Ahmed','Hassan','Bouali','Abboud',
  'Garcia','Rodriguez','Fernandez','Lopez','Sanchez'];
const CLUBS = ['Goju-Ryu Tremblay','Shotokan Paris','Wado-Ryu Roissy','Shito-Ryu Aulnay',
  'Kyokushin Villepinte','Goju-Ryu Mitry','Karaté Club Meaux','Budokan Gonesse',
  'Karaté Chessy','Shotokan Bobigny'];

// ─────────────────────────── INIT
document.addEventListener('DOMContentLoaded', () => {
  loadState();
  setTimeout(() => {
    document.getElementById('splash').classList.add('hidden');
    renderAll();
  }, 1500);
});

function renderAll() {
  renderJoueursTable();
  updateBadge();
  updateFilters();
  renderBracket();
  renderTatamis();
  renderHistorique();
  renderPalmares();
  renderArbitresInfo();
}

// ─────────────────────────── NAVIGATION
function showPage(name) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-tab').forEach(t => t.classList.remove('active'));
  document.getElementById('page-' + name).classList.add('active');
  document.getElementById('tab-' + name).classList.add('active');
  if (name === 'tatamis') renderTatamis();
  if (name === 'historique') renderHistorique();
  if (name === 'palmares') renderPalmares();
  if (name === 'tableaux') renderBracket();
}

// ─────────────────────────── MODALS
function openModal(id) {
  document.getElementById(id).classList.add('open');
  if (id === 'addPlayerModal') {
    document.getElementById('playerModalTitle').textContent = '➕ Ajouter un joueur';
    document.getElementById('editPlayerId').value = '';
    ['pNom','pPrenom','pDob','pClub'].forEach(f => document.getElementById(f).value = '');
    document.getElementById('pCategorie').value = 'Senior';
    document.getElementById('pCeinture').value = 'noire';
    document.getElementById('pSexe').value = 'M';
  }
  if (id === 'arbitresModal') {
    document.getElementById('arb1').value = state.arbitres.arb1 || '';
    document.getElementById('arb2').value = state.arbitres.arb2 || '';
    document.getElementById('arb3').value = state.arbitres.arb3 || '';
    document.getElementById('tatami1cats').value = state.tatamis.t1cats || '';
    document.getElementById('tatami2cats').value = state.tatamis.t2cats || '';
  }
}
function closeModal(id) { document.getElementById(id).classList.remove('open'); }

// ─────────────────────────── TOAST
function toast(msg, type = '') {
  const t = document.createElement('div');
  t.className = 'toast ' + type;
  t.textContent = msg;
  document.getElementById('toastContainer').appendChild(t);
  setTimeout(() => t.remove(), 3100);
}

// ─────────────────────────── GENERATE RANDOM PLAYERS
function genRandomPlayers() {
  const cat = 'Senior';
  const sexe = Math.random() > 0.3 ? 'M' : 'F';
  const names_f = sexe === 'M' ? FIRST_NAMES_M : FIRST_NAMES_F;
  const ceintures = ['noire','noire','noire','marron','marron','bleue'];
  
  for (let i = 0; i < 16; i++) {
    const fn = names_f[Math.floor(Math.random() * names_f.length)];
    const ln = LAST_NAMES[Math.floor(Math.random() * LAST_NAMES.length)];
    const club = CLUBS[Math.floor(Math.random() * CLUBS.length)];
    const yr = 1990 + Math.floor(Math.random() * 30);
    const mo = String(1 + Math.floor(Math.random() * 12)).padStart(2,'0');
    const da = String(1 + Math.floor(Math.random() * 28)).padStart(2,'0');
    const ceinture = ceintures[Math.floor(Math.random() * ceintures.length)];
    
    state.joueurs.push({
      id: state.nextId++,
      nom: ln.toUpperCase(),
      prenom: fn,
      dob: `${yr}-${mo}-${da}`,
      categorie: cat,
      ceinture,
      sexe: sexe === 'M' ? 'M' : 'F',
      club
    });
  }
  
  saveState();
  renderAll();
  toast(`16 joueurs générés en catégorie ${cat}`, 'success');
}

// ─────────────────────────── IMPORT CSV / JSON
function importFile(evt) {
  const file = evt.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (e) => {
    const text = e.target.result;
    if (file.name.endsWith('.json')) {
      try {
        const arr = JSON.parse(text);
        importPlayerArray(arr);
      } catch { toast('Erreur parsing JSON', 'error'); }
    } else {
      parseCSV(text);
    }
  };
  reader.readAsText(file);
  evt.target.value = '';
}

function parseCSV(text) {
  const lines = text.trim().split('\n');
  let count = 0;
  // skip header if starts with letter
  const start = isNaN(lines[0][0]) ? 1 : 0;
  for (let i = start; i < lines.length; i++) {
    const cols = lines[i].split(/[;,]/).map(c => c.trim().replace(/^"|"$/g,''));
    if (cols.length < 4) continue;
    const [nom, prenom, dob, categorie, ceinture, sexe, club] = cols;
    if (!nom) continue;
    state.joueurs.push({
      id: state.nextId++,
      nom: nom.toUpperCase(),
      prenom: prenom || '',
      dob: dob || '',
      categorie: categorie || 'Senior',
      ceinture: (ceinture || 'noire').toLowerCase(),
      sexe: (sexe || 'M').toUpperCase(),
      club: club || ''
    });
    count++;
  }
  saveState();
  renderAll();
  toast(`${count} joueurs importés`, 'success');
}

function importPlayerArray(arr) {
  let count = 0;
  arr.forEach(p => {
    if (!p.nom) return;
    state.joueurs.push({ ...p, id: state.nextId++ });
    count++;
  });
  saveState();
  renderAll();
  toast(`${count} joueurs importés`, 'success');
}

// ─────────────────────────── PLAYER CRUD
function savePlayer() {
  const nom = document.getElementById('pNom').value.trim().toUpperCase();
  const prenom = document.getElementById('pPrenom').value.trim();
  const club = document.getElementById('pClub').value.trim();
  if (!nom || !prenom || !club) { toast('Nom, Prénom et Club requis', 'error'); return; }
  
  const editId = parseInt(document.getElementById('editPlayerId').value);
  const player = {
    nom, prenom,
    dob: document.getElementById('pDob').value,
    categorie: document.getElementById('pCategorie').value,
    ceinture: document.getElementById('pCeinture').value,
    sexe: document.getElementById('pSexe').value,
    club
  };
  
  if (editId) {
    const idx = state.joueurs.findIndex(j => j.id === editId);
    if (idx >= 0) { state.joueurs[idx] = { ...state.joueurs[idx], ...player }; toast('Joueur modifié', 'success'); }
  } else {
    state.joueurs.push({ ...player, id: state.nextId++ });
    toast('Joueur ajouté', 'success');
  }
  
  closeModal('addPlayerModal');
  saveState();
  renderAll();
}

function editPlayer(id) {
  const p = state.joueurs.find(j => j.id === id);
  if (!p) return;
  openModal('addPlayerModal');
  document.getElementById('playerModalTitle').textContent = '✏ Modifier le joueur';
  document.getElementById('editPlayerId').value = id;
  document.getElementById('pNom').value = p.nom;
  document.getElementById('pPrenom').value = p.prenom;
  document.getElementById('pDob').value = p.dob || '';
  document.getElementById('pCategorie').value = p.categorie;
  document.getElementById('pCeinture').value = p.ceinture;
  document.getElementById('pSexe').value = p.sexe;
  document.getElementById('pClub').value = p.club;
}

function deletePlayer(id) {
  if (!confirm('Supprimer ce joueur ?')) return;
  state.joueurs = state.joueurs.filter(j => j.id !== id);
  saveState();
  renderAll();
  toast('Joueur supprimé');
}

function deleteSelected() {
  const checked = document.querySelectorAll('.jcb:checked');
  if (checked.length === 0) { toast('Sélectionnez des joueurs', 'error'); return; }
  if (!confirm(`Supprimer ${checked.length} joueur(s) ?`)) return;
  const ids = Array.from(checked).map(c => parseInt(c.dataset.id));
  state.joueurs = state.joueurs.filter(j => !ids.includes(j.id));
  saveState();
  renderAll();
  toast(`${ids.length} joueur(s) supprimé(s)`);
}

function selectAll() {
  document.querySelectorAll('.jcb').forEach(c => c.checked = true);
}

function toggleSelectAll(cb) {
  document.querySelectorAll('.jcb').forEach(c => c.checked = cb.checked);
}

function clearFilters() {
  ['filterSearch','filterCat','filterClub','filterSexe'].forEach(id => {
    const el = document.getElementById(id);
    el.value = '';
  });
  renderJoueursTable();
}

// ─────────────────────────── RENDER JOUEURS TABLE
function getFilteredJoueurs() {
  let list = [...state.joueurs];
  const search = document.getElementById('filterSearch')?.value.toLowerCase() || '';
  const cat = document.getElementById('filterCat')?.value || '';
  const club = document.getElementById('filterClub')?.value || '';
  const sexe = document.getElementById('filterSexe')?.value || '';
  
  if (search) list = list.filter(j => 
    j.nom.toLowerCase().includes(search) ||
    j.prenom.toLowerCase().includes(search) ||
    j.club.toLowerCase().includes(search));
  if (cat) list = list.filter(j => j.categorie === cat);
  if (club) list = list.filter(j => j.club === club);
  if (sexe) list = list.filter(j => j.sexe === sexe);
  
  list.sort((a, b) => {
    const av = (a[state.sortField] || '').toString().toLowerCase();
    const bv = (b[state.sortField] || '').toString().toLowerCase();
    return av < bv ? -state.sortDir : av > bv ? state.sortDir : 0;
  });
  return list;
}

function sortTable(field) {
  if (state.sortField === field) state.sortDir *= -1;
  else { state.sortField = field; state.sortDir = 1; }
  renderJoueursTable();
}

function renderJoueursTable() {
  const list = getFilteredJoueurs();
  const tbody = document.getElementById('joueursTbody');
  const empty = document.getElementById('joueursEmpty');
  
  if (list.length === 0) {
    tbody.innerHTML = '';
    empty.style.display = 'block';
  } else {
    empty.style.display = 'none';
    tbody.innerHTML = list.map(j => `
      <tr>
        <td class="checkbox-cell"><input type="checkbox" class="jcb" data-id="${j.id}"></td>
        <td><strong>${j.nom}</strong></td>
        <td>${j.prenom}</td>
        <td>${j.categorie}</td>
        <td><span class="belt-dot" style="background:${BELTS[j.ceinture]||'#888'}"></span>${cap(j.ceinture)}</td>
        <td>${j.sexe}</td>
        <td style="font-size:0.75rem">${j.club}</td>
        <td>
          <button class="btn btn-outline btn-sm" onclick="editPlayer(${j.id})">✏</button>
          <button class="btn btn-danger btn-sm" onclick="deletePlayer(${j.id})">🗑</button>
        </td>
      </tr>
    `).join('');
  }
  
  updateBadge();
  renderStats();
  updateFilters();
}

function renderStats() {
  const list = state.joueurs;
  const cats = [...new Set(list.map(j => j.categorie))];
  const clubs = [...new Set(list.map(j => j.club))];
  document.getElementById('joueurStats').innerHTML = `
    <div class="stat-box"><div class="stat-value">${list.length}</div><div class="stat-label">Joueurs</div></div>
    <div class="stat-box"><div class="stat-value">${cats.length}</div><div class="stat-label">Catégories</div></div>
    <div class="stat-box"><div class="stat-value">${clubs.length}</div><div class="stat-label">Clubs</div></div>
    <div class="stat-box"><div class="stat-value">${list.filter(j=>j.sexe==='F').length}</div><div class="stat-label">Féminines</div></div>
  `;
}

function updateFilters() {
  const cats = [...new Set(state.joueurs.map(j => j.categorie))].sort();
  const clubs = [...new Set(state.joueurs.map(j => j.club))].sort();
  
  ['filterCat', 'filterHistCat'].forEach(id => {
    const el = document.getElementById(id);
    if (!el) return;
    const cur = el.value;
    el.innerHTML = `<option value="">Toutes catégories</option>` + cats.map(c => `<option value="${c}">${c}</option>`).join('');
    el.value = cur;
  });
  
  const fc = document.getElementById('filterClub');
  if (fc) {
    const cur = fc.value;
    fc.innerHTML = `<option value="">Tous clubs</option>` + clubs.map(c => `<option value="${c}">${c}</option>`).join('');
    fc.value = cur;
  }
  
  // Update palmares select
  const pal = document.getElementById('palCatSelect');
  if (pal) {
    const cur = pal.value;
    pal.innerHTML = `<option value="">Toutes catégories</option>` + cats.map(c => `<option value="${c}">${c}</option>`).join('');
    if (cur) pal.value = cur;
  }
  
  // Update bracket select
  const bs = document.getElementById('catBracketSelect');
  if (bs) {
    const cur = bs.value;
    bs.innerHTML = cats.map(c => `<option value="${c}">${c}</option>`).join('');
    if (cur) bs.value = cur;
  }
}

function updateBadge() {
  document.getElementById('badge-joueurs').textContent = state.joueurs.length;
}

// ─────────────────────────── BRACKET GENERATION
function generateBracket() {
  const cats = [...new Set(state.joueurs.map(j => j.categorie))];
  if (cats.length === 0) { toast('Aucun joueur enregistré', 'error'); return; }
  
  state.brackets = {};
  
  cats.forEach(cat => {
    let players = state.joueurs.filter(j => j.categorie === cat);
    if (players.length < 2) return;
    
    // Shuffle avoiding same club in first round
    players = shuffleAvoidSameClub(players);
    
    // Pad to power of 2
    const size = nextPow2(players.length);
    while (players.length < size) players.push(null); // BYE
    
    // Build round 1
    const rounds = [];
    const r1 = [];
    for (let i = 0; i < size; i += 2) {
      r1.push({
        id: `${cat}-R1-${i/2}`,
        p1: players[i],
        p2: players[i+1],
        winner: null,
        votes: { arb1: null, arb2: null, arb3: null },
        tatami: 1,
        done: false
      });
    }
    rounds.push(r1);
    
    // Empty subsequent rounds
    let prev = r1;
    while (prev.length > 1) {
      const next = [];
      for (let i = 0; i < prev.length; i += 2) {
        next.push({
          id: `${cat}-R${rounds.length+1}-${i/2}`,
          p1: null, p2: null,
          winner: null,
          votes: { arb1: null, arb2: null, arb3: null },
          tatami: 1,
          done: false
        });
      }
      rounds.push(next);
      prev = next;
    }
    
    // Auto-advance BYEs
    autoAdvanceByes(rounds, cat);
    
    state.brackets[cat] = { rounds };
  });
  
  // Update history filter
  updateHistoriqueFilters();
  
  saveState();
  
  const bs = document.getElementById('catBracketSelect');
  if (cats.length > 0) {
    document.getElementById('categorySelector').style.display = 'block';
    bs.innerHTML = cats.map(c => `<option value="${c}">${c}</option>`).join('');
    bs.value = cats[0];
  }
  
  renderBracket();
  renderTatamis();
  toast('Tableau généré avec succès !', 'success');
}

function autoAdvanceByes(rounds, cat) {
  for (let ri = 0; ri < rounds.length - 1; ri++) {
    rounds[ri].forEach((match, mi) => {
      if (match.p2 === null && match.p1 !== null) {
        // p1 wins by BYE
        match.winner = match.p1;
        match.done = true;
        // Place in next round
        const nextMatchIdx = Math.floor(mi / 2);
        const slot = mi % 2 === 0 ? 'p1' : 'p2';
        if (rounds[ri+1] && rounds[ri+1][nextMatchIdx]) {
          rounds[ri+1][nextMatchIdx][slot] = match.p1;
        }
      } else if (match.p1 === null && match.p2 !== null) {
        match.winner = match.p2;
        match.done = true;
        const nextMatchIdx = Math.floor(mi / 2);
        const slot = mi % 2 === 0 ? 'p1' : 'p2';
        if (rounds[ri+1] && rounds[ri+1][nextMatchIdx]) {
          rounds[ri+1][nextMatchIdx][slot] = match.p2;
        }
      }
    });
  }
}

function shuffleAvoidSameClub(players) {
  // Fisher-Yates shuffle
  let arr = [...players];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  
  // Try to avoid same-club pairs in first round
  for (let attempt = 0; attempt < 50; attempt++) {
    let badPairs = false;
    for (let i = 0; i < arr.length - 1; i += 2) {
      if (arr[i] && arr[i+1] && arr[i].club === arr[i+1].club) {
        badPairs = true;
        // Swap arr[i+1] with a random other position
        const swapIdx = Math.floor(Math.random() * arr.length);
        if (swapIdx !== i+1) [arr[i+1], arr[swapIdx]] = [arr[swapIdx], arr[i+1]];
      }
    }
    if (!badPairs) break;
  }
  
  return arr;
}

function nextPow2(n) {
  let p = 1;
  while (p < n) p *= 2;
  return p;
}

function resetBracket() {
  if (!confirm('Réinitialiser le tableau ? Les résultats seront perdus.')) return;
  state.brackets = {};
  state.fightHistory = [];
  saveState();
  renderBracket();
  renderTatamis();
  renderHistorique();
  toast('Tableau réinitialisé');
}

// ─────────────────────────── RENDER BRACKET
function renderBracket() {
  const container = document.getElementById('bracketContainer');
  const cats = Object.keys(state.brackets);
  
  if (cats.length === 0) {
    container.innerHTML = `<div class="empty-state"><div class="icon">🏆</div><p>Générez le tableau depuis la liste des joueurs.</p></div>`;
    document.getElementById('categorySelector').style.display = 'none';
    return;
  }
  
  document.getElementById('categorySelector').style.display = 'block';
  const bs = document.getElementById('catBracketSelect');
  if (!bs.options.length) {
    bs.innerHTML = cats.map(c => `<option value="${c}">${c}</option>`).join('');
  }
  
  const selectedCat = bs.value || cats[0];
  const bracket = state.brackets[selectedCat];
  if (!bracket) return;
  
  const { rounds } = bracket;
  const roundNames = getRoundNames(rounds.length);
  
  let html = `<div class="bracket-wrap"><div class="bracket">`;
  
  rounds.forEach((round, ri) => {
    const numRounds = rounds.length;
    const spacing = Math.pow(2, ri);
    
    html += `<div class="bracket-round">
      <div class="round-header">${roundNames[ri]}</div>
      <div class="bracket-matches" style="gap:${spacing * 8}px;">`;
    
    round.forEach((match, mi) => {
      const p1 = match.p1;
      const p2 = match.p2;
      const w = match.winner;
      
      const p1Class = w ? (w === p1 ? 'winner' : 'loser') : '';
      const p2Class = w ? (w === p2 ? 'winner' : 'loser') : '';
      const byeClass1 = !p1 ? 'bye' : '';
      const byeClass2 = !p2 ? 'bye' : '';
      
      html += `<div class="match-cell">
        <span class="match-number">#${ri+1}.${mi+1}</span>
        <div class="match-player ${p1Class} ${byeClass1}" onclick="handleMatchClick('${match.id}','${selectedCat}',${ri},${mi})">
          <span class="belt-dot" style="background:${p1 ? BELTS[p1.ceinture]||'#888' : '#333'}"></span>
          ${p1 ? `${p1.nom} ${p1.prenom[0]}.` : '–'}
        </div>
        <div class="match-vs">VS</div>
        <div class="match-player ${p2Class} ${byeClass2}" onclick="handleMatchClick('${match.id}','${selectedCat}',${ri},${mi})">
          <span class="belt-dot" style="background:${p2 ? BELTS[p2.ceinture]||'#888' : '#333'}"></span>
          ${p2 ? `${p2.nom} ${p2.prenom[0]}.` : p2 === null ? 'BYE' : '–'}
        </div>
      </div>`;
    });
    
    html += `</div></div>`;
    
    // Connector
    if (ri < rounds.length - 1) {
      html += `<div style="width:20px;display:flex;align-items:center;justify-content:center;color:rgba(192,57,43,0.3);font-size:1.2rem">›</div>`;
    }
  });
  
  html += `</div></div>`;
  container.innerHTML = html;
}

function getRoundNames(total) {
  if (total === 1) return ['Finale'];
  if (total === 2) return ['Demi-finales','Finale'];
  if (total === 3) return ['Quarts','Demi-finales','Finale'];
  if (total === 4) return ['Huitièmes','Quarts','Demi-finales','Finale'];
  return Array.from({length: total}, (_, i) => i === total-1 ? 'Finale' : i === total-2 ? 'Demi-finales' : `Tour ${i+1}`);
}

// ─────────────────────────── MATCH CLICK (Bracket)
function handleMatchClick(matchId, cat, ri, mi) {
  const match = state.brackets[cat].rounds[ri][mi];
  if (!match.p1 || !match.p2) return;
  if (match.done) {
    // Allow re-open
    if (!confirm('Ce combat est terminé. Modifier le résultat ?')) return;
    match.done = false;
    match.winner = null;
    match.votes = { arb1: null, arb2: null, arb3: null };
  }
  openFightModal(match, cat, ri, mi);
}

function openFightModal(match, cat, ri, mi) {
  const p1 = match.p1;
  const p2 = match.p2;
  const arbitres = state.arbitres;
  const arbNames = [arbitres.arb1||'Arbitre 1', arbitres.arb2||'Arbitre 2', arbitres.arb3||'Arbitre 3'];
  
  document.getElementById('fightModalContent').innerHTML = `
    <div style="margin-bottom:14px">
      <div style="display:flex;gap:8px;align-items:center;margin-bottom:6px">
        <span style="background:var(--red);padding:4px 10px;border-radius:3px;font-size:0.8rem;font-weight:700;">🔴 ${p1.nom} ${p1.prenom}</span>
        <span style="color:var(--ash);font-size:0.75rem">${p1.club}</span>
      </div>
      <div style="text-align:center;color:var(--red);font-family:var(--font-mono);font-size:0.85rem;margin:4px 0">VS</div>
      <div style="display:flex;gap:8px;align-items:center">
        <span style="background:var(--blue-bright);padding:4px 10px;border-radius:3px;font-size:0.8rem;font-weight:700;">🔵 ${p2.nom} ${p2.prenom}</span>
        <span style="color:var(--ash);font-size:0.75rem">${p2.club}</span>
      </div>
    </div>
    
    <div class="section-label" style="margin-bottom:8px">Votes des arbitres</div>
    ${arbNames.map((name, idx) => `
      <div style="margin-bottom:10px">
        <div style="font-size:0.72rem;color:var(--ash);margin-bottom:4px">${name}</div>
        <div style="display:flex;gap:6px">
          <button class="arbitre-btn ${match.votes['arb'+(idx+1)]==='red'?'voted-red':''}" 
            onclick="setVote('${cat}',${ri},${mi},${idx+1},'red')">🔴 ${p1.nom}</button>
          <button class="arbitre-btn ${match.votes['arb'+(idx+1)]==='blue'?'voted-blue':''}" 
            onclick="setVote('${cat}',${ri},${mi},${idx+1},'blue')">🔵 ${p2.nom}</button>
          <button class="arbitre-btn ${match.votes['arb'+(idx+1)]==='draw'?'voted-draw':''}" 
            onclick="setVote('${cat}',${ri},${mi},${idx+1},'draw')">🤝 Nul</button>
        </div>
      </div>
    `).join('')}
    
    <div id="fightVoteSummary" style="margin-top:10px;padding:10px;background:rgba(0,0,0,0.3);border-radius:4px;font-size:0.8rem;color:var(--fog)">
      ${getFightVoteSummaryText(match, p1, p2)}
    </div>
    
    <div style="margin-top:12px;display:flex;gap:8px;flex-wrap:wrap">
      <button class="btn btn-primary btn-sm" onclick="confirmMatchResult('${cat}',${ri},${mi})">✅ Valider le résultat</button>
      <button class="btn btn-outline btn-sm" onclick="closeModal('fightModal')">Annuler</button>
    </div>
    
    <div style="margin-top:10px">
      <label style="font-size:0.7rem;color:var(--ash);text-transform:uppercase;letter-spacing:0.1em">Tatami</label>
      <select onchange="state.brackets['${cat}'].rounds[${ri}][${mi}].tatami=parseInt(this.value)" 
        style="background:rgba(0,0,0,0.4);border:1px solid rgba(192,57,43,0.25);border-radius:4px;color:var(--white);padding:6px;font-family:var(--font-ui);margin-top:4px">
        <option value="1" ${match.tatami===1?'selected':''}>Tatami 1</option>
        <option value="2" ${match.tatami===2?'selected':''}>Tatami 2</option>
      </select>
    </div>
  `;
  
  openModal('fightModal');
}

function getFightVoteSummaryText(match, p1, p2) {
  const v = match.votes;
  let redCount = 0, blueCount = 0;
  ['arb1','arb2','arb3'].forEach(k => {
    if (v[k] === 'red') redCount++;
    else if (v[k] === 'blue') blueCount++;
  });
  const total = redCount + blueCount;
  if (total === 0) return 'Aucun vote enregistré';
  let txt = `🔴 ${p1.nom}: ${redCount} vote(s) · 🔵 ${p2.nom}: ${blueCount} vote(s)`;
  if (redCount >= 2) txt += ` → <span style="color:var(--green-win);font-weight:700">VAINQUEUR: ${p1.nom}</span>`;
  else if (blueCount >= 2) txt += ` → <span style="color:var(--green-win);font-weight:700">VAINQUEUR: ${p2.nom}</span>`;
  else txt += ` → En attente...`;
  return txt;
}

function setVote(cat, ri, mi, arbIdx, vote) {
  const match = state.brackets[cat].rounds[ri][mi];
  match.votes['arb' + arbIdx] = vote;
  // Refresh modal
  const p1 = match.p1, p2 = match.p2;
  document.getElementById('fightVoteSummary').innerHTML = getFightVoteSummaryText(match, p1, p2);
  // Update button states
  openFightModal(match, cat, ri, mi);
}

function confirmMatchResult(cat, ri, mi) {
  const match = state.brackets[cat].rounds[ri][mi];
  const v = match.votes;
  let redCount = 0, blueCount = 0;
  ['arb1','arb2','arb3'].forEach(k => {
    if (v[k] === 'red') redCount++;
    else if (v[k] === 'blue') blueCount++;
  });
  
  let winner = null;
  if (redCount >= 2) winner = match.p1;
  else if (blueCount >= 2) winner = match.p2;
  else { toast('Au moins 2 arbitres doivent voter pour un vainqueur', 'error'); return; }
  
  match.winner = winner;
  match.done = true;
  
  // Advance winner to next round
  const nextRi = ri + 1;
  const nextMi = Math.floor(mi / 2);
  const slot = mi % 2 === 0 ? 'p1' : 'p2';
  if (state.brackets[cat].rounds[nextRi]) {
    state.brackets[cat].rounds[nextRi][nextMi][slot] = winner;
  }
  
  // Record in history
  state.fightHistory.push({
    id: match.id,
    cat,
    round: ri + 1,
    roundName: getRoundNames(state.brackets[cat].rounds.length)[ri],
    p1: match.p1,
    p2: match.p2,
    winner,
    loser: winner === match.p1 ? match.p2 : match.p1,
    votes: { ...match.votes },
    tatami: match.tatami,
    timestamp: Date.now()
  });
  
  updateHistoriqueFilters();
  saveState();
  closeModal('fightModal');
  renderBracket();
  renderTatamis();
  renderHistorique();
  
  toast(`✅ Vainqueur: ${winner.nom} ${winner.prenom}`, 'success');
}

// ─────────────────────────── TATAMIS
function renderTatamis() {
  const grid = document.getElementById('tatamisGrid');
  const empty = document.getElementById('tatamisEmpty');
  const cats = Object.keys(state.brackets);
  
  if (cats.length === 0) {
    grid.innerHTML = '';
    empty.style.display = 'block';
    return;
  }
  empty.style.display = 'none';
  
  // Find next pending match per tatami
  const pendingMatches = [];
  cats.forEach(cat => {
    const { rounds } = state.brackets[cat];
    rounds.forEach((round, ri) => {
      round.forEach((match, mi) => {
        if (!match.done && match.p1 && match.p2) {
          pendingMatches.push({ match, cat, ri, mi });
        }
      });
    });
  });
  
  // Split by tatami assignment
  const t1 = pendingMatches.filter(m => m.match.tatami === 1 || !m.match.tatami).slice(0, 1);
  const t2 = pendingMatches.filter(m => m.match.tatami === 2).slice(0, 1);
  // If no explicit tatami 2, assign second pending match
  const allPending = pendingMatches.filter(m => !t1.find(x => x.match.id === m.match.id));
  if (t2.length === 0 && allPending.length > 0) t2.push(allPending[0]);
  
  const arbitres = state.arbitres;
  
  grid.innerHTML = [
    { label: 'Tatami 1', items: t1, color: 'var(--red)' },
    { label: 'Tatami 2', items: t2, color: 'var(--blue-bright)' }
  ].map(({ label, items, color }) => {
    const m = items[0];
    if (!m) {
      return `<div class="tatami-card">
        <div class="tatami-title" style="color:${color}">${label}</div>
        <div style="text-align:center;padding:20px;color:var(--ash);font-size:0.8rem">Aucun combat en attente</div>
      </div>`;
    }
    const { match, cat, ri, mi } = m;
    const p1 = match.p1, p2 = match.p2;
    const roundName = getRoundNames(state.brackets[cat].rounds.length)[ri];
    
    return `<div class="tatami-card">
      <div class="tatami-title" style="color:${color}">${label}</div>
      <div style="font-size:0.7rem;color:var(--ash);margin-bottom:8px">${cat} · ${roundName}</div>
      
      <div class="fight-display">
        <div class="fighter-row">
          <div class="fighter-color" style="background:var(--red)"></div>
          <div class="fighter-info">
            <div class="fighter-name">${p1.nom} ${p1.prenom}</div>
            <div class="fighter-club">${p1.club}</div>
          </div>
        </div>
        <div style="text-align:center;font-family:var(--font-mono);font-size:0.75rem;color:var(--red);padding:4px">VS</div>
        <div class="fighter-row">
          <div class="fighter-color" style="background:#2196f3"></div>
          <div class="fighter-info">
            <div class="fighter-name">${p2.nom} ${p2.prenom}</div>
            <div class="fighter-club">${p2.club}</div>
          </div>
        </div>
      </div>
      
      <div class="arbitres-row">
        ${['arb1','arb2','arb3'].map((k, idx) => {
          const name = arbitres[k] || `Arbitre ${idx+1}`;
          const vote = match.votes[k];
          const cls = vote === 'red' ? 'voted-red' : vote === 'blue' ? 'voted-blue' : vote === 'draw' ? 'voted-draw' : '';
          return `<button class="arbitre-btn ${cls}" onclick="tatamiVote('${cat}',${ri},${mi},'${k}','${label}')">${name}</button>`;
        }).join('')}
      </div>
      
      <div class="match-result-banner ${getMatchBannerClass(match)}" id="banner-${match.id}">
        ${getMatchBannerText(match)}
      </div>
      
      <div style="display:flex;gap:6px;margin-top:8px;flex-wrap:wrap">
        <button class="btn btn-primary btn-sm" onclick="confirmMatchResult('${cat}',${ri},${mi})">✅ Valider</button>
        <button class="btn btn-outline btn-sm" onclick="handleMatchClick('${match.id}','${cat}',${ri},${mi})">⚔ Détails</button>
      </div>
    </div>`;
  }).join('');
}

function getMatchBannerClass(match) {
  const v = match.votes;
  let r = 0, b = 0;
  ['arb1','arb2','arb3'].forEach(k => {
    if (v[k] === 'red') r++;
    else if (v[k] === 'blue') b++;
  });
  return (r >= 2 || b >= 2) ? 'visible' : '';
}

function getMatchBannerText(match) {
  const v = match.votes;
  let r = 0, b = 0;
  ['arb1','arb2','arb3'].forEach(k => {
    if (v[k] === 'red') r++;
    else if (v[k] === 'blue') b++;
  });
  if (r >= 2 && match.p1) return `🔴 Vainqueur probable: ${match.p1.nom} (${r}-${b})`;
  if (b >= 2 && match.p2) return `🔵 Vainqueur probable: ${match.p2.nom} (${b}-${r})`;
  return '';
}

function tatamiVote(cat, ri, mi, arbKey, tatamiLabel) {
  const match = state.brackets[cat].rounds[ri][mi];
  const p1 = match.p1, p2 = match.p2;
  const current = match.votes[arbKey];
  const arbName = state.arbitres[arbKey] || arbKey;
  
  // Cycle through votes: null → red → blue → draw → null
  if (!current) match.votes[arbKey] = 'red';
  else if (current === 'red') match.votes[arbKey] = 'blue';
  else if (current === 'blue') match.votes[arbKey] = 'draw';
  else match.votes[arbKey] = null;
  
  saveState();
  renderTatamis();
}

// ─────────────────────────── HISTORIQUE
function updateHistoriqueFilters() {
  const rounds = [...new Set(state.fightHistory.map(f => f.roundName))];
  const sel = document.getElementById('filterHistRound');
  if (sel) {
    const cur = sel.value;
    sel.innerHTML = `<option value="">Tous les tours</option>` + rounds.map(r => `<option>${r}</option>`).join('');
    sel.value = cur;
  }
}

function renderHistorique() {
  const list = document.getElementById('historiqueList');
  const empty = document.getElementById('historiqueEmpty');
  
  let fights = [...state.fightHistory].reverse();
  const roundF = document.getElementById('filterHistRound')?.value || '';
  const catF = document.getElementById('filterHistCat')?.value || '';
  
  if (roundF) fights = fights.filter(f => f.roundName === roundF);
  if (catF) fights = fights.filter(f => f.cat === catF);
  
  if (fights.length === 0) {
    list.innerHTML = '';
    empty.style.display = 'block';
    return;
  }
  empty.style.display = 'none';
  
  list.innerHTML = fights.map(f => {
    const v = f.votes;
    let r = 0, b = 0;
    ['arb1','arb2','arb3'].forEach(k => {
      if (v[k] === 'red') r++;
      else if (v[k] === 'blue') b++;
    });
    const isP1Win = f.winner.id === f.p1.id;
    
    return `<div class="fight-history-item">
      <div class="fight-history-header">
        <span class="fight-round-tag">${f.roundName}</span>
        <span style="display:flex;gap:4px">
          <span class="fight-tatami-tag">Tatami ${f.tatami||1}</span>
          <span style="font-size:0.65rem;color:var(--ash)">${f.cat}</span>
        </span>
      </div>
      <div class="fight-players">
        <span class="${isP1Win ? 'fight-winner' : 'fight-loser'}">${f.p1.nom} ${f.p1.prenom[0]}.</span>
        <span class="fight-vs-sep">VS</span>
        <span class="${!isP1Win ? 'fight-winner' : 'fight-loser'}">${f.p2.nom} ${f.p2.prenom[0]}.</span>
      </div>
      <div style="font-size:0.7rem;color:var(--ash);margin-top:4px">
        🔴 ${r} · 🔵 ${b} · Vainqueur: <span style="color:var(--green-win)">${f.winner.nom} ${f.winner.prenom}</span>
      </div>
    </div>`;
  }).join('');
}

// ─────────────────────────── PALMARES
function renderPalmares() {
  const content = document.getElementById('palmaresContent');
  const selCat = document.getElementById('palCatSelect')?.value || '';
  const cats = Object.keys(state.brackets);
  
  const catSel = document.getElementById('palCatSelect');
  if (catSel && !catSel.options.length) {
    catSel.innerHTML = `<option value="">Toutes catégories</option>` + cats.map(c => `<option value="${c}">${c}</option>`).join('');
  }
  
  if (cats.length === 0) {
    content.innerHTML = `<div class="empty-state"><div class="icon">🥇</div><p>Aucune compétition en cours.</p></div>`;
    return;
  }
  
  const targetCats = selCat ? [selCat] : cats;
  
  content.innerHTML = targetCats.map(cat => {
    const bracket = state.brackets[cat];
    if (!bracket) return '';
    const { rounds } = bracket;
    const finalRound = rounds[rounds.length - 1];
    const finalMatch = finalRound?.[0];
    const champion = finalMatch?.winner;
    
    const semiRound = rounds.length >= 2 ? rounds[rounds.length - 2] : null;
    const semifinalists = semiRound ? semiRound.map(m => m.p1 && m.p2 ? (m.winner ? (m.winner === m.p1 ? m.p2 : m.p1) : null) : null).filter(Boolean) : [];
    
    const total = state.fightHistory.filter(f => f.cat === cat).length;
    
    return `<div class="card">
      <div class="card-title">🏆 ${cat}</div>
      ${champion ? `
        <div class="podium">
          ${semifinalists[1] ? `<div class="podium-step">
            <div class="podium-name">${semifinalists[1].nom}<br>${semifinalists[1].prenom[0]}.</div>
            <div class="podium-club">${semifinalists[1].club}</div>
            <div class="podium-block podium-3">🥉</div>
          </div>` : ''}
          <div class="podium-step">
            <div class="podium-name" style="color:var(--gold)">${champion.nom}<br>${champion.prenom}</div>
            <div class="podium-club">${champion.club}</div>
            <div class="podium-block podium-1">🥇</div>
          </div>
          ${finalMatch && finalMatch.p1 && finalMatch.p2 ? `<div class="podium-step">
            <div class="podium-name">${(finalMatch.winner === finalMatch.p1 ? finalMatch.p2 : finalMatch.p1).nom}<br>${(finalMatch.winner === finalMatch.p1 ? finalMatch.p2 : finalMatch.p1).prenom[0]}.</div>
            <div class="podium-club">${(finalMatch.winner === finalMatch.p1 ? finalMatch.p2 : finalMatch.p1).club}</div>
            <div class="podium-block podium-2">🥈</div>
          </div>` : ''}
          ${semifinalists[0] ? `<div class="podium-step">
            <div class="podium-name">${semifinalists[0].nom}<br>${semifinalists[0].prenom[0]}.</div>
            <div class="podium-club">${semifinalists[0].club}</div>
            <div class="podium-block podium-3">🥉</div>
          </div>` : ''}
        </div>
        <div style="text-align:center;font-size:0.8rem;color:var(--ash)">${total} combat(s) disputé(s)</div>
      ` : `<div class="empty-state"><div class="icon">⏳</div><p>Compétition en cours...</p></div>`}
    </div>`;
  }).join('');
}

// ─────────────────────────── ARBITRES
function saveArbitres() {
  state.arbitres = {
    arb1: document.getElementById('arb1').value.trim(),
    arb2: document.getElementById('arb2').value.trim(),
    arb3: document.getElementById('arb3').value.trim()
  };
  state.tatamis = {
    t1cats: document.getElementById('tatami1cats').value.trim(),
    t2cats: document.getElementById('tatami2cats').value.trim()
  };
  saveState();
  closeModal('arbitresModal');
  renderArbitresInfo();
  toast('Arbitres enregistrés', 'success');
}

function renderArbitresInfo() {
  const { arb1, arb2, arb3 } = state.arbitres;
  const names = [arb1, arb2, arb3].filter(Boolean);
  document.getElementById('arbitresNames').textContent = names.length ? names.join(', ') : 'Non configurés';
}

// ─────────────────────────── SETTINGS
function exportData() {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `goju-ryu-plateau-${new Date().toISOString().slice(0,10)}.json`;
  a.click();
}

function importData(evt) {
  const file = evt.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = e => {
    try {
      const loaded = JSON.parse(e.target.result);
      Object.assign(state, loaded);
      saveState();
      renderAll();
      closeModal('settingsModal');
      toast('Données importées', 'success');
    } catch { toast('Fichier invalide', 'error'); }
  };
  reader.readAsText(file);
  evt.target.value = '';
}

function resetAll() {
  if (!confirm('ATTENTION: Réinitialiser toutes les données ? Cette action est irréversible.')) return;
  state = { joueurs: [], brackets: {}, arbitres: {}, tatamis: {}, fightHistory: [], sortField: 'nom', sortDir: 1, nextId: 1 };
  saveState();
  closeModal('settingsModal');
  renderAll();
  toast('Application réinitialisée');
}

// ─────────────────────────── LOCAL STORAGE
function saveState() {
  try { localStorage.setItem('gojuryu_state', JSON.stringify(state)); } catch(e) {}
}

function loadState() {
  try {
    const saved = localStorage.getItem('gojuryu_state');
    if (saved) Object.assign(state, JSON.parse(saved));
  } catch(e) {}
}

// ─────────────────────────── UTILS
function cap(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : ''; }
