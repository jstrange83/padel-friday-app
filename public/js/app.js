// Opstart, login-tilstand, valgt gruppe og navigation mellem skærme.
import { sb, S, app, navEl, hooks, q, isAdmin, isSuper, canRun, isClub, viewMode, myGroups, setGroup, group, pendingForMe, hasSuggest, esc, toast, busy, leavePage, setupBat } from './core.js';
setupBat();
import { viewTraining, viewPosts, viewClubJoin, loadClubPending, isTreasurer, viewMyKids, hasAnyRight, showClubTodo, askNextTraining } from './views/club.js';
import { viewPrivacy } from './views/privacy.js';
import { viewThreads, viewThread, viewCompose } from './views/messages.js';
import { renderAuth, renderNewPassword } from './views/auth.js';
import { renderProfile, renderSettings, renderMonth } from './views/profile.js';
import { viewRanking, viewPlayer } from './views/ranking.js';
import { viewEvents, viewEventForm, askOpenSpots } from './views/events.js';
import { viewEvent } from './views/event.js';
import { viewNewGroup } from './views/newgroup.js';
import { askPending } from './views/pending.js';
import { askOpenEvents } from './views/eventask.js';
import { askEventNotice } from './views/evnote.js';
import { viewAdmin } from './views/admin.js';
import { viewFaq } from './views/faq.js';
import { viewFines, newFines, renderFineGate } from './views/fines.js';
import { viewSuggest, maybeAskFeedback } from './views/suggest.js';
import { viewNotices, loadUnread } from './views/notify.js';
import { pushUndecided, refreshNativePush } from './push.js';
import { anyRight } from './views/rights.js';
import { viewTheme, applyTheme } from './theme.js';
import { maybeShowNews } from './news.js';
import { viewRoadmap } from './roadmap.js';
import { readViewAs, renderViewAsBar } from './viewas.js';
import { shouldShowInstall, renderInstall } from './install.js';
import { renderEditBar } from './editmode.js';
import { setupRefresh } from './refresh.js';
import { setupOutbox, flushOutbox } from './outbox.js';
import { viewBlocked, viewReports } from './report.js';

async function loadBase() {
  const [profiles, centers, courts, groups, groupCenters, members, settings, contacts] = await Promise.all([
    q(sb.from('padel_profiles').select('*')),
    q(sb.from('padel_centers').select('*').order('name')),
    q(sb.from('padel_courts').select('*').order('sort')),
    q(sb.from('padel_groups').select('*').order('name')),
    q(sb.from('padel_group_centers').select('*')),
    q(sb.from('padel_group_members').select('*')),
    q(sb.from('padel_settings').select('*')),
    q(sb.from('padel_contacts').select('player_id,phone')),
  ]);
  S.contacts = Object.fromEntries(contacts.map((c) => [c.player_id, c.phone]));
  Object.assign(S, { centers, courts, groups, groupCenters, members, settings: settings[0] || {} });
  // Spillere uden login, der er overtaget af en rigtig bruger, skjules
  S.profiles = Object.fromEntries(profiles.filter((p) => !p.merged_into).map((p) => [p.id, p]));
  S.realMe = S.profiles[S.session.user.id] || null;
  // Barn med eget login (ikke voksenmedlem): må ikke melde andre ind
  try { S.isKid = (await q(sb.from('padel_club_kids').select('id,adult,status').eq('player_id', S.session.user.id))).some((k) => !k.adult && k.status !== 'udmeldt' && k.status !== 'afvist'); } catch { S.isKid = false; }
  if (S.realMe) applyTheme(S.realMe.theme);
  S.viewAs = readViewAs();
  S.me = S.viewAs ? S.profiles[S.viewAs] : S.realMe;
  // Valgt gruppe: den man sidst brugte, ellers den første man er med i
  let g = S.groupId;
  try { g ||= localStorage.getItem('fp-group'); } catch {}
  const gs = myGroups();
  if (!gs.some((x) => x.id === g)) g = gs[0]?.id || null;
  S.groupId = g;
  renderViewAsBar();
  renderEditBar();
  // Beskeder til superadmin (fx når en slettet spiller kommer igen)
  S.notices = [];
  if (S.realMe?.is_superadmin && viewMode() === 'super') { try { S.notices = await q(sb.from('padel_admin_notices').select('*').eq('seen', false).order('created_at')); } catch {} }
  // Rettigheder med flueben (Admin → Rettigheder)
  S.rights = {};
  // Under "Se som" vises den andens rettigheder (fx revisoren, der kan se kontingent)
  if (S.realMe) { try { S.rights = Object.fromEntries((await q(S.viewAs ? sb.rpc('padel_user_rights_v2', { p_user: S.viewAs }) : sb.rpc('padel_my_rights_v2'))).map((x) => [x.group_id, x.rights])); } catch {} }
  if (S.realMe) await Promise.all([loadUnread(), loadClubPending(), pushUndecided().then((v) => { S.pushUndecided = v; }).catch(() => {})]);
  if (S.realMe) refreshNativePush();
}

// Invitationslink til en gruppe: #/velkommen/<gruppe-id>. Huskes til man er logget ind og har en profil.
// Link til en klub: forælderen melder bagefter sit barn ind (eller man melder sig selv ind i en klub med voksne). #/barn/<kode>: barnets eget login eller anden forælder.
function rememberJoin() {
  const m = location.hash.match(/^#\/velkommen\/([0-9a-f-]{36})/i);
  if (m) { try { localStorage.setItem('fp-join', m[1]); } catch {} }
  const c = location.hash.match(/^#\/barn\/([0-9a-f]{12})/i);
  if (c) { try { localStorage.setItem('fp-claim', c[1]); } catch {} }
}
// Invitationen gemmes også på kontoen ved oprettelse. Åbnes bekræftelsesmailen i en anden browser
// (fx Gmail-appens egen), findes linket ikke i den browser, så det hentes fra kontoen i stedet.
async function restoreJoin() {
  const md = S.session?.user?.user_metadata || {};
  if (!md.padel_join && !md.padel_claim && !md.padel_next) return;
  try {
    if (md.padel_next && !localStorage.getItem('fp-next')) localStorage.setItem('fp-next', md.padel_next);
    if (md.padel_claim && !localStorage.getItem('fp-claim')) localStorage.setItem('fp-claim', md.padel_claim);
    else if (md.padel_join && !localStorage.getItem('fp-join') && !localStorage.getItem('fp-claim')) localStorage.setItem('fp-join', md.padel_join);
  } catch {}
  delete md.padel_join; delete md.padel_claim; delete md.padel_next;
  try { await sb.auth.updateUser({ data: { padel_join: null, padel_claim: null, padel_next: null } }); } catch {}
}
// Hvad er man inviteret til (vises på login og velkomst)
async function loadJoinInfo() {
  S.joinInfo = null;
  let g = null, c = null;
  try { g = localStorage.getItem('fp-join'); c = localStorage.getItem('fp-claim'); } catch {}
  try {
    if (c) { const i = await q(sb.rpc('padel_club_code_info', { p_code: c })); if (i) S.joinInfo = { kind: i.kind, name: i.club, kid: i.kid }; }
    else if (g) {
      const kind = await q(sb.rpc('padel_group_kind', { g }));
      if (kind) S.joinInfo = { kind, name: await q(sb.rpc('padel_group_name', { g })), audience: kind === 'klub' ? await q(sb.rpc('padel_group_audience', { g })).catch(() => 'boern') : null };
    }
  } catch {}
}
async function handleJoin() {
  let g = null, c = null;
  try { g = localStorage.getItem('fp-join'); localStorage.removeItem('fp-join'); c = localStorage.getItem('fp-claim'); localStorage.removeItem('fp-claim'); } catch {}
  if (c) {
    try { const cg = await q(sb.rpc('padel_club_claim', { p_code: c })); await loadBase(); if (myGroups().some((x) => x.id === cg)) setGroup(cg); location.hash = '#/traening'; toast('Velkommen i klubben 🎾'); return true; } catch {}
  }
  if (!g) return false;
  try {
    const name = await q(sb.rpc('padel_group_name', { g }));
    // Juniorklub: forælderen melder sit barn ind (eller er allerede med)
    if ((await q(sb.rpc('padel_group_kind', { g }))) === 'klub') {
      if (myGroups().some((x) => x.id === g)) { setGroup(g); location.hash = '#/traening'; return true; }
      location.hash = `#/klub-ind/${g}`;
      return true;
    }
    const st = await q(sb.rpc('padel_request_join', { g }));
    await loadBase();
    if (st === 'aktiv') { setGroup(g); toast(`Du er med i ${name}`); }
    else toast(`Du har bedt om at komme med i ${name}. En admin godkender dig.`);
  } catch {}
  return false;
}

let booting = false;
async function boot() {
  if (booting) return;
  booting = true;
  try {
    leavePage();
    if (S.recovery && S.session) return renderNewPassword();
    rememberJoin();
    // Husk et delt fredagslink, så man lander der efter login/oprettelse
    if (location.hash.startsWith('#/fredag/')) { try { localStorage.setItem('fp-next', location.hash); } catch {} }
    if (!S.session) { navEl.innerHTML = ''; await loadJoinInfo(); return renderAuth(/^#\/(velkommen|barn)/.test(location.hash) ? 'signup' : 'login'); }
    await restoreJoin();
    await loadBase();
    if (!S.me) { navEl.innerHTML = ''; await loadJoinInfo(); return renderProfile(true); }
    // Inviteret med mail (fx til bestyrelsen): kom med i klubben med det samme
    if (!S.viewAs) { try { if (await q(sb.rpc('padel_claim_invites_v2'))) { await loadBase(); toast('Du er nu med i klubben 🎾'); } } catch {} }
    if (S.realMe?.deleted_at && !S.viewAs) { navEl.innerHTML = ''; return viewDeleted(); }
    const joined = await handleJoin();
    let next = null;
    try { next = localStorage.getItem('fp-next'); localStorage.removeItem('fp-next'); } catch {}
    // Link til en spilledag (del-knap eller QR på TV'et) i en gruppe, man ikke er med i: bed om at komme med
    const evId = !joined && !S.viewAs && (next || location.hash).match(/^#\/fredag\/([0-9a-f-]{36})/i)?.[1];
    if (evId) {
      try {
        const r = await q(sb.rpc('padel_request_join_event_v2', { e: evId }));
        if (r?.status === 'afventer') { await loadBase(); toast(`Du har bedt om at komme med i ${r.name}. Du får besked, når en admin har godkendt dig`); }
      } catch {}
    }
    if (joined) { /* handleJoin har valgt siden */ }
    else if (next && next !== location.hash) location.hash = next;
    else if (/^#\/(velkommen|barn)/.test(location.hash)) location.hash = '#/fredage';
    await gates();
  } finally { booting = false; }
}

// Sider der vises én gang, før appen: nye bøder, og første gang tilbuddet om hjemmeskærmen
async function gates() {
  if (!S.viewAs && !S.fineGateShown) {
    S.fineGateShown = true;
    const fresh = await newFines();
    if (fresh.length) { navEl.innerHTML = ''; return renderFineGate(fresh, () => gates()); }
  }
  if (!S.viewAs && !S.installShown && shouldShowInstall()) {
    S.installShown = true;
    navEl.innerHTML = '';
    return renderInstall(() => route());
  }
  await route();
  // Én gang pr. åbning: spørg om forslag, når spilleren har spillet nok kampe
  // "Nyt i appen" først; ellers evt. spørgsmål om forslag (aldrig to popups på én gang)
  // Admins: nye spillere, der venter på godkendelse (vises igen, hvis der kommer nye)
  if (!S.viewAs && askPending()) return;
  // Klubber: arrangementer (fx juleafslutning), hvor man ikke har svaret for sit barn, hver gang appen åbnes
  if (!S.viewAs && !S.evAskChecked) { S.evAskChecked = true; if (await askOpenEvents()) return; }
  // Besked fra admin til dem, der er tilmeldt en spilledag (fx andet sted, egne bolde)
  if (!S.viewAs && !S.evNoteChecked) { S.evNoteChecked = true; if (await askEventNotice()) return; }
  if (!S.viewAs && !S.newsChecked) { S.newsChecked = true; if (maybeShowNews()) return; }
  // Trænere: nye børn eller børn uden hold, når appen åbnes
  if (!S.viewAs && !S.todoChecked) { S.todoChecked = true; if (showClubTodo()) return; }
  // Forældre og børn: kommer man til den næste træning? (kun hvis man ikke har svaret)
  if (!S.viewAs && !S.askChecked) { S.askChecked = true; if (await askNextTraining()) return; }
  // Spillegrupper: ledige pladser på en spilledag inden for 3 dage
  if (!S.viewAs && !S.spotChecked) { S.spotChecked = true; if (await askOpenSpots()) return; }
  if (!S.viewAs && !S.feedbackChecked && S.groupId && hasSuggest()) { S.feedbackChecked = true; maybeAskFeedback(); }
}

hooks.boot = boot;
hooks.loadBase = loadBase;
hooks.renderNav = () => renderNav();
hooks.route = () => route();
hooks.refreshUnread = async () => { await loadUnread(); renderNav(); };

// Mister telefonen nettet, vises en rød bjælke øverst. Når nettet kommer igen, hentes siden på ny.
function watchOnline() {
  const bar = document.getElementById('offline');
  if (!bar) return;
  const set = () => { bar.hidden = navigator.onLine; };
  addEventListener('offline', set);
  addEventListener('online', async () => { const was = !bar.hidden; set(); if (was && S.realMe) { await flushOutbox(); route(); } });
  set();
}
watchOnline();


// Computer: navn og gruppe nederst i menuen i venstre side (skjult på telefonen)
const navFoot = () => {
  const me = S.realMe; if (!me) return '';
  const ini = me.name.split(' ').map((x) => x[0]).slice(0, 2).join('').toUpperCase();
  return `<a class="navfoot" href="#/profil"><i class="navav">${esc(ini)}</i><span class="navwho"><b>${esc(me.name)}</b><small>${esc(group()?.name || '')}</small></span></a>`;
};
function renderNav() {
  if (!S.groupId) { navEl.innerHTML = ''; return; }
  if (isClub()) return renderClubNav();
  const items = [['#/fredage', '🎾', 'Spilledage']];
  // Gruppens admin kan vælge ingen rangliste; så er den skjult for spillerne
  if (group()?.ranking_mode !== 'ingen' || isAdmin()) items.push(['#/rangliste', '🏆', 'Rangliste']);
  // Højst 4 punkter i bunden: Bøder ligger nu på Min padel
  items.push(['#/profil', '👤', 'Min padel']);
  if (isAdmin() || anyRight() || pendingForMe().length || S.notices?.length) items.push(['#/admin', '⚙️', 'Admin']);
  const cur = location.hash || '#/fredage';
  const active = (h) => cur.startsWith(h) || (h === '#/fredage' && /^#\/(fredag|ny-fredag|ret-fredag)/.test(cur)) ||
    (h === '#/profil' && (cur.startsWith('#/indstillinger') || cur.startsWith('#/maaned') || cur.startsWith('#/boeder') || cur.startsWith('#/faq') || cur.startsWith('#/forslag') || cur.startsWith('#/beskeder') || /^#\/(samtale|ny-besked)/.test(cur) || cur.startsWith('#/udseende') || cur.startsWith('#/nyt'))) || (h === '#/rangliste' && cur.startsWith('#/spiller'));
  // Tal på Admin, når nogen venter på godkendelse
  const pend = S.viewAs ? 0 : pendingForMe().length + (S.notices?.length || 0);
  navEl.innerHTML = items.map(([h, i, t]) => `<a href="${h}" class="${active(h) ? 'on' : ''}"><span>${i}</span>${h === '#/admin' && pend ? `<b class="navbadge" aria-label="${pend} venter på godkendelse">${pend}</b>` : ''}${h === '#/profil' && S.unread && !S.viewAs ? `<b class="navbadge" aria-label="${S.unread} nye beskeder">${S.unread}</b>` : ''}${t}</a>`).join('') + navFoot();
}

// Juniorklub: Træning, Opslag, Profil og (for trænere) Admin
function renderClubNav() {
  const cur = location.hash || '#/traening';
  const pend = S.viewAs ? 0 : (S.clubPending || 0) + pendingForMe().length + (S.notices?.length || 0);
  const items = [['#/traening', '🎾', 'Træning'], ['#/opslag', '📣', 'Opslag'], ['#/profil', '👤', 'Min padel']];
  if (canRun() || hasAnyRight() || pend || anyRight()) items.push(['#/admin', '⚙️', 'Admin']);
  const page = cur.split('/')[1] || '';
  const active = (h) => cur.startsWith(h) || (h === '#/traening' && (!page || NOT_IN_CLUB.includes(page))) ||
    (h === '#/profil' && /^#\/(indstillinger|maaned|faq|forslag|beskeder|udseende|nyt|privatliv|blokerede|anmeldelser|samtale|ny-besked)/.test(cur)) || (h === '#/traening' && /^#\/(boern|klub-ind)/.test(cur));
  navEl.innerHTML = items.map(([h, i, t]) => `<a href="${h}" class="${active(h) ? 'on' : ''}"><span>${i}</span>${h === '#/admin' && pend ? `<b class="navbadge" aria-label="${pend} venter">${pend}</b>` : ''}${h === '#/profil' && S.unread && !S.viewAs ? `<b class="navbadge" aria-label="${S.unread} nye beskeder">${S.unread}</b>` : ''}${t}</a>`).join('') + navFoot();
}

// Profilen er slettet: tilbyd at genaktivere (samme point som før; man skal godkendes i gruppen igen)
function viewDeleted() {
  app.innerHTML = `
  <div class="auth">
    <div class="logo">🎾</div>
    <h1>Din profil er slettet</h1>
    <p class="muted">Vil du være med igen? Så genaktiverer vi din profil med de point, du havde. Bagefter skal en admin godkende dig i gruppen igen.</p>
    <button class="btn primary" id="reactivate">Genaktivér min profil</button>
    <button class="btn ghost" id="outDel">Log ud</button>
  </div>`;
  document.getElementById('outDel').onclick = () => sb.auth.signOut();
  document.getElementById('reactivate').onclick = async (e) => {
    busy(e.currentTarget, true);
    try { await q(sb.rpc('padel_reactivate_me')); toast('Velkommen tilbage! Bed en admin om et invitationslink til gruppen'); await boot(); } catch { busy(e.currentTarget, false); }
  };
}

// Ikke med i nogen gruppe endnu: vis status på anmodninger (og indmeldte børn i en klub)
async function viewNoGroup() {
  const mine = S.members.filter((m) => m.player_id === S.me.id);
  const nameOfGroup = (id) => S.groups.find((g) => g.id === id)?.name || 'en gruppe';
  let kids = [];
  try { kids = await q(sb.from('padel_club_kids').select('*').in('status', ['ansoegt', 'aktiv'])); } catch {}
  app.innerHTML = `
  <div class="auth">
    <div class="logo">🎾</div>
    <h1>Hej ${esc(S.me.name.split(' ')[0])}</h1>
    ${kids.length ? `<p>${kids.map((k) => `<b>${esc(k.name)}</b>`).join(' og ')} er meldt ind i <b>${esc([...new Set(kids.map((k) => nameOfGroup(k.group_id)))].join(', '))}</b>.</p>
         <p class="muted">Når en træner har godkendt indmeldelsen, kan du se træningerne og give afbud. Du får besked her i appen.</p>`
    : mine.some((m) => m.status === 'afventer')
      ? `<p>Du har bedt om at komme med i <b>${mine.filter((m) => m.status === 'afventer').map((m) => esc(nameOfGroup(m.group_id))).join(', ')}</b>.</p>
         <p class="muted">Når en admin har godkendt dig, kan du se fredagene og tilmelde dig. Kig forbi igen senere.</p>`
      : '<p class="muted">Du er ikke med i en gruppe endnu. Har du fået et invitationslink, så tryk på det igen. Ellers bed en admin om et link til jeres gruppe.</p>'}
    <a class="btn primary" href="#/ny-gruppe">➕ Opret din egen padelgruppe</a>
    <button class="btn" id="reload">Tjek igen</button>
    <a class="btn ghost" href="#/profil">Min profil</a>
  </div>`;
  document.getElementById('reload').onclick = () => boot();
}

const ROUTES = {
  fredage: () => viewEvents(),
  fredag: (id) => viewEvent(id),
  'ny-fredag': () => viewEventForm(null),
  'ret-fredag': async (id) => viewEventForm(await q(sb.from('padel_events').select('*').eq('id', id).single())),
  rangliste: () => viewRanking(),
  spiller: (id) => viewPlayer(id),
  profil: () => renderProfile(false),
  indstillinger: () => renderSettings(),
  maaned: () => renderMonth(),
  faq: () => viewFaq(),
  boeder: () => viewFines(),
  forslag: () => viewSuggest(),
  beskeder: () => viewNotices(),
  udseende: () => viewTheme(),
  nyt: () => viewRoadmap(app),
  admin: () => (isAdmin() || isSuper() || anyRight() || (isClub() && (canRun() || hasAnyRight())) ? viewAdmin() : ROUTES.fredage()),
  privatliv: () => viewPrivacy(),
  blokerede: () => viewBlocked(app),
  anmeldelser: () => viewReports(app),
  boern: () => viewMyKids(),
  traening: () => (isClub() ? viewTraining() : viewEvents()),
  opslag: () => (isClub() ? viewPosts() : viewEvents()),
  'klub-ind': (g) => viewClubJoin(g),
  samtaler: () => viewThreads(),
  samtale: (id) => viewThread(id),
  'ny-besked': () => viewCompose(),
  'ny-gruppe': () => viewNewGroup(),
  // Fra beskeden "X vil gerne være med": spilledagene med godkend-popup ovenpå
  godkend: async () => { await viewEvents(); if (!askPending(true)) location.hash = '#/admin'; },
};
// Sider der ikke findes i en klub (spilledage, rangliste, bøder) viser Træning
const NOT_IN_CLUB = ['fredage', 'fredag', 'ny-fredag', 'ret-fredag', 'rangliste', 'spiller', 'boeder'];

async function route() {
  leavePage();
  window.scrollTo(0, 0);
  let [, page, id] = (location.hash || '#/fredage').split('?')[0].split('/');
  renderNav();
  if (!S.groupId && !['profil', 'indstillinger', 'faq', 'admin', 'klub-ind', 'ny-gruppe', 'beskeder', 'nyt', 'udseende', 'privatliv', 'blokerede', 'anmeldelser', 'boern', 'samtaler', 'samtale'].includes(page)) return viewNoGroup();
  if (isClub() && (!page || NOT_IN_CLUB.includes(page))) page = 'traening';
  try { await (ROUTES[page] || ROUTES.fredage)(id); } catch (e) { console.error(e); }
  renderNav();
}

sb.auth.onAuthStateChange((ev, session) => {
  S.session = session;
  if (ev === 'PASSWORD_RECOVERY') S.recovery = true;
  if (['INITIAL_SESSION', 'SIGNED_IN', 'SIGNED_OUT', 'PASSWORD_RECOVERY'].includes(ev)) setTimeout(boot, 0);
});
// Skift mellem telefon- og computerlayout, når vinduet ændrer størrelse
window.matchMedia?.('(min-width: 1100px)').addEventListener?.('change', () => {
  // Kun sider med eget computerlayout (ikke formularer, så intet går tabt)
  if (S.me && !document.querySelector('.modal') && /^(#\/(fredage|fredag\/[^/]+|traening)?)?$/.test(location.hash) && !document.querySelector('.page form:focus-within')) route();
});
window.addEventListener('hashchange', () => {
  if (/^#\/(velkommen|barn)\//.test(location.hash)) return boot();
  if (S.me) route();
});

// Træk ned for at opdatere + hent nyeste version efter pause (kun i appen)
setupRefresh();
setupOutbox();
