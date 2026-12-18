// Lokal udgave af supabase-js til browsertest: samme API som appen bruger, data i sessionStorage.
// Regler (Elo, godkendelse) svarer til databasefunktionerne; adgangsregler (RLS) testes ikke her.
const KEY = 'mockdb', SKEY = 'mock-session';
let tick = Date.parse('2026-10-20T10:00:00Z');
const now = () => new Date((tick += 1000)).toISOString();
const uuid = () => crypto.randomUUID();

function seed() {
  const centers = [{ id: 'c-gil', name: 'Gilleleje' }, { id: 'c-hel', name: 'Helsinge' }];
  const courts = [
    ...['Bane 1', 'Bane 2', 'Bane 3', 'Bane 4', 'Opvisningsbanen'].map((n, i) => ({ id: 'gil-' + i, center_id: 'c-gil', name: n, sort: i + 1 })),
    ...['Bane 1', 'Bane 2', 'Bane 3', 'Center Court'].map((n, i) => ({ id: 'hel-' + i, center_id: 'c-hel', name: n, sort: i + 1 })),
  ];
  const names = ['Anders', 'Bo', 'Carsten', 'Dennis', 'Erik', 'Frank', 'Anne', 'Berit', 'Camilla', 'Dorthe', 'Eva', 'Freja'];
  const sides = ['venstre', 'hojre', 'begge'];
  const profiles = [{ id: 'u-admin', name: 'Jimmy', gender: 'mand', side: 'hojre', elo: 1000, is_admin: true, is_superadmin: true, role: 'admin', email: 'jimmy@test', news_seen: '9999' },
    ...names.map((n, i) => ({ id: 'u-' + (i + 1), name: 'Test ' + n, gender: i < 6 ? 'mand' : 'kvinde', side: sides[i % 3], elo: 1000, is_admin: false, role: 'bruger', email: `test${i + 1}@fredagspadel.test`, news_seen: '9999' })),
    { id: 'u-brian', name: 'Brian', gender: 'mand', side: 'venstre', elo: 1000, is_admin: false, role: 'bruger', email: 'brian@test', news_seen: '9999' }];
  const groups = [{ id: 'g-fre', name: 'Fredagspadel' }];
  const members = profiles.filter((p) => p.id !== 'u-brian').map((p) => ({ group_id: 'g-fre', player_id: p.id, role: p.id === 'u-admin' ? 'admin' : 'bruger', status: 'aktiv', elo: 1000 }));
  return { padel_centers: centers, padel_courts: courts, padel_profiles: profiles, padel_events: [], padel_signups: [], padel_matches: [], padel_elo_changes: [], padel_signup_log: [],
    padel_groups: groups, padel_group_centers: centers.map((c) => ({ group_id: 'g-fre', center_id: c.id, enabled: true })), padel_group_members: members,
    padel_settings: [{ id: 1, global_ranking_public: false, feedback_after_matches: 0 }], padel_contacts: [], padel_fine_types: [], padel_fines: [], padel_suggestions: [], padel_admin_notices: [], padel_notifications: [], padel_push_subs: [],
    padel_club_teams: [], padel_club_kids: [], padel_club_guardians: [], padel_club_sessions: [], padel_club_absence: [], padel_club_attendance: [], padel_club_cancellations: [], padel_club_posts: [], padel_club_fees: [], padel_club_kid_info: [], padel_club_team_trainers: [], padel_club_staff: [], padel_club_certs: [], padel_club_events: [], padel_club_event_signups: [], padel_club_tasks: [], padel_club_task_helpers: [], padel_club_cakes: [], padel_threads: [], padel_thread_msgs: [], padel_thread_reads: [] };
}
const load = () => { try { return JSON.parse(sessionStorage.getItem(KEY)) || seed(); } catch { return seed(); } };
let db = load();
const save = () => sessionStorage.setItem(KEY, JSON.stringify(db));
// Kun til test: direkte adgang til databasen i hukommelsen
window.__mock = { db: () => db, save };
const uid = () => JSON.parse(sessionStorage.getItem(SKEY) || 'null')?.user.id;
const me = () => db.padel_profiles.find((p) => p.id === uid());
const GM = (g, p) => db.padel_group_members.find((m) => m.group_id === g && m.player_id === p);
const evGroup = (eid) => db.padel_events.find((e) => e.id === eid)?.group_id;
const canRun = (g) => me()?.is_superadmin || ['admin', 'superbruger'].includes(GM(g, uid())?.status === 'aktiv' && GM(g, uid()).role);
const superuser = canRun;

const DEFAULTS = {
  padel_events: () => ({ id: uuid(), status: 'planlagt', current_round: 0, round_started_at: null, ranked: true, duration_minutes: 120, round_minutes: 30, team_mode: 'aaben', format: 'rotation', points_per_match: null, title: null, created_at: now() }),
  padel_matches: () => ({ id: uuid(), status: 'planlagt', score_a: null, score_b: null, reported_by: null, reported_team: null, confirmed_by: null, created_at: now() }),
  padel_signups: () => ({ created_at: now() }),
  padel_centers: () => ({ id: uuid() }),
  padel_courts: () => ({ id: uuid(), sort: 0 }),
};

function applyFilters(rows, filters) {
  return rows.filter((r) => filters.every(([op, col, val]) => {
    if (op === 'eq') return r[col] === val;
    if (op === 'gt') return r[col] > val;
    if (op === 'gte') return r[col] >= val;
    if (op === 'lte') return r[col] <= val;
    if (op === 'neq') return r[col] !== val;
    if (op === 'is') return (r[col] ?? null) === val;
    if (op === 'in') return val.includes(r[col]);
    if (op === 'or') return val.split(',').some((c) => { const [k, , v] = c.split('.'); return r[k] === v; });
    return true;
  }));
}

function embed(table, rows, cols) {
  if (!cols) return rows;
  return rows.map((r) => {
    const o = { ...r };
    if (table === 'padel_events' && cols.includes('padel_signups(')) o.padel_signups = db.padel_signups.filter((s) => s.event_id === r.id).map((s) => ({ ...s }));
    if (table === 'padel_matches' && cols.includes('padel_events(')) o.padel_events = { ...db.padel_events.find((e) => e.id === r.event_id) };
    return o;
  });
}

// Beskeder (samme regler som databasen)
const notify = (users, kind, title, body, url) => [...new Set(users.filter(Boolean))].forEach((u) => db.padel_notifications.push({ id: uuid(), user_id: u, kind, title, body, url, created_at: now(), read_at: null }));
const playing = (evId, list) => {
  const ev = db.padel_events.find((e) => e.id === evId);
  const ids = list.slice().sort((a, b) => a.created_at.localeCompare(b.created_at) || a.player_id.localeCompare(b.player_id)).map((x) => x.player_id);
  return ids.slice(0, 4 * Math.min(Math.floor(ids.length / 4), (ev?.court_ids || []).length));
};
const notifyPromoted = (evId, before, after, exclude) => {
  if (!before.length) return;
  const up = after.filter((x) => !before.includes(x) && x !== exclude);
  if (up.length) notify(up, 'venteliste', 'Du har fået en plads 🎾', 'Du er rykket op fra ventelisten.', '/#/fredag/' + evId);
};

function logSignup(s, action) {
  db.padel_signup_log.push({ id: db.padel_signup_log.length + 1, event_id: s.event_id, player_id: s.player_id, action, done_by: uid(), created_at: now() });
}

class Query {
  constructor(table) { this.t = table; this.f = []; this.o = []; this.op = 'select'; }
  select(cols) { if (this.op === 'select') this.cols = cols; this.returning = true; return this; }
  insert(v) { this.op = 'insert'; this.v = Array.isArray(v) ? v : [v]; return this; }
  update(v) { this.op = 'update'; this.v = v; return this; }
  delete() { this.op = 'delete'; return this; }
  eq(c, v) { this.f.push(['eq', c, v]); return this; }
  gt(c, v) { this.f.push(['gt', c, v]); return this; }
  gte(c, v) { this.f.push(['gte', c, v]); return this; }
  lte(c, v) { this.f.push(['lte', c, v]); return this; }
  neq(c, v) { this.f.push(['neq', c, v]); return this; }
  is(c, v) { this.f.push(['is', c, v]); return this; }
  in(c, v) { this.f.push(['in', c, v]); return this; }
  or(s) { this.f.push(['or', null, s]); return this; }
  order(c, o = {}) { this.o.push([c, o.ascending !== false]); return this; }
  limit(n) { this.n = n; return this; }
  single() { this.one = true; return this; }
  maybeSingle() { this.one = true; this.maybe = true; return this; }
  run() {
    const T = (db[this.t] ||= []);
    let data;
    if (this.op === 'insert') {
      data = this.v.map((v) => ({ ...(DEFAULTS[this.t]?.() || {}), ...v }));
      if (this.t === 'padel_signups') for (const s of data) {
        if (T.some((x) => x.event_id === s.event_id && x.player_id === s.player_id)) return { error: { message: 'duplicate key' } };
        if (db.padel_events.find((e) => e.id === s.event_id)?.cancelled_at) return { error: { message: 'Spilledagen er aflyst' } };
        { const ev = db.padel_events.find((e) => e.id === s.event_id), gr = ev && db.padel_groups.find((x) => x.id === ev.group_id);
          const owe = s.player_id === uid() && gr?.fines_enabled && gr.fines_block_signup !== false ? db.padel_fines.filter((f) => f.group_id === gr.id && f.player_id === s.player_id && f.status === 'ubetalt').reduce((a, f) => a + +f.amount, 0) : 0;
          if (owe > 0) return { error: { message: `Du har en ubetalt bøde på ${owe} kr. Betal den i Bødekassen, før du melder dig til` } }; }
        { const ev = db.padel_events.find((e) => e.id === s.event_id), cap = 4 * (ev?.court_ids || []).length;
          s.waitlisted = cap > 0 && db.padel_signups.filter((x) => x.event_id === s.event_id).length >= cap; }
        logSignup(s, 'til');
      }
      if (this.t === 'padel_signups') for (const s of data) {
        const before = playing(s.event_id, T.filter((x) => x.event_id === s.event_id));
        T.push(s);
        notifyPromoted(s.event_id, before, playing(s.event_id, T.filter((x) => x.event_id === s.event_id)), s.player_id);
      } else T.push(...data);
    } else if (this.op === 'update') {
      data = applyFilters(T, this.f); data.forEach((r) => Object.assign(r, this.v));
    } else if (this.op === 'delete') {
      data = applyFilters(T, this.f);
      if (this.t === 'padel_signups') data.forEach((s) => {
        autoFine(s); logSignup(s, 'fra');
        const all = db.padel_signups.filter((x) => x.event_id === s.event_id);
        notifyPromoted(s.event_id, playing(s.event_id, all), playing(s.event_id, all.filter((x) => x !== s)), s.player_id);
      });
      if (this.t === 'padel_events') for (const e of data) { db.padel_signups = db.padel_signups.filter((s) => s.event_id !== e.id); db.padel_signup_log = db.padel_signup_log.filter((s) => s.event_id !== e.id); }
      db[this.t] = T.filter((r) => !data.includes(r));
    } else {
      data = applyFilters(T, this.f);
      // Lidt adgangsregler for klubben: børn ses kun af trænere og egne forældre
      if (this.t === 'padel_club_kids') data = data.filter((k) => canRun(k.group_id) || kidMine(k.id) || db.padel_club_staff.some((x) => x.group_id === k.group_id && x.user_id === uid() && x.treasurer));
    }
    data = data.map((r) => ({ ...r }));
    for (const [c, asc] of [...this.o].reverse()) data.sort((a, b) => (a[c] > b[c] ? 1 : a[c] < b[c] ? -1 : 0) * (asc ? 1 : -1));
    if (this.n) data = data.slice(0, this.n);
    data = embed(this.t, data, this.cols);
    save();
    if (this.one) return data.length ? { data: data[0], error: null } : this.maybe ? { data: null, error: null } : { data: null, error: { message: 'Ingen række' } };
    return { data: this.op === 'select' || this.returning ? data : null, error: null };
  }
  then(res, rej) { return Promise.resolve().then(() => this.run()).then(res, rej); }
}

// ---------- Databasefunktioner ----------
function applyElo(m) {
  const ev = db.padel_events.find((e) => e.id === m.event_id), g = ev.group_id;
  if (m.status !== 'bekraeftet' || !ev.ranked || db.padel_elo_changes.some((c) => c.match_id === m.id && c.active)) return;
  if (['rotation', 'americano', 'saet'].includes(ev.format) && m.score_a + m.score_b === 0) return;
  const s = ev.format === 'klassisk' ? (m.score_a > m.score_b ? 1 : m.score_a < m.score_b ? 0 : 0.5) : m.score_a / (m.score_a + m.score_b);
  const P = (id) => db.padel_profiles.find((p) => p.id === id);
  const E = (a, b) => 1 / (1 + 10 ** ((b - a) / 400));
  const d = Math.round(32 * (s - E((P(m.a_left).elo + P(m.a_right).elo) / 2, (P(m.b_left).elo + P(m.b_right).elo) / 2)));
  const gd = Math.round(32 * (s - E((GM(g, m.a_left).elo + GM(g, m.a_right).elo) / 2, (GM(g, m.b_left).elo + GM(g, m.b_right).elo) / 2)));
  for (const [id, sg] of [[m.a_left, 1], [m.a_right, 1], [m.b_left, -1], [m.b_right, -1]]) {
    db.padel_elo_changes = db.padel_elo_changes.filter((c) => !(c.match_id === m.id && c.player_id === id));
    db.padel_elo_changes.push({ match_id: m.id, player_id: id, elo_before: P(id).elo, delta: sg * d, group_delta: sg * gd, active: true, created_at: now() });
    P(id).elo += sg * d; GM(g, id).elo += sg * gd;
  }
}
function revertElo(id) {
  const g = evGroup(M(id).event_id);
  for (const c of db.padel_elo_changes.filter((x) => x.match_id === id && x.active)) {
    db.padel_profiles.find((p) => p.id === c.player_id).elo -= c.delta; GM(g, c.player_id).elo -= c.group_delta; c.active = false;
  }
}
const M = (id) => db.padel_matches.find((m) => m.id === id);
const teamOf = (m) => ([m.a_left, m.a_right].includes(uid()) ? 'a' : [m.b_left, m.b_right].includes(uid()) ? 'b' : null);

const cleanPhone = (x) => {
  x = String(x || '').replace(/[\s\-().]/g, '');
  if (/^\+?45\d{8}$/.test(x)) return '+45' + x.slice(-8);
  if (/^\d{8}$/.test(x)) return '+45' + x;
  if (/^\+\d{8,15}$/.test(x)) return x;
  throw new Error('Ugyldigt telefonnummer');
};
const setPhone = (pid, ph) => {
  const c = db.padel_contacts.find((x) => x.player_id === pid);
  if (c) c.phone = cleanPhone(ph); else db.padel_contacts.push({ player_id: pid, phone: cleanPhone(ph) });
};
// Automatisk bøde ved afmelding (samme regler som databasen)
const signoffType = (evId, pid) => {
  const ev = db.padel_events.find((e) => e.id === evId);
  if (!ev || ev.status === 'afsluttet') return null;
  if (!db.padel_groups.find((x) => x.id === ev.group_id)?.fines_enabled) return null;
  const ss = db.padel_signups.filter((x) => x.event_id === evId).sort((a, b) => a.created_at.localeCompare(b.created_at) || a.player_id.localeCompare(b.player_id));
  const me_ = ss.find((x) => x.player_id === pid);
  if (!me_ || Date.parse(me_.created_at) > tick - 15 * 60e3 || me_.waitlisted) return null;
  const cap = 4 * (ev.court_ids || []).length;
  if (cap && ss.indexOf(me_) >= cap) return null;
  const ts = db.padel_fine_types.filter((t) => t.group_id === ev.group_id && t.active && !t.per_minute);
  const sameDay = new Date(tick).toISOString().slice(0, 10) >= ev.starts_at.slice(0, 10);
  return ((sameDay && ts.find((t) => t.auto === 'afbud_dagen')) || ts.find((t) => t.auto === 'afbud'))?.id || null;
};
const autoFine = (s) => {
  const tid = signoffType(s.event_id, s.player_id);
  if (!tid) return;
  const t = db.padel_fine_types.find((x) => x.id === tid), ev = db.padel_events.find((e) => e.id === s.event_id);
  db.padel_fines.push({ id: uuid(), group_id: ev.group_id, player_id: s.player_id, type_id: t.id, title: t.name, amount: t.amount, note: 'Meldte fra', event_id: ev.id, status: 'ubetalt', given_by: null, auto: true, created_at: now() });
};

const rmSeed = () => { db.padel_roadmap_v2 ||= [{ id: 'rm-1', title: 'App til iPhone', body: 'Venter på Apple', status: 'igang', audience: 'alle', hidden: false, sort: 10 }, { id: 'rm-2', title: 'Mails havner ikke i spam', body: null, status: 'plan', audience: 'alle', hidden: false, sort: 20 }, { id: 'rm-3', title: 'Hemmeligt punkt', body: null, status: 'plan', audience: 'alle', hidden: true, sort: 30 }]; };
const RPC = {
  padel_set_news_seen: ({ p_id }) => { if (me()) me().news_seen = p_id; },
  padel_set_theme: ({ p_theme }) => { me().theme = p_theme; },
  padel_vapid_public: () => 'BEl62iUYgUivxIkv69yViEuiBIa-Ib9-SkvMeAtA3LFgDzkrxZJjSgSnfckjBJuBkr3qBUYIHBQFLXYp5Nksh8U',
  padel_save_push_v2: ({ p_endpoint, p_p256dh, p_auth, p_mobile }) => { db.padel_push_subs.push({ endpoint: p_endpoint, user_id: uid(), p256dh: p_p256dh, auth: p_auth, enabled: true, mobile: !!p_mobile }); },
  padel_save_push: ({ p_endpoint, p_p256dh, p_auth }) => { db.padel_push_subs.push({ endpoint: p_endpoint, user_id: uid(), p256dh: p_p256dh, auth: p_auth, enabled: true }); },
  padel_disable_push: ({ p_endpoint }) => { db.padel_push_subs.filter((x) => x.endpoint === p_endpoint).forEach((x) => (x.enabled = false)); },
  padel_has_push: () => db.padel_push_subs.some((x) => x.user_id === uid() && x.enabled),
  padel_notifications_read: () => { db.padel_notifications.filter((n) => n.user_id === uid() && !n.read_at).forEach((n) => (n.read_at = now())); },
  padel_set_ranking_mode: ({ g, p_mode }) => { db.padel_groups.find((x) => x.id === g).ranking_mode = p_mode; },
  padel_center_ranking_v2: ({ c }) => {
    if (!me()?.is_superadmin) return [];
    const out = {};
    for (const m of db.padel_matches.filter((x) => x.status === 'bekraeftet')) {
      const ev = db.padel_events.find((e) => e.id === m.event_id);
      if (!ev || ev.center_id !== c || !ev.ranked || ev.cancelled_at) continue;
      for (const [pid, f, a] of [[m.a_left, m.score_a, m.score_b], [m.a_right, m.score_a, m.score_b], [m.b_left, m.score_b, m.score_a], [m.b_right, m.score_b, m.score_a]]) {
        const p = db.padel_profiles.find((x) => x.id === pid);
        const r = (out[pid] ||= { id: pid, name: p.name, gender: p.gender, elo: p.elo, matches: 0, wins: 0, pts: 0, last_at: ev.starts_at });
        r.matches++; if (f > a) r.wins++;
        r.pts += db.padel_elo_changes.find((x) => x.match_id === m.id && x.player_id === pid && x.active)?.delta || 0;
      }
    }
    return Object.values(out);
  },
  padel_tv_link_v2: ({ g }) => {
    if (!me()?.is_superadmin) throw new Error('TV-skærmen er ikke slået til endnu');
    db.padel_tv_links ||= [];
    let t = db.padel_tv_links.find((x) => x.group_id === g);
    if (!t) { t = { token: 'tv' + uuid().replace(/-/g, '').slice(0, 20), group_id: g }; db.padel_tv_links.push(t); }
    return t.token;
  },
  padel_tv_code_v2: ({ g }) => {
    if (!me()?.is_superadmin) throw new Error('TV-skærmen er ikke slået til endnu');
    db.padel_tv_links ||= []; db.padel_tv_codes ||= [];
    let t = db.padel_tv_links.find((x) => x.group_id === g);
    if (!t) { t = { token: 'tv' + uuid().replace(/-/g, '').slice(0, 20), group_id: g }; db.padel_tv_links.push(t); }
    let c = db.padel_tv_codes.find((x) => x.token === t.token);
    if (!c) { c = { code: String(1000 + db.padel_tv_codes.length), token: t.token }; db.padel_tv_codes.push(c); }
    return { code: c.code, token: t.token };
  },
  padel_tv_code_lookup_v2: ({ p_code }) => (db.padel_tv_codes || []).find((x) => x.code === p_code)?.token || null,
  padel_tv_v2: ({ p_token }) => {
    const t = (db.padel_tv_links || []).find((x) => x.token === p_token);
    if (!t) return null;
    const g = t.group_id, gr = db.padel_groups.find((x) => x.id === g);
    const short = (pid) => { const n = (db.padel_profiles.find((x) => x.id === pid)?.name || '').trim().split(' '); return n[0] + (n[1] ? ` ${n[1][0]}.` : ''); };
    const evs = db.padel_events.filter((e) => e.group_id === g && !e.cancelled_at).sort((a, b) => (b.status === 'igang') - (a.status === 'igang') || b.starts_at.localeCompare(a.starts_at));
    const ev = evs.find((e) => e.status === 'igang') || evs.find((e) => db.padel_matches.some((m) => m.event_id === e.id)) || null;
    const ms = ev ? db.padel_matches.filter((m) => m.event_id === ev.id).sort((a, b) => a.round_no - b.round_no) : [];
    const st = {};
    for (const m of ms.filter((x) => x.status === 'bekraeftet')) for (const [pid, f, a] of [[m.a_left, m.score_a, m.score_b], [m.a_right, m.score_a, m.score_b], [m.b_left, m.score_b, m.score_a], [m.b_right, m.score_b, m.score_a]]) {
      const r = (st[pid] ||= { name: short(pid), n: 0, w: 0, f: 0, a: 0, diff: 0, pts: 0 });
      r.n++; r.f += f; r.a += a; r.diff += f - a; if (f > a) r.w++;
      r.pts += db.padel_elo_changes.find((x) => x.match_id === m.id && x.player_id === pid && x.active)?.delta || 0;
    }
    return { group: gr.name, group_id: gr.id, now: now(),
      event: ev && { id: ev.id, title: ev.title, starts_at: ev.starts_at, status: ev.status, current_round: ev.current_round, format: ev.format, round_minutes: ev.round_minutes, duration_minutes: ev.duration_minutes, center: db.padel_centers.find((c) => c.id === ev.center_id)?.name },
      next: (() => { const n = db.padel_events.filter((e) => e.group_id === g && !e.cancelled_at && e.starts_at > now() && e.id !== ev?.id).sort((a, b) => a.starts_at.localeCompare(b.starts_at))[0];
        if (!n) return null; const su = db.padel_signups.filter((x) => x.event_id === n.id);
        return { id: n.id, starts_at: n.starts_at, title: n.title, center: db.padel_centers.find((c) => c.id === n.center_id)?.name, signed: su.length, spots: n.court_ids.length * 4, names: su.map((x) => short(x.player_id)) }; })(),
      last: null,
      courts: ev ? db.padel_courts.filter((c) => ev.court_ids.includes(c.id)).sort((a, b) => a.sort - b.sort).map((c) => ({ id: c.id, name: c.name })) : [],
      matches: ms.map((m) => ({ round: m.round_no, court: m.court_id, a: [short(m.a_left), short(m.a_right)], b: [short(m.b_left), short(m.b_right)], sa: m.score_a, sb: m.score_b, status: m.status,
        d: db.padel_elo_changes.find((x) => x.match_id === m.id && x.player_id === m.a_left && x.active)?.delta ?? null })),
      standings: Object.values(st).sort((a, b) => b.w - a.w || b.diff - a.diff),
      ranking: db.padel_group_members.filter((m) => m.group_id === g && m.status === 'aktiv').sort((a, b) => b.elo - a.elo).slice(0, 12).map((m) => ({ name: short(m.player_id), elo: m.elo })) };
  },
  padel_ranking: ({ g }) => {
    const mode = db.padel_groups.find((x) => x.id === g)?.ranking_mode || 'alle';
    if (mode === 'ingen' && !(me()?.is_superadmin || GM(g, uid())?.role === 'admin')) return [];
    const inGroup = (pid, gg) => db.padel_group_members.some((m) => m.player_id === pid && m.status === 'aktiv' && (!gg || m.group_id === gg) && !db.padel_groups.find((x) => x.id === m.group_id)?.archived);
    const mStart = new Date(new Date(tick).getFullYear(), new Date(tick).getMonth(), 1).toISOString();
    return db.padel_profiles.filter((p) => !p.deleted_at && !p.merged_into && (mode === 'gruppe' ? inGroup(p.id, g) : inGroup(p.id))).map((p) => {
      const r = { id: p.id, name: p.name, gender: p.gender, elo: p.elo, matches: 0, form: [], month_pts: 0, eggs: 0, cur_streak: 0, best_streak: 0 };
      const cs = db.padel_elo_changes.filter((c) => c.player_id === p.id && c.active).sort((a, b) => a.created_at.localeCompare(b.created_at));
      for (const c of cs) {
        const m = db.padel_matches.find((x) => x.id === c.match_id), ev = db.padel_events.find((e) => e.id === m.event_id);
        const onA = [m.a_left, m.a_right].includes(p.id), my = onA ? m.score_a : m.score_b, th = onA ? m.score_b : m.score_a;
        r.matches++; r.form.push(c.delta);
        if (ev.starts_at >= mStart) r.month_pts += c.delta;
        if (['saet', 'klassisk'].includes(ev.format) && th === 0 && my >= 6) r.eggs++;
        if (my > th) { r.cur_streak++; r.best_streak = Math.max(r.best_streak, r.cur_streak); } else r.cur_streak = 0;
      }
      r.form = r.form.slice(-5).reverse();
      return r;
    });
  },
  padel_delete_player: ({ p_user }) => {
    const p = db.padel_profiles.find((x) => x.id === p_user);
    if (p.is_superadmin) throw new Error('En superadmin kan ikke slettes');
    if (p_user !== uid() && !me()?.is_superadmin && !db.padel_group_members.some((m) => m.player_id === p_user && GM(m.group_id, uid())?.role === 'admin')) throw new Error('Det har du ikke adgang til');
    db.padel_group_members.filter((m) => m.player_id === p_user && m.status !== 'fjernet').forEach((m) => (m.status = 'fjernet'));
    p.deleted_at = now();
  },
  padel_reactivate_me: () => { if (me().deleted_at) { me().deleted_at = null; db.padel_admin_notices.push({ id: uuid(), kind: 'comeback', player_id: uid(), how: 'genaktiverede sin profil (samme mail)', elo: me().elo, seen: false, created_at: now() }); } },
  padel_notices_seen: ({ p_ids }) => { db.padel_admin_notices.filter((n) => p_ids.includes(n.id)).forEach((n) => (n.seen = true)); },
  padel_restore_player: ({ p_user }) => { db.padel_profiles.find((x) => x.id === p_user).deleted_at = null; },
  padel_archive_group: ({ g, p_archived }) => { if (!me()?.is_superadmin) throw new Error('Kun superadmin'); Object.assign(db.padel_groups.find((x) => x.id === g), { archived: p_archived }); },
  // Superadmin: ret og slet
  padel_super_update: ({ p_table, p_id, p_data }) => {
    if (!me()?.is_superadmin) throw new Error('Kun superadmin');
    let row;
    if (p_table === 'padel_group_members') { const [g, p] = p_id.split('|'); row = GM(g, p); } else row = db[p_table].find((r) => String(r.id) === String(p_id));
    if (!row) throw new Error('Fandt ikke det, der skulle rettes');
    if (p_table === 'padel_matches') revertElo(row.id);
    Object.assign(row, p_data);
    if (p_table === 'padel_matches' && row.status === 'bekraeftet') applyElo(row);
  },
  padel_super_prepare_delete: ({ p_table, p_id }) => {
    if (!me()?.is_superadmin) throw new Error('Kun superadmin');
    if (p_table === 'padel_matches') revertElo(p_id);
    if (p_table === 'padel_events') db.padel_matches.filter((m) => m.event_id === p_id).forEach((m) => revertElo(m.id));
  },
  // Forslagskasse
  padel_send_suggestion: ({ p_text, p_source, p_group }) => {
    if (!p_text?.trim()) throw new Error('Skriv dit forslag');
    const x = { id: uuid(), player_id: uid(), group_id: p_group || null, text: p_text.trim(), source: p_source === 'popup' ? 'popup' : 'profil', status: 'ny', reply: null, replied_at: null, reply_seen: true, created_at: now() };
    db.padel_suggestions.push(x); me().feedback_asked_at ||= now(); return x.id;
  },
  padel_answer_suggestion: ({ p_id, p_status, p_reply }) => {
    if (!me()?.is_superadmin) throw new Error('Kun superadmin');
    const x = db.padel_suggestions.find((y) => y.id === p_id), r = p_reply?.trim() || null;
    if (r !== x.reply || p_status !== x.status) x.reply_seen = false;
    if (r !== x.reply) x.replied_at = now();
    Object.assign(x, { status: p_status, reply: r });
  },
  padel_suggestion_replies_seen: () => { db.padel_suggestions.filter((x) => x.player_id === uid()).forEach((x) => (x.reply_seen = true)); },
  padel_should_ask_feedback: () => {
    const n = db.padel_settings[0].feedback_after_matches ?? 5, p = me();
    if (!p || n <= 0 || p.feedback_asked_at || p.placeholder) return false;
    return db.padel_matches.filter((m) => m.status === 'bekraeftet' && [m.a_left, m.a_right, m.b_left, m.b_right].includes(uid())).length >= n;
  },
  padel_feedback_asked: () => { me().feedback_asked_at ||= now(); },
  padel_set_feedback_after: ({ p_n }) => { db.padel_settings[0].feedback_after_matches = p_n; },
  padel_signoff_fine_type: ({ p_event, p_player }) => signoffType(p_event, p_player),
  padel_save_fine_type_v2: (a) => { const id = RPC.padel_save_fine_type(a); db.padel_fine_types.find((t) => t.id === id).auto = a.p_per_minute ? null : a.p_auto || null; return id; },
  padel_set_phone: ({ p_phone }) => setPhone(uid(), p_phone),
  padel_set_phone_v2: ({ p_phone }) => {
    setPhone(uid(), p_phone);
    const ph = cleanPhone(p_phone);
    const old = db.padel_profiles.find((p) => (p.placeholder || p.deleted_at) && !p.merged_into && p.id !== uid() && db.padel_contacts.some((c) => c.player_id === p.id && c.phone === ph));
    if (!old || db.padel_signups.some((x) => x.player_id === uid())) return null;
    const meId = uid(), sw = (x) => (x === old.id ? meId : x);
    me().elo = old.elo;
    db.padel_signups.forEach((x) => (x.player_id = sw(x.player_id)));
    db.padel_matches.forEach((m) => ['a_left', 'a_right', 'b_left', 'b_right'].forEach((k) => (m[k] = sw(m[k]))));
    db.padel_elo_changes.forEach((x) => (x.player_id = sw(x.player_id)));
    db.padel_fines.forEach((x) => (x.player_id = sw(x.player_id)));
    db.padel_group_members.forEach((x) => (x.player_id = sw(x.player_id)));
    old.merged_into = meId;
    if (old.deleted_at) db.padel_admin_notices.push({ id: uuid(), kind: 'comeback', player_id: meId, old_player_id: old.id, how: 'oprettede sig igen med samme telefonnummer', elo: old.elo, seen: false, created_at: now() });
    return old.id;
  },
  padel_admin_create_player: ({ g, p_name, p_phone, p_gender, p_side }) => {
    if (!(me()?.is_superadmin || GM(g, uid())?.role === 'admin')) throw new Error('Kun gruppens admin kan oprette spillere');
    const ph = cleanPhone(p_phone);
    if (db.padel_contacts.some((c) => c.phone === ph && !db.padel_profiles.find((p) => p.id === c.player_id)?.merged_into)) throw new Error('Der er allerede en spiller med det telefonnummer. Send dem en invitation i stedet.');
    const id = 'u-ph-' + uuid().slice(0, 8);
    db.padel_profiles.push({ id, name: p_name.trim(), gender: p_gender, side: p_side || 'begge', elo: 1000, is_admin: false, role: 'bruger', placeholder: true });
    db.padel_contacts.push({ player_id: id, phone: ph });
    db.padel_group_members.push({ group_id: g, player_id: id, role: 'bruger', status: 'aktiv', elo: 1000 });
    return id;
  },
  padel_admin_create_player_v2: ({ g, p_name, p_phone, p_gender, p_side }) => {
    if (!(me()?.is_superadmin || GM(g, uid())?.role === 'admin')) throw new Error('Kun gruppens admin kan oprette spillere');
    if (!['mand', 'kvinde'].includes(p_gender)) throw new Error('Vælg køn');
    const ph = p_phone ? cleanPhone(p_phone) : null;
    if (ph && db.padel_contacts.some((c) => c.phone === ph && !db.padel_profiles.find((p) => p.id === c.player_id)?.merged_into)) throw new Error('Der er allerede en spiller med det telefonnummer. Send dem en invitation i stedet.');
    const id = 'u-ph-' + uuid().slice(0, 8);
    db.padel_profiles.push({ id, name: p_name.trim(), gender: p_gender, side: p_side || 'begge', elo: 1000, is_admin: false, role: 'bruger', placeholder: true });
    if (ph) db.padel_contacts.push({ player_id: id, phone: ph });
    db.padel_group_members.push({ group_id: g, player_id: id, role: 'bruger', status: 'aktiv', elo: 1000 });
    return id;
  },
  padel_add_guests_v2: ({ g, p_names, p_gender, p_event }) => {
    const added = [], reused = [];
    for (const raw of p_names || []) {
      const n = raw.trim().replace(/\s+/g, ' '); if (!n) continue;
      let p = db.padel_profiles.find((x) => x.name.toLowerCase() === n.toLowerCase() && GM(g, x.id)?.status === 'aktiv');
      if (!p) { const id = RPC.padel_admin_create_player_v2({ g, p_name: n, p_phone: null, p_gender: p_gender || 'mand', p_side: 'begge' }); p = db.padel_profiles.find((x) => x.id === id); added.push(n); } else reused.push(n);
      if (p_event && !db.padel_signups.some((s) => s.event_id === p_event && s.player_id === p.id)) db.padel_signups.push({ event_id: p_event, player_id: p.id, created_at: now() });
    }
    return { added, reused };
  },
  padel_create_own_group_v2: ({ p_name, p_centers }) => {
    if (!p_centers?.length) throw new Error('Vælg mindst ét center');
    const id = 'g-' + uuid().slice(0, 8);
    db.padel_groups.push({ id, name: p_name.trim(), kind: 'gruppe', ranking_mode: 'gruppe', created_by: uid() });
    p_centers.forEach((c) => db.padel_group_centers.push({ group_id: id, center_id: c }));
    db.padel_group_members.push({ group_id: id, player_id: uid(), role: 'admin', status: 'aktiv', elo: 1000 });
    return id;
  },
  padel_admin_set_phone: ({ p_user, p_phone }) => setPhone(p_user, p_phone),
  padel_group_name: ({ g }) => db.padel_groups.find((x) => x.id === g)?.name,
  padel_request_join_event_v2: ({ e }) => {
    const ev = db.padel_events.find((x) => x.id === e); const g = ev && db.padel_groups.find((x) => x.id === ev.group_id);
    if (!g || g.kind === 'klub') return null;
    return { group: g.id, status: RPC.padel_request_join({ g: g.id }), name: g.name };
  },
  padel_request_join: ({ g }) => {
    const m = GM(g, uid());
    if (m?.status === 'aktiv') return 'aktiv';
    if (m) m.status = 'afventer'; else db.padel_group_members.push({ group_id: g, player_id: uid(), role: 'bruger', status: 'afventer', elo: 1000 });
    const admins = db.padel_group_members.filter((x) => x.group_id === g && x.status === 'aktiv' && x.role === 'admin').map((x) => x.player_id).concat(db.padel_profiles.filter((p) => p.is_superadmin).map((p) => p.id));
    notify(admins, 'anmodning', `${me().name} vil gerne være med`, 'Godkend eller afvis.', '/#/admin');
    db.padel_notifications.filter((n) => n.kind === 'anmodning' && !n.ref).forEach((n) => (n.ref = `join:${g}:${uid()}`));
    return 'afventer';
  },
  padel_set_member: ({ g, p, p_role, p_status }) => {
    const m = GM(g, p);
    if (m) Object.assign(m, { role: p_role, status: p_status }); else db.padel_group_members.push({ group_id: g, player_id: p, role: p_role, status: p_status, elo: 1000 });
    if (p_status !== 'afventer') db.padel_notifications.filter((n) => n.ref === `join:${g}:${p}` && !n.done_at).forEach((n) => { n.done_at = now(); n.read_at ||= now(); });
  },
  padel_create_group: ({ p_name, p_centers }) => {
    const id = uuid();
    db.padel_groups.push({ id, name: p_name });
    p_centers.forEach((c) => db.padel_group_centers.push({ group_id: id, center_id: c, enabled: true }));
    return id;
  },
  padel_set_group_centers: ({ g, p_centers }) => {
    db.padel_group_centers.filter((x) => x.group_id === g).forEach((x) => (x.enabled = p_centers.includes(x.center_id)));
    p_centers.filter((c) => !db.padel_group_centers.some((x) => x.group_id === g && x.center_id === c)).forEach((c) => db.padel_group_centers.push({ group_id: g, center_id: c, enabled: true }));
  },
  padel_rename_group: ({ g, p_name }) => { db.padel_groups.find((x) => x.id === g).name = p_name; },
  padel_set_global_public: ({ p_public }) => { db.padel_settings[0].global_ranking_public = p_public; },
  // Bødekasse
  padel_set_fines: ({ g, p_enabled, p_pay_to, p_note }) => {
    if (!(me()?.is_superadmin || GM(g, uid())?.role === 'admin')) throw new Error('Kun gruppens admin kan ændre bødekassen');
    Object.assign(db.padel_groups.find((x) => x.id === g), { fines_enabled: p_enabled, fines_pay_to: p_pay_to || null, fines_note: p_note || null });
    if (p_enabled && !db.padel_fine_types.some((t) => t.group_id === g))
      [['For sent fremmøde', 5, true], ['Afbud efter tilmelding', 30, false, 'afbud'], ['Afbud på dagen', 100, false, 'afbud_dagen'], ['Udeblivelse', 500], ['Dårlig opførsel', 30], ['Glemte sager', 30]]
        .forEach(([name, amount, pm, auto], i) => db.padel_fine_types.push({ id: uuid(), group_id: g, name, amount, per_minute: !!pm, sort: i + 1, active: true, auto: auto || null }));
  },
  padel_set_fines_block_v2: ({ g, p_on }) => { if (!isAdm(g)) throw new Error('Kun gruppens admin kan ændre bødekassen'); db.padel_groups.find((x) => x.id === g).fines_block_signup = p_on; },
  padel_set_fines_v2: (a) => {
    if (a.p_box_url && !/^https:\/\//i.test(a.p_box_url)) throw new Error('Linket til MobilePay Box skal starte med https://');
    RPC.padel_set_fines(a); db.padel_groups.find((x) => x.id === a.g).fines_box_url = a.p_box_url || null;
  },
  padel_save_fine_type: ({ p_id, g, p_name, p_amount, p_per_minute }) => {
    if (p_id) { Object.assign(db.padel_fine_types.find((t) => t.id === p_id), { name: p_name, amount: p_amount, per_minute: p_per_minute }); return p_id; }
    const t = { id: uuid(), group_id: g, name: p_name, amount: p_amount, per_minute: p_per_minute, sort: 99, active: true }; db.padel_fine_types.push(t); return t.id;
  },
  padel_set_fine_type_active: ({ p_id, p_active }) => { db.padel_fine_types.find((t) => t.id === p_id).active = p_active; },
  padel_give_fine: ({ g, p_player, p_type, p_minutes, p_title, p_amount, p_note }) => {
    if (!canRun(g)) throw new Error('Kun admin og superbruger kan give bøder');
    const t = p_type && db.padel_fine_types.find((x) => x.id === p_type);
    if (t?.per_minute && !(p_minutes > 0)) throw new Error('Angiv antal minutter');
    if (!t && (!p_title || !(p_amount > 0))) throw new Error('Skriv hvad bøden er for og et beløb');
    const f = { id: uuid(), group_id: g, player_id: p_player, type_id: t?.id || null, title: t ? t.name : p_title, amount: t ? (t.per_minute ? t.amount * p_minutes : t.amount) : p_amount,
      minutes: t?.per_minute ? p_minutes : null, note: p_note, status: 'ubetalt', given_by: uid(), created_at: now() };
    db.padel_fines.push(f); return f.id;
  },
  padel_fine_paid: ({ p_fine }) => {
    const f = db.padel_fines.find((x) => x.id === p_fine);
    const others = db.padel_group_members.some((m) => m.group_id === f.group_id && m.status === 'aktiv' && (m.role === 'admin' || m.fines_manager) && m.player_id !== uid());
    if (f.player_id === uid() && (others || !fineOk(f.group_id))) { if (f.status === 'afventer') throw new Error('En anden skal godkende din egen bøde'); f.status = 'afventer'; }
    else if (fineOk(f.group_id)) f.status = 'betalt'; else throw new Error('Kun admin eller bødeansvarlig kan godkende betalinger');
  },
  padel_fines_seen: ({ p_ids }) => { db.padel_fines.filter((f) => p_ids.includes(f.id) && f.player_id === uid()).forEach((f) => (f.seen_at = now())); },
  padel_fine_set_status: ({ p_fine, p_status }) => { const f = db.padel_fines.find((x) => x.id === p_fine); if (!fineOk(f.group_id)) throw new Error('Kun admin eller bødeansvarlig'); f.status = p_status; },
  padel_fine_set_manager: ({ g, p_user, p_on }) => { if (!(me()?.is_superadmin || GM(g, uid())?.role === 'admin')) throw new Error('Kun admin'); GM(g, p_user).fines_manager = !!p_on; },
  padel_global_ranking: () => db.padel_profiles.map((p) => ({ id: p.id, name: p.name, gender: p.gender, elo: p.elo, matches: db.padel_elo_changes.filter((c) => c.player_id === p.id && c.active).length })),
  padel_set_event_courts: ({ p_event, p_courts }) => { db.padel_events.find((e) => e.id === p_event).court_ids = p_courts; },
  padel_save_profile: ({ p_name, p_gender, p_side }) => {
    const p = me();
    if (p) Object.assign(p, { name: p_name, gender: p_gender, side: p_side });
    else db.padel_profiles.push({ id: uid(), name: p_name, gender: p_gender, side: p_side, elo: 1000, is_admin: false, role: 'bruger' });
  },
  padel_set_role: ({ p_user, p_role }) => { Object.assign(db.padel_profiles.find((p) => p.id === p_user), { role: p_role, is_admin: p_role === 'admin' }); },
  padel_admin_update_player: ({ p_user, p_name, p_gender, p_side }) => { Object.assign(db.padel_profiles.find((p) => p.id === p_user), { name: p_name, gender: p_gender, side: p_side }); },
  padel_report_result: ({ p_match, p_a, p_b }) => {
    const fm = db.padel_events.find((e) => e.id === M(p_match).event_id).format;
    if (['saet', 'klassisk'].includes(fm) && (p_a > 7 || p_b > 7 || (p_a === 7 && p_b === 7))) throw new Error('Et hold kan højst få 7 i et sæt');
    const m = M(p_match);
    // Første resultat sætter dagen i gang (frie spiltyper har ingen "Start runde")
    const ev = db.padel_events.find((e) => e.id === m.event_id);
    if (ev.status === 'planlagt') Object.assign(ev, { status: 'igang', current_round: Math.max(ev.current_round, m.round_no) });
    else if (ev.status === 'igang' && ev.format !== 'rotation') ev.current_round = Math.max(ev.current_round, m.round_no);
    if (superuser() || m.status === 'planlagt') { if (!superuser() && !teamOf(m)) throw new Error('Du spiller ikke i denne kamp'); revertElo(m.id); Object.assign(m, { score_a: p_a, score_b: p_b, status: 'bekraeftet', changed: false, prev_score_a: null, prev_score_b: null }); return applyElo(m); }
    const t = teamOf(m); if (!t) throw new Error('Du spiller ikke i denne kamp');
    if (m.status === 'planlagt') return Object.assign(m, { score_a: p_a, score_b: p_b, status: 'indtastet', reported_team: t, reported_by: uid(), changed: false });
    if (m.score_a === p_a && m.score_b === p_b) return;
    if (m.status === 'indtastet' && m.reported_by === uid()) return Object.assign(m, { score_a: p_a, score_b: p_b });
    if (m.status === 'bekraeftet') { revertElo(m.id); Object.assign(m, { prev_score_a: m.score_a, prev_score_b: m.score_b }); }
    Object.assign(m, { score_a: p_a, score_b: p_b, status: 'indtastet', reported_team: t, reported_by: uid(), changed: true });
  },
  padel_confirm_result: ({ p_match }) => {
    const m = M(p_match), t = teamOf(m);
    if (!superuser() && (!t || t === m.reported_team)) throw new Error('Resultatet skal godkendes af modstanderholdet');
    Object.assign(m, { status: 'bekraeftet', changed: false, prev_score_a: null, prev_score_b: null }); applyElo(m);
  },
  padel_reject_result: ({ p_match }) => {
    const m = M(p_match);
    if (m.changed && m.prev_score_a != null) { Object.assign(m, { status: 'bekraeftet', score_a: m.prev_score_a, score_b: m.prev_score_b, changed: false, prev_score_a: null, prev_score_b: null }); return applyElo(m); }
    Object.assign(m, { status: 'planlagt', score_a: null, score_b: null, reported_team: null, changed: false });
  },
  padel_admin_reset_match: ({ p_match }) => { revertElo(p_match); Object.assign(M(p_match), { status: 'planlagt', score_a: null, score_b: null, reported_team: null }); },
  padel_admin_set_teams: ({ p_match, p_al, p_ar, p_bl, p_br, p_court }) => { Object.assign(M(p_match), { a_left: p_al, a_right: p_ar, b_left: p_bl, b_right: p_br, court_id: p_court }); },
  padel_start_round: ({ p_event, p_round }) => { Object.assign(db.padel_events.find((e) => e.id === p_event), { current_round: p_round, round_started_at: now(), status: 'igang' }); },
  padel_cancel_event_v2: ({ p_event, p_cancel, p_reason }) => {
    const e = db.padel_events.find((x) => x.id === p_event);
    if (p_cancel && e.status !== 'planlagt') throw new Error('Kun en spilledag, der ikke er gået i gang, kan aflyses');
    if (!!e.cancelled_at === !!p_cancel) return 0;
    Object.assign(e, { cancelled_at: p_cancel ? now() : null, cancelled_by: p_cancel ? uid() : null, cancel_reason: p_cancel ? (p_reason || null) : null });
    const us = db.padel_signups.filter((x) => x.event_id === p_event && x.player_id !== uid()).map((x) => x.player_id);
    if (us.length) notify(us, 'aflyst', (p_cancel ? 'Aflyst: ' : 'Ikke aflyst alligevel: ') + e.starts_at.slice(0, 10), p_reason || '', '/#/fredag/' + p_event);
    return us.length;
  },
  padel_set_event_status: ({ p_event, p_status }) => { db.padel_events.find((e) => e.id === p_event).status = p_status; },
  padel_admin_set_ranked: ({ p_event, p_ranked }) => {
    const ev = db.padel_events.find((e) => e.id === p_event);
    const ms = db.padel_matches.filter((m) => m.event_id === p_event);
    if (p_ranked) { ev.ranked = true; ms.filter((m) => m.status === 'bekraeftet').forEach(applyElo); }
    else { ms.forEach((m) => revertElo(m.id)); ev.ranked = false; }
  },
};


// ---------- Juniorklub ----------
const code = () => uuid().replace(/-/g, '').slice(0, 12);
const KID = (id) => db.padel_club_kids.find((k) => k.id === id);
const kidMine = (id) => db.padel_club_guardians.some((x) => x.kid_id === id && x.user_id === uid() && x.active) || KID(id)?.player_id === uid();
const teamGroup = (t) => db.padel_club_teams.find((x) => x.id === t)?.group_id;
const sessGroup = (s) => teamGroup(db.padel_club_sessions.find((x) => x.id === s)?.team_id);
// Godkender bøder: admin (eller superadmin) eller bødeansvarlig
const fineOk = (g) => me()?.is_superadmin || GM(g, uid())?.status === 'aktiv' && (GM(g, uid()).role === 'admin' || GM(g, uid()).fines_manager);
const trainerIds = (g) => db.padel_group_members.filter((m) => m.group_id === g && m.status === 'aktiv' && ['admin', 'superbruger'].includes(m.role)).map((m) => m.player_id);
const clubPeople = (g, t) => db.padel_club_kids.filter((k) => k.group_id === g && k.status === 'aktiv' && (!t || k.team_id === t))
  .flatMap((k) => [...db.padel_club_guardians.filter((x) => x.kid_id === k.id && x.active).map((x) => x.user_id), k.player_id]).filter(Boolean);
const activate = (g, u) => { const m = GM(g, u); if (m) { if (m.status !== 'aktiv') m.status = 'aktiv'; } else db.padel_group_members.push({ group_id: g, player_id: u, role: 'bruger', status: 'aktiv', elo: 1000 }); };
const upsert = (t, keys, row) => { const x = db[t].find((r) => keys.every((k) => r[k] === row[k])); if (x) Object.assign(x, row); else db[t].push(row); };
const needTrainer = (g) => { if (!canRun(g)) throw new Error('Kun klubbens trænere'); };
Object.assign(RPC, {
  padel_group_kind: ({ g }) => db.padel_groups.find((x) => x.id === g && !x.archived)?.kind || 'gruppe',
  padel_create_group_v2: ({ p_name, p_centers, p_kind }) => { const id = RPC.padel_create_group({ p_name, p_centers: p_centers || [] }); db.padel_groups.find((x) => x.id === id).kind = p_kind; return id; },
  padel_club_apply: ({ g, p_kids }) => {
    if (!me()) throw new Error('Opret din profil først');
    const ks = p_kids.filter((k) => k.name?.trim());
    if (!ks.length) throw new Error('Skriv barnets navn');
    for (const k of ks) {
      const id = uuid();
      db.padel_club_kids.push({ id, group_id: g, name: k.name.trim(), birth_year: k.birth_year ? +k.birth_year : null, note: k.note?.trim() || null, status: 'ansoegt', team_id: null, player_id: null, login_code: code(), guardian_code: code(), created_by: uid(), created_at: now() });
      db.padel_club_guardians.push({ kid_id: id, user_id: uid(), active: true });
    }
    notify(trainerIds(g), 'klub_ind', 'Ny indmeldelse: ' + ks.map((k) => k.name.trim()).join(', '), 'Godkend under Admin.', '/#/admin');
    return ks.length;
  },
  padel_club_decide: ({ p_kid, p_status, p_team }) => {
    const k = KID(p_kid); needTrainer(k.group_id);
    Object.assign(k, { status: p_status, team_id: p_team || k.team_id, approved_by: uid() });
    if (k.wish_team && k.wish_team === k.team_id) k.wish_team = null;
    const us = db.padel_club_guardians.filter((x) => x.kid_id === k.id && x.active).map((x) => x.user_id);
    if (p_status === 'aktiv') { [...us, k.player_id].filter(Boolean).forEach((u) => activate(k.group_id, u)); notify([...us, k.player_id], 'klub_optaget', `${k.name} er optaget 🎾`, 'Se træningstiderne i appen.', '/#/traening'); }
    else notify(us, 'klub_afvist', `${k.name} er ikke optaget`, '', '/#/profil');
  },
  padel_club_set_kid: ({ p_kid, p_name, p_birth_year, p_team, p_status }) => { const k = KID(p_kid); needTrainer(k.group_id); Object.assign(k, { name: p_name.trim(), birth_year: p_birth_year, team_id: p_team, status: p_status }); if (k.wish_team && k.wish_team === k.team_id) k.wish_team = null; },
  padel_club_leave: ({ p_kid }) => { if (!kidMine(p_kid) && !canRun(KID(p_kid).group_id)) throw new Error('Det har du ikke adgang til'); KID(p_kid).status = 'udmeldt'; },
  padel_club_save_team: ({ p_id, g, p_name, p_archived }) => {
    if (p_id) { const t = db.padel_club_teams.find((x) => x.id === p_id); needTrainer(t.group_id); Object.assign(t, { name: p_name.trim(), archived: !!p_archived }); return p_id; }
    needTrainer(g); if (!p_name?.trim()) throw new Error('Skriv holdets navn');
    const t = { id: uuid(), group_id: g, name: p_name.trim(), sort: db.padel_club_teams.filter((x) => x.group_id === g).length + 1, archived: false }; db.padel_club_teams.push(t);
    if (GM(g, uid())?.role === 'superbruger') db.padel_club_team_trainers.push({ team_id: t.id, user_id: uid(), active: true });
    return t.id;
  },
  padel_club_save_session_v2: (a) => { const id = RPC.padel_club_save_session(a); Object.assign(db.padel_club_sessions.find((x) => x.id === id), { valid_from: a.p_from || null, valid_to: a.p_to || null }); return id; },
  padel_club_save_session: ({ p_id, p_team, p_weekday, p_start, p_end, p_place, p_active }) => {
    needTrainer(teamGroup(p_team));
    if (p_end <= p_start) throw new Error('Sluttid skal være efter starttid');
    const v = { weekday: p_weekday, start_time: p_start + ':00', end_time: p_end + ':00', place: p_place?.trim() || null, active: p_active !== false };
    if (p_id) { Object.assign(db.padel_club_sessions.find((x) => x.id === p_id), v); return p_id; }
    const s = { id: uuid(), team_id: p_team, ...v, created_by: uid(), created_at: now() }; db.padel_club_sessions.push(s); return s.id;
  },
  padel_club_cake_v2: ({ p_session, p_day, p_on }) => {
    upsert('padel_club_cakes', ['session_id', 'day', 'user_id'], { session_id: p_session, day: p_day, user_id: uid(), active: !!p_on, name: db.padel_profiles?.find((x) => x.id === uid())?.name || null });
  },
  padel_club_set_absence: ({ p_session, p_day, p_kid, p_status, p_reason }) => {
    if (!kidMine(p_kid) && !canRun(sessGroup(p_session))) throw new Error('Det har du ikke adgang til');
    upsert('padel_club_absence', ['session_id', 'day', 'kid_id'], { session_id: p_session, day: p_day, kid_id: p_kid, status: p_status, reason: p_reason || null, set_by: uid() });
  },
  padel_club_set_attendance: ({ p_session, p_day, p_kid, p_present }) => { needTrainer(sessGroup(p_session)); upsert('padel_club_attendance', ['session_id', 'day', 'kid_id'], { session_id: p_session, day: p_day, kid_id: p_kid, present: p_present }); },
  padel_club_cancel: ({ p_session, p_day, p_cancelled, p_note }) => {
    const g = sessGroup(p_session); needTrainer(g);
    upsert('padel_club_cancellations', ['session_id', 'day'], { session_id: p_session, day: p_day, cancelled: p_cancelled, note: p_note || null, set_by: uid(), updated_at: now() });
    const s = db.padel_club_sessions.find((x) => x.id === p_session);
    notify(clubPeople(g, s.team_id), 'klub_aflyst', (p_cancelled ? 'Træning aflyst ' : 'Træning genoprettet ') + p_day, p_note || '', '/#/traening');
  },
  padel_club_post: ({ g, p_team, p_title, p_body, p_pinned }) => {
    needTrainer(g); if (!p_body?.trim()) throw new Error('Skriv en besked');
    const p = { id: uuid(), group_id: g, team_id: p_team || null, author: uid(), title: p_title?.trim() || null, body: p_body.trim(), pinned: !!p_pinned, hidden: false, created_at: now() };
    db.padel_club_posts.push(p);
    notify([...clubPeople(g, p_team), ...trainerIds(g)].filter((x) => x !== uid()), 'klub_opslag', '📣 ' + (p.title || 'Nyt opslag'), p.body.slice(0, 140), '/#/opslag');
    return p.id;
  },
  padel_club_update_post: ({ p_id, p_title, p_body, p_pinned, p_hidden }) => { const p = db.padel_club_posts.find((x) => x.id === p_id); needTrainer(p.group_id); Object.assign(p, { title: p_title, body: p_body, pinned: !!p_pinned, hidden: !!p_hidden }); },
  padel_club_set_fee: ({ g, p_fee, p_label, p_url, p_info }) => {
    if (!(me()?.is_superadmin || GM(g, uid())?.role === 'admin')) throw new Error('Kun klubbens admin');
    if (p_url && !/^https:\/\//i.test(p_url)) throw new Error('Linket til MobilePay skal starte med https://');
    Object.assign(db.padel_groups.find((x) => x.id === g), { club_fee: p_fee || null, club_fee_label: p_label?.trim() || null, club_fee_url: p_url?.trim() || null, club_info: p_info?.trim() || null });
  },
  padel_club_fee_paid: ({ p_kid }) => {
    const k = KID(p_kid), lbl = db.padel_groups.find((x) => x.id === k.group_id).club_fee_label;
    const st = canRun(k.group_id) ? 'betalt' : kidMine(p_kid) ? 'afventer' : null;
    if (!st) throw new Error('Det har du ikke adgang til');
    const cur = db.padel_club_fees.find((x) => x.kid_id === p_kid && x.label === lbl);
    upsert('padel_club_fees', ['kid_id', 'label'], { kid_id: p_kid, label: lbl, status: cur?.status === 'betalt' ? 'betalt' : st });
  },
  padel_club_fee_set: ({ p_kid, p_status }) => { const k = KID(p_kid); upsert('padel_club_fees', ['kid_id', 'label'], { kid_id: p_kid, label: db.padel_groups.find((x) => x.id === k.group_id).club_fee_label, status: p_status, updated_at: now() }); },
  padel_club_code_info: ({ p_code }) => {
    const k = db.padel_club_kids.find((x) => x.login_code === p_code || x.guardian_code === p_code);
    return k ? { kind: k.login_code === p_code ? 'barn' : 'foraelder', kid: k.name, club: db.padel_groups.find((x) => x.id === k.group_id).name, group_id: k.group_id } : null;
  },
  padel_club_claim: ({ p_code }) => {
    if (!me()) throw new Error('Opret din profil først');
    const k = db.padel_club_kids.find((x) => x.login_code === p_code || x.guardian_code === p_code);
    if (!k) throw new Error('Linket virker ikke længere. Bed om et nyt.');
    if (k.login_code === p_code) { k.player_id = uid(); k.login_code = code(); }
    else { upsert('padel_club_guardians', ['kid_id', 'user_id'], { kid_id: k.id, user_id: uid(), active: true }); k.guardian_code = code(); }
    if (k.status === 'aktiv') activate(k.group_id, uid());
    return k.group_id;
  },
});


// Etape 1: oplysninger, trænere på hold, kasserer
const isAdm = (g) => me()?.is_superadmin || GM(g, uid())?.status === 'aktiv' && GM(g, uid())?.role === 'admin';
const nlRight = (g) => isAdm(g) || (db.padel_rights_v2 || []).some((x) => x.group_id === g && x.user_id === uid() && x.rights.includes('nyhedsbrev'));
const nlRecipients = (g) => db.padel_group_members.filter((m) => m.group_id === g && m.status === 'aktiv' && !(db.padel_newsletter_optout_v2 || []).some((o) => o.group_id === g && o.user_id === m.player_id && o.off)).map((m) => db.padel_profiles.find((p) => p.id === m.player_id)).filter((p) => p?.email);
const treasurer = (g) => isAdm(g) || db.padel_club_staff.some((x) => x.group_id === g && x.user_id === uid() && x.treasurer);
Object.assign(RPC, {
  padel_club_apply_v2: ({ g, p_kids }) => {
    const n = RPC.padel_club_apply({ g, p_kids });
    const mine = db.padel_club_kids.filter((k) => k.group_id === g && k.created_by === uid()).slice(-n);
    mine.forEach((k, i) => {
      const x = p_kids.filter((y) => y.name?.trim())[i];
      Object.assign(k, { birth_date: x.birth_date || null, birth_year: x.birth_date ? +x.birth_date.slice(0, 4) : null, gender: x.gender || null, photo_ok: x.photo_ok ?? null, address: x.address || null });
      if (x.info?.trim()) db.padel_club_kid_info.push({ kid_id: k.id, info: x.info.trim() });
    });
    return n;
  },
  padel_club_update_kid: ({ p_kid, p_name, p_birth_date, p_gender, p_photo_ok, p_info, p_address }) => {
    const k = KID(p_kid);
    if (!kidMine(p_kid) && !canRun(k.group_id)) throw new Error('Det har du ikke adgang til');
    Object.assign(k, { name: p_name.trim(), birth_date: p_birth_date, birth_year: p_birth_date ? +p_birth_date.slice(0, 4) : k.birth_year, gender: { mand: 'dreng', kvinde: 'pige' }[p_gender] || p_gender, photo_ok: p_photo_ok, address: p_address || null });
    upsert('padel_club_kid_info', ['kid_id'], { kid_id: p_kid, info: p_info?.trim() || null });
  },
  padel_club_kid_new_code: ({ p_kid }) => { if (!kidMine(p_kid)) throw new Error('Det har du ikke adgang til'); const k = KID(p_kid); k.login_code = uuid().replace(/-/g, '').slice(0, 12); return k.login_code; },
  padel_club_set_remind: ({ p_kid, p_pattern }) => { const g = db.padel_club_guardians.find((m) => m.kid_id === p_kid && m.user_id === uid() && m.active !== false); if (!g) throw new Error('Det har du ikke adgang til'); g.remind_pattern = p_pattern === '11111111111111' ? null : p_pattern; },
  padel_set_group_mail: ({ g, p_enabled, p_reply_to }) => { if (!isAdm(g)) throw new Error('Kun gruppens admin'); const r = (p_reply_to || '').trim(); if (r && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(r)) throw new Error('Mailadressen ser forkert ud'); Object.assign(db.padel_groups.find((x) => x.id === g), { mail_enabled: !!p_enabled, mail_reply_to: r || null }); },
  padel_day_streaks: ({ g }) => {
    const evs = db.padel_events.filter((e) => e.group_id === g && e.status === 'afsluttet').sort((a, b) => a.starts_at.localeCompare(b.starts_at));
    const cur = {}, best = {};
    for (const e of evs) {
      const pl = new Set(db.padel_matches.filter((m) => m.event_id === e.id).flatMap((m) => [m.a_left, m.a_right, m.b_left, m.b_right]).filter(Boolean));
      if (!pl.size) continue;
      for (const p of new Set([...Object.keys(cur), ...pl])) { cur[p] = pl.has(p) ? (cur[p] || 0) + 1 : 0; best[p] = Math.max(best[p] || 0, cur[p]); }
    }
    const days = db.padel_events.filter((e) => e.group_id === g).map((e) => (new Date(e.starts_at).getDay() + 6) % 7);
    const cnt = {}; days.forEach((d) => (cnt[d] = (cnt[d] || 0) + 1));
    const wd = Object.entries(cnt).sort((a, b) => b[1] - a[1])[0]?.[0];
    return { word: ['mandage', 'tirsdage', 'onsdage', 'torsdage', 'fredage', 'lørdage', 'søndage'][wd] || 'spilledage', rows: Object.keys(best).map((id) => ({ id, cur: cur[id], best: best[id] })) };
  },
  padel_club_kid_family: ({ p_kids }) => db.padel_club_guardians.filter((g) => g.active !== false && p_kids.includes(g.kid_id) && db.padel_club_guardians.some((m) => m.kid_id === g.kid_id && m.user_id === uid() && m.active !== false))
    .map((g) => ({ kid_id: g.kid_id, user_id: g.user_id, name: db.padel_profiles.find((p) => p.id === g.user_id)?.name || '' })),
  padel_club_remove_guardian: ({ p_kid, p_user }) => {
    if (!db.padel_club_guardians.some((m) => m.kid_id === p_kid && m.user_id === uid() && m.active !== false)) throw new Error('Det har du ikke adgang til');
    if (p_user === uid()) throw new Error('Du kan ikke fjerne dig selv her');
    db.padel_club_guardians.filter((g) => g.kid_id === p_kid && g.user_id === p_user).forEach((g) => (g.active = false));
  },
  padel_club_set_team_trainers: ({ p_team, p_users }) => {
    if (!isAdm(teamGroup(p_team))) throw new Error('Kun klubbens admin');
    db.padel_club_team_trainers.filter((x) => x.team_id === p_team).forEach((x) => (x.active = p_users.includes(x.user_id)));
    p_users.forEach((u) => upsert('padel_club_team_trainers', ['team_id', 'user_id'], { team_id: p_team, user_id: u, active: true }));
  },
  padel_club_set_staff: ({ g, p_user, p_treasurer, p_cert_date }) => {
    if (!isAdm(g)) throw new Error('Kun klubbens admin');
    upsert('padel_club_staff', ['group_id', 'user_id'], { group_id: g, user_id: p_user, treasurer: !!p_treasurer });
    upsert('padel_club_certs', ['group_id', 'user_id'], { group_id: g, user_id: p_user, cert_date: p_cert_date });
    if (p_title === 'Formand') GM(g, p_user).role = 'admin';
  },
  padel_club_set_fee_v2: (a) => { RPC.padel_club_set_fee(a); db.padel_groups.find((x) => x.id === a.g).club_collect_address = !!a.p_collect_address; },
  padel_club_fee_reminder: ({ g }) => {
    if (!treasurer(g)) throw new Error('Kun kasserer og admin');
    const lbl = db.padel_groups.find((x) => x.id === g).club_fee_label;
    const kids = db.padel_club_kids.filter((k) => k.group_id === g && k.status === 'aktiv' && !db.padel_club_fees.some((f) => f.kid_id === k.id && f.label === lbl && f.status !== 'ubetalt'));
    const us = [...new Set(kids.flatMap((k) => db.padel_club_guardians.filter((x) => x.kid_id === k.id && x.active).map((x) => x.user_id)))];
    notify(us, 'klub_kontingent', '💳 Husk kontingent ' + lbl, 'Kontingentet er ikke betalt endnu.', '/#/traening');
    return us.length;
  },
  padel_club_trainer_contacts: ({ g }) => db.padel_group_members.filter((m) => m.group_id === g && m.status === 'aktiv' && ['admin', 'superbruger'].includes(m.role))
    .map((m) => ({ user_id: m.player_id, name: db.padel_profiles.find((p) => p.id === m.player_id)?.name, phone: db.padel_contacts.find((c) => c.player_id === m.player_id)?.phone || null,
      team_ids: db.padel_club_team_trainers.filter((x) => x.user_id === m.player_id && x.active).map((x) => x.team_id) }))
    .filter((x) => GM(g, x.user_id).role === 'superbruger' || x.team_ids.length),
  padel_club_my_treasurer: () => db.padel_club_staff.filter((x) => x.user_id === uid() && x.treasurer).map((x) => x.group_id),
});
// Kassereren må markere betalt
const _feePaid = RPC.padel_club_fee_paid, _feeSet = RPC.padel_club_fee_set;
RPC.padel_club_fee_paid = (a) => { const k = KID(a.p_kid); if (treasurer(k.group_id) && !canRun(k.group_id)) { upsert('padel_club_fees', ['kid_id', 'label'], { kid_id: k.id, label: db.padel_groups.find((x) => x.id === k.group_id).club_fee_label, status: 'betalt' }); return; } return _feePaid(a); };
RPC.padel_club_fee_set = _feeSet;


// Etape 2: påmindelser, afbudsfrist, kalender
Object.assign(RPC, {
  padel_club_set_options: ({ g, p_reminders, p_absence_hours }) => { if (!isAdm(g)) throw new Error('Kun klubbens admin'); Object.assign(db.padel_groups.find((x) => x.id === g), { club_reminders: p_reminders, club_absence_hours: p_absence_hours || null }); },
  padel_ical_token: ({ p_new }) => { const p = me(); if (!p.ical_token || p_new) p.ical_token = code() + code(); return p.ical_token; },
});
const _setAbs = RPC.padel_club_set_absence;
RPC.padel_club_set_absence = (a) => {
  _setAbs(a);
  const k = KID(a.p_kid), g = k.group_id, hrs = db.padel_groups.find((x) => x.id === g).club_absence_hours, s = db.padel_club_sessions.find((x) => x.id === a.p_session);
  const startMs = Date.parse(`${a.p_day}T${s.start_time.slice(0, 5)}:00+01:00`);
  const late = a.p_status === 'afbud' && hrs > 0 && !canRun(g) && Date.now() > startMs - hrs * 3600e3;
  db.padel_club_absence.find((x) => x.session_id === a.p_session && x.day === a.p_day && x.kid_id === a.p_kid).late = late;
  if (late) notify(db.padel_club_team_trainers.filter((x) => x.team_id === k.team_id && x.active).map((x) => x.user_id), 'klub_sent_afbud', 'Sent afbud: ' + k.name, a.p_reason || '', '/#/traening');
};


// Etape 3: arrangementer, forældrehjælp, venteliste, prøvetræning
// Beskeden om indmeldelse forsvinder, når forælderen ikke har flere børn, der venter på svar
const kidDone = (k) => {
  if (db.padel_club_kids.some((x) => x.group_id === k.group_id && x.created_by === k.created_by && x.status === 'ansoegt' && !x.waitlist)) return;
  db.padel_notifications.filter((n) => n.ref === `kids:${k.group_id}:${k.created_by}` && !n.done_at).forEach((n) => { n.done_at = now(); n.read_at ||= now(); });
};
const EV = (id) => db.padel_club_events.find((e) => e.id === id);
Object.assign(RPC, {
  padel_club_apply_v3: ({ g, p_kids }) => {
    const n = RPC.padel_club_apply_v2({ g, p_kids });
    db.padel_notifications.filter((x) => x.kind === 'klub_ind' && !x.ref).forEach((x) => (x.ref = `kids:${g}:${uid()}`));
    const ks = p_kids.filter((y) => y.name?.trim());
    db.padel_club_kids.filter((k) => k.group_id === g && k.created_by === uid()).slice(-n).forEach((k, i) => { k.trial_requested = !!ks[i].trial; k.waitlist = false; k.trial = false; });
    return n;
  },
  padel_club_decide_v2: (a) => { RPC._decide_v2(a); kidDone(KID(a.p_kid)); },
  _decide_v2: ({ p_kid, p_action, p_team }) => {
    const k = KID(p_kid); needTrainer(k.group_id);
    if (p_action === 'venteliste') { Object.assign(k, { status: 'ansoegt', waitlist: true, team_id: p_team || k.team_id }); return; }
    if (['aktiv', 'proeve'].includes(p_action) && !(p_team || k.team_id) && db.padel_club_teams.some((t) => t.group_id === k.group_id && !t.archived)) throw new Error('Vælg et hold til barnet først');
    if (p_action === 'afvist') { Object.assign(k, { status: 'afvist', waitlist: false }); return; }
    RPC.padel_club_decide({ p_kid, p_status: 'aktiv', p_team });
    Object.assign(k, { waitlist: false, trial: p_action === 'proeve' });
  },
  padel_club_set_team_max: ({ p_team, p_max }) => { if (!isAdm(teamGroup(p_team))) throw new Error('Kun klubbens admin'); db.padel_club_teams.find((t) => t.id === p_team).max_kids = p_max || null; },
  padel_club_save_event: (a) => {
    const g = a.p_id ? EV(a.p_id).group_id : a.g; needTrainer(g);
    if (!a.p_title?.trim()) throw new Error('Skriv en titel');
    const v = { team_id: a.p_team, title: a.p_title.trim(), description: a.p_desc || null, starts_at: a.p_starts, ends_at: a.p_ends, place: a.p_place || null, deadline: a.p_deadline, price: a.p_price || null, max_kids: a.p_max || null, cancelled: !!a.p_cancelled };
    let id = a.p_id;
    if (id) Object.assign(EV(id), v); else { id = uuid(); db.padel_club_events.push({ id, group_id: g, created_by: uid(), created_at: now(), ...v }); notify(clubPeople(g, a.p_team), 'klub_arrangement', '📅 ' + v.title, '', '/#/traening'); }
    const keep = (a.p_tasks || []).map((t) => t.id).filter(Boolean);
    db.padel_club_tasks.filter((t) => t.event_id === id && !keep.includes(t.id)).forEach((t) => (t.active = false));
    (a.p_tasks || []).forEach((t, i) => { if (t.id) Object.assign(db.padel_club_tasks.find((x) => x.id === t.id), { title: t.title, slots: t.slots, active: true }); else db.padel_club_tasks.push({ id: uuid(), event_id: id, title: t.title, slots: t.slots || 1, sort: i + 1, active: true }); });
    return id;
  },
  // Popup om arrangementer uden svar: kun slået til i den test, der tester den (ellers forstyrrer den de andre tests)
  padel_my_open_events_v2: () => !db.__evAsk ? [] : db.padel_club_events.filter((e) => !e.cancelled && new Date(e.starts_at) > new Date() && (!e.deadline || new Date(e.deadline) > new Date()))
    .map((e) => ({ id: e.id, group_id: e.group_id, group: db.padel_groups.find((g) => g.id === e.group_id)?.name, title: e.title, starts_at: e.starts_at, ends_at: e.ends_at, place: e.place, deadline: e.deadline, price: e.price,
      kids: db.padel_club_kids.filter((k) => k.group_id === e.group_id && k.status === 'aktiv' && (!e.team_id || k.team_id === e.team_id) && kidMine(k.id) && !db.padel_club_event_signups.some((x) => x.event_id === e.id && x.kid_id === k.id)).map((k) => ({ id: k.id, name: k.name, self: k.player_id === uid() })) }))
    .filter((e) => e.kids.length),
  padel_club_event_signup: ({ p_event, p_kid, p_status }) => {
    const e = EV(p_event);
    if (!kidMine(p_kid) && !canRun(e.group_id)) throw new Error('Du kan kun tilmelde dine egne børn');
    const n = db.padel_club_event_signups.filter((x) => x.event_id === p_event && x.status === 'tilmeldt' && x.kid_id !== p_kid).length;
    if (p_status === 'tilmeldt' && e.max_kids && n >= e.max_kids) throw new Error('Arrangementet er fuldt');
    const cur = db.padel_club_event_signups.find((x) => x.event_id === p_event && x.kid_id === p_kid);
    upsert('padel_club_event_signups', ['event_id', 'kid_id'], { event_id: p_event, kid_id: p_kid, status: p_status, paid: cur?.paid || 'ubetalt' });
  },
  padel_club_event_paid: ({ p_event, p_kid, p_status }) => {
    const x = db.padel_club_event_signups.find((y) => y.event_id === p_event && y.kid_id === p_kid && y.status === 'tilmeldt');
    if (!x) throw new Error('Barnet er ikke tilmeldt');
    const boss = canRun(EV(p_event).group_id) || treasurer(EV(p_event).group_id);
    if (!boss && p_status === 'betalt') throw new Error('Det har du ikke adgang til');
    if (!boss && x.paid === 'betalt') return;
    x.paid = p_status;
  },
  padel_club_task_help: ({ p_task, p_on }) => {
    const t = db.padel_club_tasks.find((x) => x.id === p_task);
    if (p_on && db.padel_club_task_helpers.filter((h) => h.task_id === p_task && h.active && h.user_id !== uid()).length >= t.slots) throw new Error('Der er allerede nok hjælpere');
    upsert('padel_club_task_helpers', ['task_id', 'user_id'], { task_id: p_task, user_id: uid(), active: !!p_on });
  },
  padel_club_event_counts: ({ g }) => db.padel_club_events.filter((e) => e.group_id === g).map((e) => ({ event_id: e.id, n: db.padel_club_event_signups.filter((x) => x.event_id === e.id && x.status === 'tilmeldt').length })),
});


// Find en klub
Object.assign(RPC, {
  padel_club_set_discoverable: ({ g, p_on }) => { if (!isAdm(g)) throw new Error('Kun klubbens admin'); db.padel_groups.find((x) => x.id === g).club_discoverable = !!p_on; },
  padel_club_join_info: ({ g }) => { const x = db.padel_groups.find((y) => y.id === g && y.kind === 'klub'); return x ? { name: x.name, collect_address: !!x.club_collect_address, audience: x.club_audience || 'boern', welcome: x.club_welcome || null, self: db.padel_club_kids.some((k) => k.group_id === g && k.player_id === uid() && ['ansoegt', 'aktiv'].includes(k.status)) } : null; },
  padel_club_set_fee_account: ({ g, p_account }) => { if (!(isAdm(g) || treasurer(g))) throw new Error('Kun admin og kasserer'); db.padel_groups.find((x) => x.id === g).club_fee_account = p_account?.trim() || null; },
  padel_club_remind_session: ({ p_session, p_day, p_all }) => {
    const s = db.padel_club_sessions.find((x) => x.id === p_session); const t = db.padel_club_teams.find((x) => x.id === s.team_id); needTrainer(t.group_id);
    let n = 0;
    for (const k of db.padel_club_kids.filter((x) => x.team_id === s.team_id && x.status === 'aktiv')) {
      const a = db.padel_club_absence.find((x) => x.session_id === p_session && x.day === p_day && x.kid_id === k.id)?.status;
      if (a === 'afbud' || (!p_all && a)) continue;
      const us = [...db.padel_club_guardians.filter((g) => g.kid_id === k.id && g.active).map((g) => g.user_id), k.player_id].filter(Boolean);
      if (!us.length) continue;
      notify(us, 'klub_paamind', a ? '🎾 Husk træning' : `🎾 Kommer ${k.name.split(' ')[0]} til træning?`, t.name, '/#/traening'); n++;
    }
    return n;
  },
  padel_club_set_welcome: ({ g, p_text }) => { needTrainer(g); db.padel_groups.find((x) => x.id === g).club_welcome = p_text?.trim() || null; },
  padel_club_set_team_description: ({ p_team, p_desc }) => { const t = db.padel_club_teams.find((x) => x.id === p_team); needTrainer(t.group_id); t.description = p_desc?.trim() || null; },
  padel_club_join_teams: ({ g }) => db.padel_club_teams.filter((t) => t.group_id === g && !t.archived).map((t) => ({ id: t.id, name: t.name, description: t.description || null,
    sessions: db.padel_club_sessions.filter((x) => x.team_id === t.id && x.active).map((x) => ({ weekday: x.weekday, start: x.start_time.slice(0, 5), end: x.end_time.slice(0, 5), place: x.place })) })),
  padel_club_apply_v4: ({ g, p_kids }) => {
    const n = RPC.padel_club_apply_v3({ g, p_kids });
    const ks = p_kids.filter((y) => y.name?.trim());
    db.padel_club_kids.filter((k) => k.group_id === g && k.created_by === uid()).slice(-n).forEach((k, i) => { if (ks[i]?.wish_team) k.wish_team = ks[i].wish_team; });
    return n;
  },
  padel_club_wish_team: ({ p_kid, p_team }) => {
    const k = KID(p_kid);
    if (!kidMine(p_kid) && !canRun(k.group_id)) throw new Error('Det har du ikke adgang til');
    k.wish_team = p_team && p_team !== k.team_id ? p_team : null;
    if (k.wish_team && kidMine(p_kid) && k.status === 'aktiv') notify(trainerIds(k.group_id), 'klub_oenske', 'Ønske om hold: ' + k.name, 'Se under Admin.', '/#/admin');
  },
  padel_group_audience: ({ g }) => { const x = db.padel_groups.find((y) => y.id === g && y.kind === 'klub'); return x ? x.club_audience || 'boern' : null; },
  padel_club_set_audience: ({ g, p_audience }) => { if (!isAdm(g)) throw new Error('Kun klubbens admin'); db.padel_groups.find((x) => x.id === g).club_audience = p_audience; },
  padel_club_apply_self: ({ g, p }) => {
    const gr = db.padel_groups.find((x) => x.id === g), me0 = me();
    if (!me0) throw new Error('Opret din profil først');
    if ((gr.club_audience || 'boern') === 'boern') throw new Error('Klubben er kun for børn');
    if (db.padel_club_kids.some((k) => k.group_id === g && k.player_id === uid() && ['ansoegt', 'aktiv'].includes(k.status))) throw new Error('Du er allerede meldt ind');
    if (gr.club_collect_address && !p.address?.trim()) throw new Error('Skriv din adresse');
    const k = { id: uuid(), group_id: g, name: me0.name, status: 'ansoegt', team_id: null, created_by: uid(), player_id: uid(), adult: true, created_at: now(), birth_date: p.birth_date || null, birth_year: p.birth_date ? +p.birth_date.slice(0, 4) : null,
      gender: { mand: 'dreng', kvinde: 'pige' }[p.gender] || null, photo_ok: p.photo_ok ?? null, address: p.address || null, note: p.note || null, trial_requested: !!p.trial, waitlist: false, trial: false, login_code: uuid().slice(0, 12), guardian_code: uuid().slice(0, 12) };
    db.padel_club_kids.push(k);
    db.padel_club_guardians.push({ kid_id: k.id, user_id: uid(), active: true });
    if (p.info?.trim()) db.padel_club_kid_info.push({ kid_id: k.id, info: p.info.trim() });
    notify(trainerIds(g), 'klub_ind', `Ny indmeldelse: ${me0.name} (voksen)`, 'Godkend under Admin.', '/#/admin');
    db.padel_notifications.filter((x) => x.kind === 'klub_ind' && !x.ref).forEach((x) => (x.ref = `kids:${g}:${uid()}`));
    return k.id;
  },
  padel_dismiss_club: ({ g }) => { const p = me(); p.dismissed_clubs = [...new Set([...(p.dismissed_clubs || []), g])]; },
  padel_discover_clubs: () => db.padel_groups.filter((x) => x.kind === 'klub' && x.club_discoverable && !x.archived && !GM(x.id, uid())
    && !db.padel_club_kids.some((k) => k.group_id === x.id && kidMine(k.id)) && !(me()?.dismissed_clubs || []).includes(x.id)).map((x) => ({ id: x.id, name: x.name })),
});


// Bestyrelse og rettigheder
Object.assign(RPC, {
  padel_club_my_rights: () => db.padel_club_staff.filter((x) => x.user_id === uid()),
  padel_club_set_rights: ({ g, p_user, p_title, p_treasurer, p_post, p_events, p_approve, p_cert_date }) => {
    if (!isAdm(g)) throw new Error('Kun klubbens admin (formanden)');
    if (['Kasserer', 'Revisor'].includes(p_title)) { p_treasurer = true; p_post = p_events = p_approve = false; }
    upsert('padel_club_staff', ['group_id', 'user_id'], { group_id: g, user_id: p_user, treasurer: !!p_treasurer, can_post: !!p_post, can_events: !!p_events, can_approve: !!p_approve, board_title: p_title || null });
    upsert('padel_club_certs', ['group_id', 'user_id'], { group_id: g, user_id: p_user, cert_date: p_cert_date });
    if (p_title === 'Formand') GM(g, p_user).role = 'admin';
  },
  // Invitér bestyrelsen med mail
  padel_club_invite_board_v2: ({ g, p_name, p_email, p_title }) => {
    if (!isAdm(g)) throw new Error('Kun klubbens admin');
    const em = (p_email || '').trim().toLowerCase();
    const p = db.padel_profiles.find((x) => (x.email || '').toLowerCase() === em);
    if (p) {
      const m = GM(g, p.id); if (m) m.status = 'aktiv'; else db.padel_group_members.push({ group_id: g, player_id: p.id, role: 'bruger', status: 'aktiv', elo: 1000 });
      if (p_title) { const cur = db.padel_club_staff.find((x) => x.group_id === g && x.user_id === p.id) || {}; upsert('padel_club_staff', ['group_id', 'user_id'], { treasurer: false, can_post: false, can_events: false, can_approve: false, ...cur, group_id: g, user_id: p.id, board_title: p_title }); }
      return 'tilfoejet';
    }
    db.padel_club_invites_v2 ||= [];
    db.padel_club_invites_v2.forEach((i) => { if (i.group_id === g && i.email === em && !i.used_at) i.cancelled = true; });
    db.padel_club_invites_v2.push({ id: uuid(), group_id: g, email: em, name: p_name || null, title: p_title || null, created_at: now(), used_at: null, cancelled: false });
    return 'inviteret';
  },
  padel_club_open_invites_v2: ({ g }) => (db.padel_club_invites_v2 || []).filter((i) => i.group_id === g && !i.used_at && !i.cancelled),
  padel_club_cancel_invite_v2: ({ p_id }) => { const i = (db.padel_club_invites_v2 || []).find((x) => x.id === p_id); if (i) i.cancelled = true; },
  padel_claim_invites_v2: () => {
    const em = (me()?.email || '').toLowerCase(); let n = 0;
    for (const i of (db.padel_club_invites_v2 || []).filter((x) => x.email === em && !x.used_at && !x.cancelled)) {
      const m = GM(i.group_id, uid()); if (m) m.status = 'aktiv'; else db.padel_group_members.push({ group_id: i.group_id, player_id: uid(), role: 'bruger', status: 'aktiv', elo: 1000 });
      if (i.title) upsert('padel_club_staff', ['group_id', 'user_id'], { group_id: i.group_id, user_id: uid(), treasurer: false, can_post: false, can_events: false, can_approve: false, board_title: i.title });
      i.used_at = now(); n++;
    }
    return n;
  },
  // Centre med egen officiel rangliste
  padel_set_plus_v2: ({ g, p_on, p_until }) => { if (!me()?.is_superadmin) throw new Error('Kun superadmin'); Object.assign(db.padel_groups.find((x) => x.id === g), { plus: !!p_on, plus_until: p_on ? p_until || null : null }); },
  padel_set_center_mode_v2: ({ g, p_on }) => { if (!me()?.is_superadmin) throw new Error('Kun superadmin'); const gr = db.padel_groups.find((x) => x.id === g); if (p_on) gr.ranking_mode = 'gruppe'; else if (gr.is_center) gr.ranking_mode = 'alle'; gr.is_center = !!p_on; },
  padel_center_dash_v2: ({ g }) => {
    if (!isAdm(g)) throw new Error('Kun gruppens admin');
    const gr = db.padel_groups.find((x) => x.id === g);
    const evs = db.padel_events.filter((e) => e.group_id === g && !e.cancelled_at);
    const ms = db.padel_matches.filter((m) => m.status === 'bekraeftet' && evs.some((e) => e.id === m.event_id));
    const pl = ms.flatMap((m) => [[m.a_left, m.score_a > m.score_b], [m.a_right, m.score_a > m.score_b], [m.b_left, m.score_b > m.score_a], [m.b_right, m.score_b > m.score_a]].map(([pid, won]) => ({ pid, won, at: evs.find((e) => e.id === m.event_id).starts_at })));
    const mem = db.padel_group_members.filter((m) => m.group_id === g && m.status === 'aktiv');
    const live = evs.find((e) => e.status === 'igang'), nxt = evs.filter((e) => e.status === 'planlagt' && e.starts_at > now()).sort((a, b) => a.starts_at.localeCompare(b.starts_at))[0];
    return { kpi: { active30: new Set(pl.map((x) => x.pid)).size, members: mem.length, matches_month: ms.length, days_month: evs.length, avg_signed: 6 },
      live: live ? { id: live.id, round: live.current_round, playing: 1, done: ms.filter((m) => m.event_id === live.id).length, pending: 0 } : null,
      next: nxt ? { id: nxt.id, starts_at: nxt.starts_at, spots: nxt.court_ids.length * 4, signed: db.padel_signups.filter((x) => x.event_id === nxt.id).length } : null,
      weeks: Array.from({ length: 12 }, (_, i) => ({ w: new Date(Date.now() - (11 - i) * 7 * 864e5).toISOString(), matches: i === 11 ? ms.length : i % 3, players: i === 11 ? new Set(pl.map((x) => x.pid)).size : i % 4 })),
      players: mem.map((m) => { const p = db.padel_profiles.find((x) => x.id === m.player_id); const mine = pl.filter((x) => x.pid === m.player_id);
        return { id: p.id, name: p.name, elo: gr.is_center ? m.elo ?? 1000 : p.elo, matches: mine.length, wins: mine.filter((x) => x.won).length, last: mine.map((x) => x.at).sort().pop() || null, delta30: 0, attended: 2 }; }).sort((a, b) => b.elo - a.elo) };
  },
  padel_set_sponsors_v2: ({ g, p_sponsors }) => { if (!isAdm(g)) throw new Error('Kun gruppens admin'); db.padel_groups.find((x) => x.id === g).sponsors = (p_sponsors || []).filter((x) => x.name).slice(0, 12); },
  padel_set_center_look_v2: ({ g, p_color, p_message }) => { if (!isAdm(g)) throw new Error('Kun centrets admin'); Object.assign(db.padel_groups.find((x) => x.id === g), { brand_color: p_color || null, tv_message: p_message || null }); },
  padel_tv_look_v2: ({ p_token }) => { const t = (db.padel_tv_links || []).find((x) => x.token === p_token); const gr = t && db.padel_groups.find((x) => x.id === t.group_id); return gr ? { color: gr.brand_color || null, message: gr.tv_message || null, center: !!gr.is_center, sponsors: gr.sponsors || [] } : null; },
  padel_import_signups_v2: ({ e, p_lines }) => {
    const ev = db.padel_events.find((x) => x.id === e);
    const added = [], already = [], missing = [];
    for (const ln of p_lines) {
      const t = ln.trim().toLowerCase();
      const digits = t.replace(/\D/g, '');
      const p = db.padel_profiles.find((x) => (x.email && t.includes(x.email.toLowerCase())) || (digits.length >= 8 && (db.padel_contacts.find((c) => c.player_id === x.id)?.phone || '').replace(/\D/g, '').endsWith(digits.slice(-8))) || x.name.toLowerCase() === t);
      if (!p) { missing.push(ln.trim()); continue; }
      const m = GM(ev.group_id, p.id); if (m) m.status = 'aktiv'; else db.padel_group_members.push({ group_id: ev.group_id, player_id: p.id, role: 'bruger', status: 'aktiv', elo: 1000 });
      if (db.padel_signups.some((s) => s.event_id === e && s.player_id === p.id)) already.push(p.name); else { db.padel_signups.push({ id: uuid(), event_id: e, player_id: p.id, created_at: now() }); added.push(p.name); }
    }
    return { added, already, missing };
  },
  // Nyt og på vej (padel_roadmap_v2)
  padel_roadmap_list_v2: () => {
    rmSeed();
    db.padel_roadmap_v2 ||= [{ id: 'rm-1', title: 'App til iPhone', body: 'Venter på Apple', status: 'igang', audience: 'alle', hidden: false, sort: 10 }, { id: 'rm-2', title: 'Mails havner ikke i spam', body: null, status: 'plan', audience: 'alle', hidden: false, sort: 20 }, { id: 'rm-3', title: 'Hemmeligt punkt', body: null, status: 'plan', audience: 'alle', hidden: true, sort: 30 }];
    db.padel_roadmap_votes_v2 ||= [];
    const su = me()?.is_superadmin;
    return db.padel_roadmap_v2.filter((r) => su || (!r.hidden && r.audience === 'alle')).sort((a, b) => a.sort - b.sort)
      .map((r) => ({ ...r, votes: db.padel_roadmap_votes_v2.filter((v) => v.item_id === r.id && v.active).length, my_vote: db.padel_roadmap_votes_v2.some((v) => v.item_id === r.id && v.user_id === uid() && v.active) }));
  },
  padel_roadmap_vote_v2: ({ p_item, p_on }) => {
    db.padel_roadmap_votes_v2 ||= [];
    upsert('padel_roadmap_votes_v2', ['item_id', 'user_id'], { item_id: p_item, user_id: uid(), active: !!p_on });
    return db.padel_roadmap_votes_v2.filter((v) => v.item_id === p_item && v.active).length;
  },
  padel_roadmap_save_v2: ({ p_id, p_title, p_body, p_status, p_audience, p_hidden, p_sort }) => {
    if (!me()?.is_superadmin) throw new Error('Kun superadmin');
    rmSeed();
    const id = p_id || uuid();
    upsert('padel_roadmap_v2', ['id'], { id, title: p_title, body: p_body, status: p_status, audience: p_audience, hidden: !!p_hidden, sort: p_sort ?? 100 });
    return id;
  },
  // Nyhedsbreve på mail (padel_newsletters_v2)
  padel_newsletter_list_v2: ({ g }) => { if (!nlRight(g)) throw new Error('Det har du ikke adgang til'); return (db.padel_newsletters_v2 || []).filter((n) => n.group_id === g).sort((a, b) => (b.sent_at || b.updated_at).localeCompare(a.sent_at || a.updated_at)); },
  padel_newsletter_count_v2: ({ g }) => { if (!nlRight(g)) throw new Error('Det har du ikke adgang til'); return nlRecipients(g).length; },
  padel_newsletter_save_v2: ({ p_id, g, p_title, p_intro, p_sections }) => {
    if (!nlRight(g)) throw new Error('Det har du ikke adgang til');
    if (!p_title?.trim()) throw new Error('Nyhedsbrevet mangler en overskrift');
    db.padel_newsletters_v2 ||= [];
    const old = p_id && db.padel_newsletters_v2.find((n) => n.id === p_id);
    if (old?.status === 'sendt') throw new Error('Nyhedsbrevet er allerede sendt');
    const id = p_id || uuid();
    upsert('padel_newsletters_v2', ['id'], { id, group_id: g, title: p_title, intro: p_intro, sections: p_sections || [], status: 'kladde', created_by: old?.created_by || uid(), updated_at: now(), sent_at: null, sent_by: null, recipients: 0 });
    return id;
  },
  padel_newsletter_send_v2: ({ p_id, p_test }) => {
    const n = (db.padel_newsletters_v2 || []).find((x) => x.id === p_id);
    if (!n || !nlRight(n.group_id)) throw new Error('Det har du ikke adgang til');
    if (n.status === 'sendt') throw new Error('Nyhedsbrevet er allerede sendt');
    (window.__nlSent ||= []).push({ id: p_id, test: !!p_test });
    if (p_test) return 1;
    const c = nlRecipients(n.group_id).length;
    Object.assign(n, { status: 'sendt', sent_at: now(), sent_by: uid(), recipients: c });
    return c;
  },
  padel_newsletter_my_optouts_v2: () => (db.padel_newsletter_optout_v2 || []).filter((x) => x.user_id === uid() && x.off).map((x) => x.group_id),
  padel_newsletter_set_optout_v2: ({ g, p_off }) => { db.padel_newsletter_optout_v2 ||= []; upsert('padel_newsletter_optout_v2', ['group_id', 'user_id'], { group_id: g, user_id: uid(), off: !!p_off }); },
  // Rettigheder med flueben (padel_rights_v2)
  padel_my_rights_v2: () => (db.padel_rights_v2 || []).filter((x) => x.user_id === uid() && x.rights.length && GM(x.group_id, uid())?.status === 'aktiv').map((x) => ({ group_id: x.group_id, rights: x.rights })),
  padel_user_rights_v2: ({ p_user }) => (db.padel_rights_v2 || []).filter((x) => x.user_id === p_user && x.rights.length && isAdm(x.group_id) && GM(x.group_id, p_user)?.status === 'aktiv').map((x) => ({ group_id: x.group_id, rights: x.rights })),
  padel_group_rights_v2: ({ g }) => { if (!isAdm(g)) throw new Error('Kun gruppens admin'); return (db.padel_rights_v2 || []).filter((x) => x.group_id === g).map((x) => ({ user_id: x.user_id, rights: x.rights })); },
  padel_set_rights_v2: ({ g, p_user, p_rights }) => {
    if (!isAdm(g)) throw new Error('Kun gruppens admin kan give rettigheder');
    const club = db.padel_groups.find((x) => x.id === g)?.kind === 'klub';
    const cat = club ? ['traening', 'medlemmer', 'kontingent', 'opslag', 'arrangementer', 'nyhedsbrev'] : ['koere', 'spilledage', 'medlemmer', 'boeder', 'nyhedsbrev'];
    const r = [...new Set((p_rights || []).filter((x) => cat.includes(x)))].sort();
    db.padel_rights_v2 ||= [];
    upsert('padel_rights_v2', ['group_id', 'user_id'], { group_id: g, user_id: p_user, rights: r });
    if (club) {
      const cur = db.padel_club_staff.find((x) => x.group_id === g && x.user_id === p_user) || {};
      upsert('padel_club_staff', ['group_id', 'user_id'], { ...cur, group_id: g, user_id: p_user, treasurer: r.includes('kontingent'), can_post: r.includes('opslag'), can_events: r.includes('arrangementer'), can_approve: r.includes('medlemmer'), board_title: cur.board_title || null });
    }
  },
  padel_club_set_titles_v2: ({ g, p_user, p_titles, p_cert_date }) => {
    if (!isAdm(g)) throw new Error('Kun klubbens admin (formanden)');
    const ORDER = ['Formand', 'Næstformand', 'Kasserer', 'Sekretær', 'Bestyrelsesmedlem', 'Suppleant', 'Revisor', 'Udvikler af appen'];
    const arr = [...new Set(p_titles || [])].sort((a, b) => ORDER.indexOf(a) - ORDER.indexOf(b));
    const cur = db.padel_club_staff.find((x) => x.group_id === g && x.user_id === p_user) || { treasurer: false, can_post: false, can_events: false, can_approve: false };
    const money = arr.some((t) => ['Kasserer', 'Revisor'].includes(t));
    upsert('padel_club_staff', ['group_id', 'user_id'], { ...cur, group_id: g, user_id: p_user, board_titles: arr, board_title: arr.join(' · ') || null, board_sort: arr.length ? Math.min(...arr.map((t) => ORDER.indexOf(t) + 1)) : 99, treasurer: cur.treasurer || money });
    if (money) { db.padel_rights_v2 ||= []; const r = db.padel_rights_v2.find((x) => x.group_id === g && x.user_id === p_user); if (r) { if (!r.rights.includes('kontingent')) r.rights.push('kontingent'); } else db.padel_rights_v2.push({ group_id: g, user_id: p_user, rights: ['kontingent'] }); }
    upsert('padel_club_certs', ['group_id', 'user_id'], { group_id: g, user_id: p_user, cert_date: p_cert_date });
    if (arr.includes('Formand')) GM(g, p_user).role = 'admin';
  },
  padel_club_board_contacts: ({ g }) => db.padel_club_staff.filter((x) => x.group_id === g && x.board_title).map((x) => ({ user_id: x.user_id, name: db.padel_profiles.find((p) => p.id === x.user_id)?.name, title: x.board_title, phone: db.padel_contacts.find((c) => c.player_id === x.user_id)?.phone || null })),
});

// Beskeder (samtaler med trænere, bestyrelse, kasserer, admin). Børn altid med forældre.
const TH = (id) => db.padel_threads.find((t) => t.id === id);
const role = (g, u) => (GM(g, u)?.status === 'aktiv' ? GM(g, u).role : null);
const thStaffIds = (t) => db.padel_group_members.filter((m) => m.group_id === t.group_id && m.status === 'aktiv').map((m) => m.player_id).filter((u) => {
  const r = role(t.group_id, u), st = db.padel_club_staff.find((x) => x.group_id === t.group_id && x.user_id === u);
  if (r === 'admin') return true;
  if (t.to_role === 'traenere' && r === 'superbruger') { const team = KID(t.kid_id)?.team_id; const mine = db.padel_club_team_trainers.filter((x) => x.user_id === u && x.active); return !team || !mine.length || mine.some((x) => x.team_id === team); }
  if (t.to_role === 'bestyrelse') return !!st?.board_title;
  if (t.to_role === 'kasserer') return !!st?.treasurer && st.board_title !== 'Revisor';
  return false;
});
const thPeople = (t) => [...new Set([t.created_by, ...db.padel_club_guardians.filter((x) => x.kid_id === t.kid_id && x.active).map((x) => x.user_id), KID(t.kid_id)?.player_id, ...thStaffIds(t)].filter(Boolean))];
const thMember = (t) => t && (t.created_by === uid() || (t.kid_id && kidMine(t.kid_id)) || thStaffIds(t).includes(uid()));
const kidTrainer = (k) => isAdm(k.group_id) || (role(k.group_id, uid()) === 'superbruger' && (() => { const mine = db.padel_club_team_trainers.filter((x) => x.user_id === uid() && x.active); return !k.team_id || !mine.length || mine.some((x) => x.team_id === k.team_id); })());
const nameOf = (u) => db.padel_profiles.find((p) => p.id === u)?.name;
Object.assign(RPC, {
  padel_thread_options: ({ g }) => {
    const club = db.padel_groups.find((x) => x.id === g)?.kind === 'klub';
    const kids = db.padel_club_kids.filter((k) => k.group_id === g && ['aktiv', 'ansoegt'].includes(k.status));
    const staffOk = role(g, uid()) && (isAdm(g) || treasurer(g) || canRun(g));
    return { club, has_board: db.padel_club_staff.some((x) => x.group_id === g && x.board_title), has_treasurer: db.padel_club_staff.some((x) => x.group_id === g && x.treasurer),
      my_kids: kids.filter((k) => kidMine(k.id)).map((k) => ({ id: k.id, name: k.name })), own_kid: kids.find((k) => k.player_id === uid())?.id || null,
      staff_kids: staffOk ? kids.filter((k) => k.status === 'aktiv' && !kidMine(k.id) && (isAdm(g) || treasurer(g) || kidTrainer(k)) && db.padel_club_guardians.some((x) => x.kid_id === k.id && x.active))
        .map((k) => ({ id: k.id, name: k.name, role: role(g, uid()) === 'admin' ? 'admin' : kidTrainer(k) ? 'traenere' : 'kasserer' })) : [] };
  },
  padel_thread_start: ({ g, p_role, p_kid, p_subject, p_body }) => {
    if (!p_body?.trim()) throw new Error('Skriv en besked');
    const club = db.padel_groups.find((x) => x.id === g)?.kind === 'klub';
    if (!club && p_role !== 'admin') throw new Error('I en gruppe skriver man til admin');
    const own = db.padel_club_kids.find((k) => k.group_id === g && k.player_id === uid() && ['aktiv', 'ansoegt'].includes(k.status));
    if (own) p_kid = own.id;
    let staff = false;
    if (p_kid) {
      const k = KID(p_kid);
      if (!db.padel_club_guardians.some((x) => x.kid_id === p_kid && x.active)) throw new Error('Barnet har ingen forældre i appen');
      if (!kidMine(p_kid)) { if (!(isAdm(g) || treasurer(g) || kidTrainer(k))) throw new Error('Du kan kun skrive om dine egne børn'); staff = true; }
    }
    const t = { id: uuid(), group_id: g, to_role: p_role, kid_id: p_kid || null, subject: (p_subject?.trim() || p_body.trim().slice(0, 60)).slice(0, 100), created_by: uid(), from_staff: staff, status: 'aaben', created_at: now(), last_at: now() };
    if (staff && !thStaffIds(t).includes(uid())) throw new Error('Vælg din egen rolle som afsender');
    db.padel_threads.push(t);
    db.padel_thread_msgs.push({ id: uuid(), thread_id: t.id, author: uid(), body: p_body.trim(), created_at: now() });
    upsert('padel_thread_reads', ['thread_id', 'user_id'], { thread_id: t.id, user_id: uid(), read_at: now() });
    notify(thPeople(t).filter((u) => u !== uid()), 'besked', '💬 ' + me().name + ': ' + t.subject, p_body.slice(0, 140), '/#/samtale/' + t.id);
    return t.id;
  },
  padel_thread_reply: ({ t, p_body }) => {
    const x = TH(t); if (!thMember(x)) throw new Error('Det har du ikke adgang til');
    if (!p_body?.trim()) throw new Error('Skriv en besked');
    db.padel_thread_msgs.push({ id: uuid(), thread_id: t, author: uid(), body: p_body.trim(), created_at: now() });
    Object.assign(x, { last_at: now(), status: 'aaben' });
    upsert('padel_thread_reads', ['thread_id', 'user_id'], { thread_id: t, user_id: uid(), read_at: now() });
    notify(thPeople(x).filter((u) => u !== uid()), 'besked', '💬 ' + me().name + ': ' + x.subject, p_body.slice(0, 140), '/#/samtale/' + t);
  },
  // Beskeder på en spilledag
  padel_event_note_add_v2: ({ p_event, p_body }) => {
    const ev = db.padel_events.find((x) => x.id === p_event);
    if (!canRun(ev.group_id)) throw new Error('Kun admin og superbruger kan skrive beskeder på dagen');
    if (!(p_body || '').trim()) throw new Error('Skriv en besked');
    const n = { id: uuid(), event_id: p_event, author_id: uid(), body: p_body.trim(), hidden: false, created_at: now() };
    (db.padel_event_notes ||= []).push(n); (db.padel_event_note_reads ||= []).push({ note_id: n.id, player_id: uid(), liked: false, read_at: now() });
    notify(db.padel_signups.filter((x) => x.event_id === p_event && x.player_id !== uid()).map((x) => x.player_id), 'dag_besked', '📣 Ny besked', n.body, '/#/fredag/' + p_event);
    return n.id;
  },
  padel_event_notes_get_v2: ({ p_event }) => {
    const ev = db.padel_events.find((x) => x.id === p_event);
    const access = canRun(ev.group_id) || db.padel_signups.some((x) => x.event_id === p_event && x.player_id === uid());
    if (!access) return [];
    const R = db.padel_event_note_reads || [];
    return (db.padel_event_notes || []).filter((n) => n.event_id === p_event && !n.hidden).sort((a, b) => b.created_at.localeCompare(a.created_at)).map((n) => {
      const rs = R.filter((r) => r.note_id === n.id), others = rs.filter((r) => r.player_id !== n.author_id);
      return { id: n.id, body: n.body, created_at: n.created_at, author_id: n.author_id, author: nameOf(n.author_id),
        mine_read: rs.some((r) => r.player_id === uid()), mine_liked: rs.some((r) => r.player_id === uid() && r.liked),
        likes: rs.filter((r) => r.liked).length, reads: others.length,
        readers: canRun(ev.group_id) || n.author_id === uid() ? others.map((r) => ({ id: r.player_id, liked: r.liked })) : null };
    });
  },
  padel_event_notes_seen_v2: ({ p_event }) => {
    const R = (db.padel_event_note_reads ||= []);
    (db.padel_event_notes || []).filter((n) => n.event_id === p_event && !n.hidden && !R.some((r) => r.note_id === n.id && r.player_id === uid()))
      .forEach((n) => R.push({ note_id: n.id, player_id: uid(), liked: false, read_at: now() }));
  },
  padel_event_note_like_v2: ({ p_note, p_on }) => {
    const R = (db.padel_event_note_reads ||= []), r = R.find((x) => x.note_id === p_note && x.player_id === uid());
    if (r) r.liked = p_on; else R.push({ note_id: p_note, player_id: uid(), liked: p_on, read_at: now() });
  },
  padel_event_note_hide_v2: ({ p_note }) => { db.padel_event_notes.find((n) => n.id === p_note).hidden = true; },
  padel_my_unread_notes_v2: () => {
    const R = db.padel_event_note_reads || [];
    return (db.padel_event_notes || []).filter((n) => !n.hidden && !R.some((r) => r.note_id === n.id && r.player_id === uid())).map((n) => ({ n, e: db.padel_events.find((x) => x.id === n.event_id) }))
      .filter(({ e }) => e && !e.cancelled_at && e.status !== 'afsluttet' && db.padel_signups.some((x) => x.event_id === e.id && x.player_id === uid()))
      .map(({ n, e }) => ({ id: n.id, event_id: n.event_id, body: n.body, created_at: n.created_at, author: nameOf(n.author_id), starts_at: e.starts_at, title: e.title, group_id: e.group_id }));
  },
  padel_event_door_v2: ({ e }) => (db.padel_event_doors || []).find((x) => x.event_id === e)?.code || null,
  padel_event_door_set_v2: ({ e, p_code }) => { db.padel_event_doors ||= []; const x = db.padel_event_doors.find((d) => d.event_id === e); const code = (p_code || '').trim() || null; if (x) x.code = code; else db.padel_event_doors.push({ event_id: e, code }); },
  padel_event_price: ({ e }) => {
    const ev = db.padel_events.find((x) => x.id === e); if (!ev) return null;
    const ms = db.padel_matches.filter((m) => m.event_id === e);
    let courts = [...new Set(ms.map((m) => m.court_id).filter(Boolean))]; if (!courts.length) courts = ev.court_ids || [];
    let players = new Set(ms.flatMap((m) => [m.a_left, m.a_right, m.b_left, m.b_right]).filter(Boolean)).size;
    if (!players) players = db.padel_signups.filter((x) => x.event_id === e).length;
    const rent = db.padel_courts.filter((c) => courts.includes(c.id)).reduce((a, c) => a + (+c.price || 0), 0);
    const ball = ev.no_balls ? 0 : +(db.padel_groups.find((g) => g.id === ev.group_id)?.ball_fee || 0);
    if (!rent || !players) return null;
    const pp = Math.ceil(rent / players), payee = ev.booked_by || ev.created_by || 'u-admin';
    const phone = (db.padel_contacts.find((c) => c.player_id === payee)?.phone || '').replace(/\D/g, '').slice(-8);
    const paid = (db.padel_event_payments || []).filter((x) => x.event_id === e && x.active).map((x) => x.player_id);
    return { court: pp, ball, total: pp + ball, players, rent, no_balls: !!ev.no_balls, payee, payee_name: nameOf(payee).split(' ')[0], phone, paid };
  },
  padel_event_set_paid: ({ e, p_player, p_paid }) => {
    const ev = db.padel_events.find((x) => x.id === e);
    if (!(p_player === uid() || canRun(ev.group_id) || (ev.booked_by || ev.created_by) === uid())) throw new Error('Det har du ikke adgang til');
    db.padel_event_payments ||= [];
    const r = db.padel_event_payments.find((x) => x.event_id === e && x.player_id === p_player);
    if (r) r.active = !!p_paid; else db.padel_event_payments.push({ event_id: e, player_id: p_player, active: !!p_paid });
  },
  padel_event_set_booker: ({ e, p_user }) => { const ev = db.padel_events.find((x) => x.id === e); if (!canRun(ev.group_id)) throw new Error('Det har du ikke adgang til'); ev.booked_by = p_user; },
  padel_set_ball_fee: ({ g, p_fee }) => { if (!(me()?.is_superadmin || GM(g, uid())?.role === 'admin')) throw new Error('Kun gruppens admin'); db.padel_groups.find((x) => x.id === g).ball_fee = p_fee || null; },
  padel_set_court_price: ({ p_court, p_price }) => { if (!me()?.is_superadmin) throw new Error('Kun superadmin'); db.padel_courts.find((c) => c.id === p_court).price = p_price || null; },
  padel_watch_pair_v2: ({ p_code }) => {
    if (String(p_code).replace(/\D/g, '') !== '123456') throw new Error('Koden passer ikke. Tjek tallene på uret, eller få en ny kode.');
    (db.padel_watch_links_v2 ||= []).push({ id: 'w-' + Date.now(), user_id: me().id, device: 'Samsung Galaxy Watch', active: true, paired_at: now(), last_seen: null });
    return { ok: true };
  },
  padel_watch_unlink_v2: ({ p_id }) => { const w = (db.padel_watch_links_v2 || []).find((x) => x.id === p_id); if (w) w.active = false; },
  padel_event_need_v2: ({ e, p_need }) => {
    const ev = db.padel_events.find((x) => x.id === e);
    const signed = db.padel_signups.filter((x) => x.event_id === e).map((x) => x.player_id);
    const us = db.padel_group_members.filter((m) => m.group_id === ev.group_id && m.status === 'aktiv' && !signed.includes(m.player_id) && m.player_id !== me().id).map((m) => m.player_id);
    notify(us, 'mangler', `🎾 Vi mangler ${p_need === 1 ? 'én' : p_need} til padel`, 'Er du frisk? Tryk for at tilmelde dig.', '/#/fredag/' + e);
    return us.length;
  },
  padel_event_plan_notify: ({ e, p_redo }) => {
    const ev = db.padel_events.find((x) => x.id === e);
    const us = db.padel_signups.filter((x) => x.event_id === e).map((x) => x.player_id);
    notify(us, 'dagsplan', p_redo ? '🔄 Dagsplanen er lavet om' : '📋 Dagsplanen er klar', 'Se, hvor og med hvem du starter.', '/#/fredag/' + ev.id);
    return us.length;
  },
  padel_thread_reply_v2: ({ t, p_body, p_image }) => {
    if (!p_body?.trim() && !p_image) throw new Error('Skriv en besked');
    if (p_image && !p_image.startsWith(uid() + '/')) throw new Error('Billedet kunne ikke gemmes');
    RPC.padel_thread_reply({ t, p_body: p_body?.trim() || '📷 Billede' });
    Object.assign(db.padel_thread_msgs.at(-1), { body: p_body?.trim() || '', image: p_image || null });
  },
  padel_thread_start_v2: ({ p_body, p_image, p_subject, ...a }) => {
    if (!p_body?.trim() && !p_image) throw new Error('Skriv en besked');
    const t = RPC.padel_thread_start({ ...a, p_subject: p_subject?.trim() || (p_body?.trim() ? '' : 'Billede'), p_body: p_body?.trim() || '📷 Billede' });
    Object.assign(db.padel_thread_msgs.at(-1), { body: p_body?.trim() || '', image: p_image || null });
    return t;
  },
  padel_thread_status: ({ t, p_status }) => { const x = TH(t); if (!thMember(x)) throw new Error('Det har du ikke adgang til'); x.status = p_status; },
  padel_thread_list: () => db.padel_threads.filter(thMember).sort((a, b) => (a.last_at < b.last_at ? 1 : -1)).map((t) => {
    const ms = db.padel_thread_msgs.filter((m) => m.thread_id === t.id), last = ms[ms.length - 1];
    const rd = db.padel_thread_reads.find((r) => r.thread_id === t.id && r.user_id === uid())?.read_at || '';
    return { ...t, kid: KID(t.kid_id)?.name || null, creator: nameOf(t.created_by), staff: thStaffIds(t).includes(uid()),
      last: last && { body: (last.body || (last.image ? '📷 Billede' : '')).slice(0, 120), author: nameOf(last.author), mine: last.author === uid() }, unread: ms.filter((m) => m.author !== uid() && m.created_at > rd).length };
  }),
  padel_thread_get: ({ t }) => {
    const x = TH(t); if (!thMember(x)) throw new Error('Det har du ikke adgang til');
    upsert('padel_thread_reads', ['thread_id', 'user_id'], { thread_id: t, user_id: uid(), read_at: now() });
    db.padel_notifications.filter((n) => n.user_id === uid() && n.url === '/#/samtale/' + t && !n.read_at).forEach((n) => (n.read_at = now()));
    return { ...x, kid: KID(x.kid_id)?.name || null, creator: nameOf(x.created_by), staff: thStaffIds(x).includes(uid()), people: thPeople(x).map(nameOf).sort(),
      msgs: db.padel_thread_msgs.filter((m) => m.thread_id === t).map((m) => { const bl = (db.padel_blocks_v2 || []).some((b) => b.blocker === uid() && b.blocked === m.author);
        return { id: m.id, body: bl ? null : m.body, image: bl ? null : (m.image || null), blocked: bl, author: nameOf(m.author), author_id: m.author, mine: m.author === uid(), at: m.created_at }; }) };
  },
  padel_block_v2: ({ p_user, p_on = true }) => { db.padel_blocks_v2 ||= []; if (p_user === uid()) throw new Error('Du kan ikke blokere dig selv');
    db.padel_blocks_v2 = db.padel_blocks_v2.filter((b) => !(b.blocker === uid() && b.blocked === p_user)); if (p_on) db.padel_blocks_v2.push({ blocker: uid(), blocked: p_user }); },
  padel_my_blocks_v2: () => (db.padel_blocks_v2 || []).filter((b) => b.blocker === uid()).map((b) => ({ id: b.blocked, name: nameOf(b.blocked) })),
  padel_report_v2: ({ p_kind, p_item, p_reason, p_details }) => { db.padel_reports_v2 ||= [];
    const tgt = p_kind === 'msg' ? db.padel_thread_msgs.find((m) => m.id === p_item)?.author : p_kind === 'post' ? (db.padel_club_posts || []).find((x) => x.id === p_item)?.author : p_item;
    db.padel_reports_v2.push({ id: 'r' + Math.random().toString(36).slice(2, 8), reporter: uid(), kind: p_kind, item_id: p_item, target_user: tgt, reason: p_reason, details: p_details, status: 'ny', created_at: now() }); },
  padel_reports_list_v2: () => { if (!me()?.is_superadmin) throw new Error('Det har du ikke adgang til');
    return (db.padel_reports_v2 || []).map((r) => ({ id: r.id, kind: r.kind, item_id: r.item_id, reason: r.reason, details: r.details, excerpt: '', status: r.status, at: r.created_at, reporter: nameOf(r.reporter), target: nameOf(r.target_user), target_id: r.target_user })); },
  padel_report_status_v2: ({ p_id, p_status }) => { const r = (db.padel_reports_v2 || []).find((x) => x.id === p_id); if (r) r.status = p_status; },
});

export function createClient() {
  let cb = () => {};
  const session = () => JSON.parse(sessionStorage.getItem(SKEY) || 'null');
  return {
    auth: {
      onAuthStateChange(fn) { cb = fn; setTimeout(() => cb('INITIAL_SESSION', session()), 0); return { data: { subscription: { unsubscribe() {} } } }; },
      async signInWithPassword({ email }) {
        let p = db.padel_profiles.find((x) => x.email === email);
        // "ny…@test": ny bruger uden profil endnu
        if (!p && /^ny.*@test$/.test(email)) p = { id: 'u-' + email.split('@')[0] };
        if (!p) return { data: null, error: { message: 'Invalid login credentials' } };
        sessionStorage.setItem(SKEY, JSON.stringify({ user: { id: p.id, email, user_metadata: { ...(db.__meta?.[email] || {}) } } }));
        setTimeout(() => cb('SIGNED_IN', session()), 0);
        return { data: { session: session() }, error: null };
      },
      async signUp({ email, options }) { if (db.padel_profiles.some((p) => p.email === email)) return { data: null, error: { message: 'User already registered' } }; (db.__meta ||= {})[email] = { ...(options?.data || {}) }; save(); return { data: { session: null }, error: null }; },
      async signOut() { sessionStorage.removeItem(SKEY); setTimeout(() => cb('SIGNED_OUT', null), 0); return { error: null }; },
      async resetPasswordForEmail() { return { data: {}, error: null }; },
      async updateUser({ data } = {}) {
        const ss = session();
        if (data && ss?.user?.email) { const m = { ...(db.__meta?.[ss.user.email] || {}) }; for (const [k, v] of Object.entries(data)) { if (v == null) delete m[k]; else m[k] = v; } (db.__meta ||= {})[ss.user.email] = m; save(); }
        return { data: {}, error: null };
      },
    },
    // Edge-funktion: barnets login uden e-mail (samme regler som padel-kid-login)
    functions: {
      async invoke(name, { body } = {}) {
        // AI-hjælp til nyhedsbreve: retter "stafefejl" og laver en punktliste
        if (name === 'padel-newsletter-ai') {
          const gr = db.padel_groups.find((x) => x.id === body?.group);
          if (!me()?.is_superadmin && !(nlRight(body?.group) && gr?.plus)) return { data: null, error: { message: 'AI-hjælpen kræver den betalte udgave' } };
          const fix = (t) => String(t || '').replace(/stafefejl/g, 'stavefejl');
          return { data: { title: fix(body.title) + ' 🎾', intro: fix(body.intro), sections: (body.sections || []).map((x) => ({ ...x, heading: fix(x.heading), text: fix(x.text) + '\n\n- Husk bat\n- Husk vand' })), changes: ['Rettet 1 stavefejl', 'Lavet en punktliste'] }, error: null };
        }
        if (name !== 'padel-kid-login') return { data: null, error: { message: 'Ukendt funktion' } };
        const k = db.padel_club_kids.find((x) => x.login_code === String(body?.code || '').toLowerCase().replace(/[^a-z0-9]/g, '') && ['ansoegt', 'aktiv'].includes(x.status) && !x.adult);
        if (!k) return { data: null, error: { message: 'Linket virker ikke længere. Bed din forælder om et nyt.' } };
        const email = `barn-${k.id}@born.padel-friday-app.vercel.app`;
        let p = db.padel_profiles.find((x) => x.email === email);
        if (k.player_id && !p) return { data: null, error: { message: 'Du har allerede et login med e-mail. Log ind med din e-mail og adgangskode.' } };
        if (!p) { p = { id: 'u-barn-' + k.id.slice(0, 8), name: k.name, gender: k.gender === 'pige' ? 'kvinde' : 'mand', side: 'begge', elo: 1000, is_admin: false, role: 'bruger', email, news_seen: '9999' }; db.padel_profiles.push(p); }
        k.player_id = p.id;
        if (k.status === 'aktiv' && !db.padel_group_members.some((m) => m.group_id === k.group_id && m.player_id === p.id)) db.padel_group_members.push({ group_id: k.group_id, player_id: p.id, role: 'bruger', status: 'aktiv', elo: 1000 });
        save();
        return { data: { email, password: 'x', group: k.group_id, name: k.name, code: k.login_code }, error: null };
      },
    },
    from: (t) => new Query(t),
    // Billeder: gemmes kun i hukommelsen; stierne skal ligge i brugerens egen mappe
    storage: { from: () => ({
      async upload(path, blob) { if (!path.startsWith(uid() + '/')) return { data: null, error: { message: 'new row violates row-level security policy' } }; (window.__imgs ||= {})[path] = URL.createObjectURL(blob); return { data: { path }, error: null }; },
      getPublicUrl(path) { return { data: { publicUrl: window.__imgs?.[path] || 'data:image/png;base64,iVBORw0KGgo=' } }; },
      async createSignedUrls(paths) { return { data: paths.map((p) => ({ path: p, signedUrl: window.__imgs?.[p] || null })), error: null }; },
    }) },
    async rpc(name, args) {
      try { const data = await RPC[name](args); save(); return { data: data ?? null, error: null }; }
      catch (e) { return { data: null, error: { message: e.message } }; }
    },
    channel() { const c = { on: () => c, subscribe: () => c }; return c; },
    removeChannel() {},
  };
}
