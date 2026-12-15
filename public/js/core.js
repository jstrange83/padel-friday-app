// Fælles kerne: databaseforbindelse, tilstand, tekster og små hjælpere.
import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';

// Login fra den gamle database (før flytningen) virker ikke længere: glem det, så man bare logger ind igen
try { localStorage.removeItem('fredagspadel-auth'); } catch {}
// "Husk mig": login gemmes på enheden (standard). Slået fra: login glemmes, når browseren lukkes (fx på en fælles computer).
export const rememberMe = () => { try { return localStorage.getItem('fp-remember') !== '0'; } catch { return true; } };
const authStore = {
  getItem: (k) => { try { return (rememberMe() ? localStorage : sessionStorage).getItem(k); } catch { return null; } },
  setItem: (k, v) => { try { (rememberMe() ? localStorage : sessionStorage).setItem(k, v); } catch {} },
  removeItem: (k) => { try { localStorage.removeItem(k); } catch {} try { sessionStorage.removeItem(k); } catch {} },
};
export const sb = createClient('https://jlstsyvhlzsbqymwiyzx.supabase.co', 'sb_publishable_rvPBZIkE1qhyrsq2o4EVYw_-afl7UyZ', {
  auth: { persistSession: true, storageKey: 'padel-auth', storage: authStore },
});

// S.me er den man ser appen som (kan være en anden spiller i "se som"), S.realMe er den der er logget ind.
export const S = {
  session: null, me: null, realMe: null, viewAs: null, profiles: {}, centers: [], courts: [], filter: 'alle', recovery: false,
  groups: [], groupCenters: [], members: [], settings: {}, groupId: null, contacts: {},
};
export const app = document.getElementById('app');
export const navEl = document.getElementById('nav');

// Sættes af app.js, så skærme kan genstarte appen uden cirkulære imports
export const hooks = { boot: () => {}, loadBase: async () => {} };

// ---------- Tekster ----------
export const SIDE = { venstre: 'Venstre', hojre: 'Højre', begge: 'Begge sider' };
export const SIDE_SHORT = { venstre: 'V', hojre: 'H', begge: 'V/H' };
export const GENDER = { mand: 'Mand', kvinde: 'Kvinde' };
export const FORMAT = { rotation: 'Rotation på tid', saet: 'Ét sæt pr. runde', americano: 'Americano', klassisk: 'Klassisk' };
export const MODE = { aaben: 'Åben', mix: 'Mix', herre: 'Herre', dame: 'Dame' };
export const ROLE = { bruger: 'Bruger', superbruger: 'Superbruger', admin: 'Admin' };
// I en klub (juniorklub) hedder rollerne noget andet: superbruger = træner
export const ROLE_CLUB = { bruger: 'Medlem', superbruger: 'Træner', admin: 'Admin' };
export const roleNames = (g = S.groupId) => (isClub(g) ? ROLE_CLUB : ROLE);
// Computer med stor skærm: sider kan vises i flere kolonner (telefonen er uændret)
export const isWide = () => !!window.matchMedia?.('(min-width: 1100px)').matches;
export const isClub = (g = S.groupId) => S.groups.find((x) => x.id === g)?.kind === 'klub';

// ---------- Grupper og roller ----------
// Superadmin ser og styrer alt. Ellers gælder rollen i den valgte gruppe.
// Visning: superadmin kan se alt ("super"), kun med sine egne roller i hver gruppe ("mine") eller som almindelig bruger ("bruger").
// Admins kan vælge "mine" (med admin) eller "bruger". Det ændrer kun, hvad appen viser, ikke hvad man har lov til.
try { S.viewMode = localStorage.getItem('fp-mode') || ''; } catch { S.viewMode = ''; }
export const viewMode = () => {
  if (S.viewAs) return 'mine';
  if (S.realMe?.is_superadmin) return ['super', 'mine', 'bruger'].includes(S.viewMode) ? S.viewMode : 'super';
  return S.viewMode === 'bruger' ? 'bruger' : 'mine';
};
export function setViewMode(m) { S.viewMode = m; try { localStorage.setItem('fp-mode', m); } catch {} }
export const isSuper = () => !!S.me?.is_superadmin && viewMode() === 'super';
export const member = (pid, g = S.groupId) => S.members.find((m) => m.group_id === g && m.player_id === pid);
export const roleIn = (pid, g = S.groupId) => {
  const r = member(pid, g)?.status === 'aktiv' ? member(pid, g).role : null;
  return r && !S.viewAs && pid === S.realMe?.id && viewMode() === 'bruger' ? 'bruger' : r;
};
// Har jeg (rigtigt) nogen admin-, træner- eller superadmin-rolle et sted? Så kan jeg skifte visning
export const hasElevated = () => !!S.realMe?.is_superadmin || S.members.some((m) => m.player_id === S.realMe?.id && m.status === 'aktiv' && m.role !== 'bruger') || !!S.clubRights?.length || Object.values(S.rights || {}).some((r) => r.length);
// Rettigheder admin har givet med flueben (Admin → Rettigheder). Visning "Bruger" slår dem fra; under "Se som" er det den andens.
// Gruppe: koere, spilledage, medlemmer, boeder. Klub: traening, medlemmer, kontingent, opslag, arrangementer
export const rightIn = (r, g = S.groupId) => viewMode() !== 'bruger' && !!S.rights?.[g]?.includes(r);
export const roleOf = (p, g = S.groupId) => roleIn(p?.id, g) || 'bruger';
export const isAdmin = (g = S.groupId) => isSuper() || roleIn(S.me?.id, g) === 'admin';
export const hasRight = (r, g = S.groupId) => isAdmin(g) || rightIn(r, g);
// Må oprette og rette spilledage
export const canPlan = (g = S.groupId) => hasRight('spilledage', g);
// Må køre en fredag: starte runder, rette hold, til-/afmelde andre, godkende resultater
export const canRun = (g = S.groupId) => isSuper() || ['admin', 'superbruger'].includes(roleIn(S.me?.id, g)) || rightIn('koere', g);
// Spillere der venter på at komme med i en gruppe, jeg er admin for
// Forslagskassen vises først, når databasen har den (kolonnen findes i indstillingerne)
export const hasSuggest = () => S.settings && 'feedback_after_matches' in S.settings;
export const pendingForMe = () => S.members.filter((m) => m.status === 'afventer' && !S.groups.find((g) => g.id === m.group_id)?.archived && hasRight('medlemmer', m.group_id) && S.profiles[m.player_id]);
// Grupper jeg kan vælge imellem
// Arkiverede grupper er væk for alle (superadmin kan hente dem tilbage under Admin → Grupper)
export const liveGroups = () => S.groups.filter((g) => !g.archived);
export const myGroups = () => liveGroups().filter((g) => isSuper() || member(S.me?.id, g.id)?.status === 'aktiv');
export const group = (g = S.groupId) => S.groups.find((x) => x.id === g);
export const activeMembers = (g = S.groupId) => S.members.filter((m) => m.group_id === g && m.status === 'aktiv');
// Point i gruppens egen rangliste
// Én fælles rangliste: samme point i alle grupper
// Point: den fælles rangliste, men i et center centrets egne point (starter på 1000)
export const isCenterGroup = (g = S.groupId) => !!S.groups?.find((x) => x.id === g)?.is_center;
export const groupElo = (pid, g = S.groupId) => (isCenterGroup(g) ? S.members.find((m) => m.group_id === g && m.player_id === pid)?.elo ?? 1000 : S.profiles[pid]?.elo ?? 1000);
export const groupCenterIds = (g = S.groupId) => S.groupCenters.filter((c) => c.group_id === g && c.enabled).map((c) => c.center_id);
export function setGroup(g) {
  S.groupId = g;
  try { localStorage.setItem('fp-group', g); } catch {}
}
// Må tilmelde sig en fredag ud fra herre/dame
export const canJoin = (ev) => ev.team_mode === 'aaben' || ev.team_mode === 'mix' ||
  (ev.team_mode === 'herre' ? S.me.gender === 'mand' : S.me.gender === 'kvinde');

// ---------- Små hjælpere ----------
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const nameOf = (id) => S.profiles[id]?.name || 'Ukendt';
// Fornavn, men fuldt navn hvis en anden spiller har samme fornavn
export const first = (id) => {
  const fn = nameOf(id).split(' ')[0];
  return Object.values(S.profiles).some((p) => p.id !== id && p.name.split(' ')[0] === fn) ? nameOf(id) : fn;
};
// Kort navn til lister: fornavn, og forbogstav i efternavn hvis andre har samme fornavn (fx "Thomas N.")
export const shortName = (id) => {
  const full = nameOf(id), parts = full.trim().split(/\s+/), fn = parts[0];
  const others = Object.values(S.profiles).filter((p) => p.id !== id && p.name?.trim().split(/\s+/)[0] === fn);
  if (!others.length) return fn;
  const ini = (n) => (n.trim().split(/\s+/).length > 1 ? n.trim().split(/\s+/).at(-1)[0] : '');
  const mine = parts.length > 1 ? parts.at(-1)[0] : '';
  return mine && !others.some((p) => ini(p.name) === mine) ? `${fn} ${mine}.` : full;
};
export const fmtDate = (d, opts = { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }) =>
  new Intl.DateTimeFormat('da-DK', { ...opts, timeZone: 'Europe/Copenhagen' }).format(new Date(d));
export const hm = (d) => fmtDate(d, { hour: '2-digit', minute: '2-digit' });
export const courtById = (id) => S.courts.find((c) => c.id === id);
export const centerById = (id) => S.centers.find((c) => c.id === id);
export const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;

// MobilePay: links med nummer og beløb virker ikke længere i den nye app.
// Vi kopierer nummeret og åbner bare appen; åbner den ikke, kan man selv åbne den og sætte nummeret ind.
export async function openMobilePay(nr) {
  try { await navigator.clipboard.writeText(nr); } catch {}
  let left = false;
  const gone = () => { left = true; };
  document.addEventListener('visibilitychange', gone, { once: true });
  setTimeout(() => { if (!left && document.visibilityState === 'visible') toast(`Nummeret ${nr} er kopieret. Åbn MobilePay og sæt det ind`); }, 1500);
  location.href = 'mobilepay://';
}
// Lille vibration i Android- og iPhone-appen (gør ingenting i browseren)
export function haptic(kind = 'light') {
  try {
    const H = window.Capacitor?.isNativePlatform?.() && window.Capacitor.isPluginAvailable?.('Haptics') ? window.Capacitor.Plugins.Haptics : null;
    if (!H) return;
    if (kind === 'error') H.notification({ type: 'ERROR' }); else if (kind === 'success') H.notification({ type: 'SUCCESS' }); else H.impact({ style: 'LIGHT' });
  } catch {}
}

export function toast(msg, bad = false) {
  haptic(bad ? 'error' : 'light');
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.className = 'show' + (bad ? ' bad' : '');
  clearTimeout(t._h);
  t._h = setTimeout(() => (t.className = ''), 3200);
}

export function niceError(e) {
  const m = e?.message || String(e);
  if (/Invalid login credentials/i.test(m)) return 'Forkert e-mail eller adgangskode';
  if (/Email not confirmed/i.test(m)) return 'Bekræft din e-mail først (tjek din indbakke)';
  if (/already registered/i.test(m)) return 'E-mailen er allerede oprettet. Log ind i stedet';
  if (/Password should be/i.test(m)) return 'Adgangskoden skal være mindst 6 tegn';
  if (/violates foreign key/i.test(m)) return 'Kan ikke slettes, fordi den er brugt i kampe';
  if (/row-level security/i.test(m)) return 'Det har du ikke adgang til';
  return m;
}

// Kør et databasekald: viser fejl som besked og kaster videre
export async function q(p) {
  const { data, error } = await p;
  if (error) {
    toast(niceError(error), true);
    // Ubetalt bøde spærrer for tilmelding: vis bødekassen, så man kan betale
    if (/ubetalt bøde/i.test(error.message || '')) setTimeout(() => { document.querySelector('.modal')?.remove(); location.hash = '#/boeder'; }, 1200);
    throw error;
  }
  return data;
}

// Knap viser "…" mens noget gemmes
export function busy(btn, on) {
  if (!btn) return;
  btn.disabled = on;
  if (on) { btn._t = btn.textContent; btn.textContent = '…'; } else if (btn._t) btn.textContent = btn._t;
}

export function radios(name, opts, val) {
  return `<div class="seg">${Object.entries(opts).map(([k, v]) =>
    `<label><input type="radio" name="${name}" value="${k}" ${k === val ? 'checked' : ''} required><span>${v}</span></label>`).join('')}</div>`;
}

// Deling (invitationer m.m.): linket + hvor man henter appen
const STORES = 'Hent appen gratis:\niPhone: https://apps.apple.com/dk/app/id6838013332\nAndroid: https://play.google.com/store/apps/details?id=dk.padelklubben.app';
export async function share(url, text) {
  const full = `${text ? text + '\n' : ''}${url}\n\n${STORES}`;
  if (navigator.share) { try { await navigator.share({ title: 'Padelklubben', text: full }); return; } catch (e) { if (e.name === 'AbortError') return; } }
  try { await navigator.clipboard.writeText(full); toast('Invitationen er kopieret'); }
  catch { prompt('Kopiér linket', url); }
}

// ---------- Oprydning når man skifter skærm (timere, live-forbindelser) ----------
const cleanups = [];
export const onLeave = (fn) => cleanups.push(fn);
export function leavePage() {
  while (cleanups.length) { try { cleanups.pop()(); } catch {} }
}

// Vælger mellem grupper (vises kun hvis man har flere)
export function groupBar(onChange) {
  const gs = myGroups();
  if (gs.length < 2) return '';
  // Skift gruppe. Skiftes der mellem en klub og en spillegruppe, går vi til den andens forside (Træning / Spilledage)
  const pick = (g) => {
    const wasClub = isClub();
    setGroup(g); hooks.renderNav?.();
    if (wasClub !== isClub()) {
      const home = isClub() ? '#/traening' : '#/fredage';
      if (location.hash !== home) { location.hash = home; return; }
    }
    onChange();
  };
  setTimeout(() => app.querySelectorAll('[data-group]').forEach((b) => (b.onclick = () => pick(b.dataset.group))), 0);
  // Tal på gruppen, når nogen venter på godkendelse der (så man kan se, hvor tallet på Admin kommer fra)
  const waiting = (id) => (S.viewAs ? 0 : (S.clubPendingBy?.[id] || 0) + pendingForMe().filter((m) => m.group_id === id).length);
  // Mange grupper: én rullemenu i stedet for en knap pr. gruppe
  if (gs.length > 4) {
    setTimeout(() => { const sel = document.getElementById('groupSel'); if (sel) sel.onchange = () => pick(sel.value); }, 0);
    return `<label class="teamsel"><span>Gruppe</span><select id="groupSel">${gs.map((g) => `<option value="${g.id}" ${g.id === S.groupId ? 'selected' : ''}>${esc(g.name)}${waiting(g.id) ? ` (${waiting(g.id)} venter)` : ''}</option>`).join('')}</select></label>`;
  }
  return `<div class="chips groups">${gs.map((g) => `<button class="chip ${g.id === S.groupId ? 'on' : ''}" data-group="${g.id}">${esc(g.name)}${waiting(g.id) ? ` <b class="chipbadge">${waiting(g.id)}</b>` : ''}</button>`).join('')}</div>`;
}

// Telefonnummer (kun synligt for spilleren selv, gruppens admins/superbrugere og superadmin)
export const phoneOf = (pid) => S.contacts[pid] || '';
export const fmtPhone = (ph) => (ph.startsWith('+45') && ph.length === 11 ? ph.slice(3).replace(/(\d{2})(?=\d)/g, '$1 ').trim() : ph);
export const phoneLinks = (pid) => {
  const ph = phoneOf(pid);
  return ph ? `<span class="phone">📱 ${fmtPhone(ph)}</span><a class="btn sm" href="tel:${ph}">📞 Ring</a><a class="btn sm" href="sms:${ph}">💬 SMS</a>` : '<span class="muted small">Intet telefonnummer</span>';
};

// "Vis vej": Apple Kort på iPhone/iPad, ellers Google Maps. Uden adresse søges der på centrets navn.
export function mapsUrl(center) {
  if (!center) return null;
  const qy = center.address?.trim() || (/padel/i.test(center.name) ? center.name : `${center.name} padel`);
  return /iPhone|iPad|iPod|Macintosh/.test(navigator.userAgent) && 'ontouchend' in document
    ? `https://maps.apple.com/?q=${encodeURIComponent(qy)}`
    : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(qy)}`;
}

// Padelbat som ikon (emojien 🎾 vises som en tennisketsjer på mange telefoner)
export const BAT = '<svg class="bat" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><g transform="rotate(-38 30 30)"><rect x="27" y="40" width="8" height="20" rx="3.5" fill="#cbd5e1"/><rect x="27" y="40" width="8" height="5" fill="#ef4444"/><path d="M31 3c9.4 0 16 6.8 16 16.5 0 9.6-6.2 18.2-12.6 21.3h-6.8C21.2 37.7 15 29.1 15 19.5 15 9.8 21.6 3 31 3z" fill="#2563eb" stroke="#e5e7eb" stroke-width="2.4"/><g fill="#0b1626" opacity=".55"><circle cx="25" cy="14" r="1.7"/><circle cx="31" cy="12" r="1.7"/><circle cx="37" cy="14" r="1.7"/><circle cx="22" cy="20" r="1.7"/><circle cx="28" cy="18.5" r="1.7"/><circle cx="34" cy="18.5" r="1.7"/><circle cx="40" cy="20" r="1.7"/><circle cx="25" cy="25" r="1.7"/><circle cx="31" cy="24" r="1.7"/><circle cx="37" cy="25" r="1.7"/><circle cx="28" cy="30" r="1.7"/><circle cx="34" cy="30" r="1.7"/></g></g><circle cx="49" cy="48" r="7.5" fill="#d4f53c"/><path d="M43.5 44.5c3 1.5 4 5 2.6 9M54.5 51.5c-3-1.5-4-5-2.6-9" fill="none" stroke="#fff" stroke-width="1.4" opacity=".85"/></svg>';

// Skift 🎾 ud med padelbatten overalt på skærmen (også i beskeder og nyheder), når noget bliver vist
const SKIP = new Set(['SCRIPT', 'STYLE', 'TEXTAREA', 'OPTION', 'TITLE', 'INPUT']);
function batify(root) {
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: (n) => (n.nodeValue.includes('🎾') && !SKIP.has(n.parentNode?.nodeName) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT) });
  const nodes = []; while (w.nextNode()) nodes.push(w.currentNode);
  for (const n of nodes) {
    const span = document.createElement('span');
    span.innerHTML = n.nodeValue.split('🎾').map((t) => t.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]))).join(BAT);
    n.replaceWith(...span.childNodes);
  }
}
export function setupBat() {
  try {
    batify(document.body);
    new MutationObserver((ms) => { for (const m of ms) { if (m.type === 'characterData') { if (m.target.nodeValue?.includes('🎾') && m.target.parentNode) batify(m.target.parentNode); } else m.addedNodes.forEach((x) => { if (x.nodeType === 1) batify(x); else if (x.nodeType === 3 && x.nodeValue.includes('🎾') && x.parentNode) batify(x.parentNode); }); } })
      .observe(document.body, { childList: true, subtree: true, characterData: true });
  } catch {}
}

// Den rigtige adresse til links, der deles (QR-koder, invitationer, del-knapper). Appen selv kan køre fra en anden adresse.
export const APP_URL = 'https://padelklubben.dk';
export const pubOrigin = () => (/^(localhost|127\.)/.test(location.hostname) ? location.origin : APP_URL);
