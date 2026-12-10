// Besked fra admin til dem, der er tilmeldt en spilledag (fx "vi spiller et andet sted, tag egne bolde med").
// Vises som popup, når appen åbnes, indtil man har trykket OK, og står øverst på spilledagen.
import { sb, S, esc, q, fmtDate, group } from '../core.js';

const KEY = 'fp-evnote-seen';
const hash = (s) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) | 0, 0).toString(36);
const seen = () => { try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch { return []; } };
const markSeen = (k) => { try { localStorage.setItem(KEY, JSON.stringify([...seen(), k].slice(-40))); } catch {} };

export const noticeCard = (ev) => ev?.notice && !ev.cancelled_at ? `<div class="card warnbox evnote">📣 ${esc(ev.notice)}</div>` : '';

export async function askEventNotice() {
  if (S.viewAs || !S.me || document.querySelector('.modal')) return false;
  const gids = S.members.filter((m) => m.player_id === S.me.id && m.status === 'aktiv').map((m) => m.group_id).filter((g) => group(g) && !group(g).archived);
  if (!gids.length) return false;
  let evs = [];
  try {
    evs = await q(sb.from('padel_events').select('*, padel_signups(player_id)').in('group_id', gids).eq('status', 'planlagt')
      .gte('starts_at', new Date(Date.now() - 3 * 36e5).toISOString()).order('starts_at', { ascending: true }));
  } catch { return false; }
  const e = evs.find((x) => x.notice && !x.cancelled_at && x.padel_signups.some((s) => s.player_id === S.me.id) && !seen().includes(x.id + hash(x.notice)));
  if (!e || document.querySelector('.modal')) return false;
  const when = `${fmtDate(e.starts_at, { weekday: 'long', day: 'numeric', month: 'long' })} kl. ${fmtDate(e.starts_at, { hour: '2-digit', minute: '2-digit' })}`;
  const wrap = document.createElement('div');
  wrap.id = 'evNoteModal';
  wrap.className = 'modal';
  wrap.innerHTML = `<div class="modal-card" role="dialog" aria-modal="true" aria-labelledby="evNoteTitle">
    <div class="fgicon">📣</div><h2 id="evNoteTitle">Vigtigt om ${esc(when)}</h2>
    <p class="muted small center">${esc(e.title || group(e.group_id)?.name || '')}</p>
    <p class="evnotetext">${esc(e.notice)}</p>
    <div class="mact"><a class="btn ghost" href="#/fredag/${e.id}" id="evNoteOpen">Se spilledagen</a><button class="btn primary" id="evNoteOk">OK, forstået</button></div></div>`;
  document.body.appendChild(wrap);
  const ok = () => { markSeen(e.id + hash(e.notice)); wrap.remove(); };
  wrap.querySelector('#evNoteOk').onclick = ok;
  wrap.querySelector('#evNoteOpen').onclick = ok;
  return true;
}
