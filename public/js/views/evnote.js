// Beskeder på en spilledag: admin/superbruger skriver (fx "banen er booket, koden er 1234", "husk egne bolde").
// De tilmeldte får en notifikation, ser beskeden som popup, når de åbner appen, og kan give den et 👍.
// Admin og den, der skrev, kan se, hvem der har læst og liket, og hvem der mangler.
import { sb, S, esc, q, fmtDate, group, toast, busy, nameOf, shortName } from '../core.js';

const when = (d) => `${fmtDate(d, { weekday: 'long', day: 'numeric', month: 'long' })} kl. ${fmtDate(d, { hour: '2-digit', minute: '2-digit' })}`;
const ago = (d) => fmtDate(d, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
const body = (t) => esc(t).replace(/\n/g, '<br>');

export async function loadNotes(id) {
  try { const { data } = await sb.rpc('padel_event_notes_get_v2', { p_event: id }); return data || []; } catch { return []; }
}

export function notesCard(c) {
  const { ev, run, signed, me } = c, notes = c.raw?.notes || [];
  const canWrite = run && !ev.cancelled_at && ev.status !== 'afsluttet';
  if (!notes.length && !canWrite) return '';
  const item = (n) => {
    const seeAll = n.readers != null;
    const read = new Set((n.readers || []).map((r) => r.id));
    const missing = seeAll ? signed.filter((p) => p !== n.author_id && !read.has(p)) : [];
    return `<div class="evn" data-note="${n.id}">
      <div class="evnhead"><b>${esc(n.author || '')}</b><small class="muted">${esc(ago(n.created_at))}</small>
        ${run || n.author_id === me ? `<button type="button" class="link sm dn" data-nhide="${n.id}">Slet</button>` : ''}</div>
      <p class="evnbody">${body(n.body)}</p>
      <div class="evnfoot"><button type="button" class="chip sm ${n.mine_liked ? 'on' : ''}" data-nlike="${n.id}" data-on="${n.mine_liked ? 1 : 0}" aria-pressed="${n.mine_liked}">👍 ${n.likes || ''}</button>
        ${seeAll ? `<details class="evnread"><summary class="muted small">Set af ${n.reads}${signed.length ? ` af ${signed.filter((p) => p !== n.author_id).length}` : ''}</summary>
          <div class="small"><div class="evnreaders">${(n.readers || []).map((r) => `<span class="chip sm ${r.liked ? 'on' : ''}">${r.liked ? '👍' : '✓'} ${esc(shortName(r.id) || nameOf(r.id))}</span>`).join('') || '<span class="muted">Ingen endnu</span>'}</div>
          ${missing.length ? `<p class="muted small">Har ikke set den: ${missing.map((p) => esc(shortName(p))).join(', ')}</p>` : ''}</div></details>` : ''}</div></div>`;
  };
  return `<div class="card evnotes"><div class="mtitle">📣 Beskeder</div>
    ${notes.map(item).join('')}
    ${canWrite ? `<details class="noteform" ${notes.length ? '' : 'open'}><summary class="link sm">✏️ Skriv en besked til de tilmeldte</summary><form id="noteForm"><textarea name="body" rows="3" maxlength="1000" placeholder="Fx at banen er booket, koden til døren, eller at de selv skal have bolde med"></textarea>
      <div class="mact"><button class="btn sm primary">Send besked</button></div><small class="muted">De tilmeldte får en notifikation.</small></form></details>` : ''}</div>`;
}

export function bindNotes(c, reload) {
  const { ev } = c, notes = c.raw?.notes || [];
  // Åbner man dagen, har man set beskederne
  if (notes.some((n) => !n.mine_read)) sb.rpc('padel_event_notes_seen_v2', { p_event: ev.id }).then(() => {}, () => {});
  const f = document.getElementById('noteForm');
  // Kladde: teksten bevares, hvis siden opdateres, mens man skriver
  const drafts = (S.noteDrafts ||= {});
  if (f && drafts[ev.id]) { f.body.value = drafts[ev.id]; f.closest('details').open = true; }
  if (f) f.body.oninput = () => { drafts[ev.id] = f.body.value; };
  if (f) f.onsubmit = async (e) => {
    e.preventDefault();
    const b = f.querySelector('button');
    if (!f.body.value.trim()) { f.body.focus(); return; }
    busy(b, true);
    try { await q(sb.rpc('padel_event_note_add_v2', { p_event: ev.id, p_body: f.body.value })); delete drafts[ev.id]; toast('Beskeden er sendt'); await reload(); } catch { busy(b, false); }
  };
  document.querySelectorAll('[data-nlike]').forEach((b) => (b.onclick = async () => {
    busy(b, true);
    try { await q(sb.rpc('padel_event_note_like_v2', { p_note: b.dataset.nlike, p_on: b.dataset.on !== '1' })); await reload(); } catch { busy(b, false); }
  }));
  document.querySelectorAll('[data-nhide]').forEach((b) => (b.onclick = async () => {
    if (!confirm('Slet beskeden?')) return;
    busy(b, true);
    try { await q(sb.rpc('padel_event_note_hide_v2', { p_note: b.dataset.nhide })); toast('Beskeden er slettet'); await reload(); } catch { busy(b, false); }
  }));
}

// Popup, når appen åbnes: ulæste beskeder på dage, man er tilmeldt
export async function askEventNotice() {
  if (S.viewAs || !S.me || document.querySelector('.modal')) return false;
  let list = [];
  try { const { data } = await sb.rpc('padel_my_unread_notes_v2'); list = data || []; } catch { return false; }
  if (!list.length || document.querySelector('.modal')) return false;
  const evId = list[0].event_id, mine = list.filter((n) => n.event_id === evId), e = mine[0];
  const wrap = document.createElement('div');
  wrap.id = 'evNoteModal';
  wrap.className = 'modal';
  wrap.innerHTML = `<div class="modal-card" role="dialog" aria-modal="true" aria-labelledby="evNoteTitle">
    <div class="fgicon">📣</div><h2 id="evNoteTitle">${mine.length === 1 ? 'Ny besked' : `${mine.length} nye beskeder`}</h2>
    <p class="muted small center">${esc(when(e.starts_at))}${e.title ? ` · ${esc(e.title)}` : group(e.group_id) ? ` · ${esc(group(e.group_id).name)}` : ''}</p>
    ${mine.map((n) => `<div class="evn"><div class="evnhead"><b>${esc(n.author || '')}</b><small class="muted">${esc(ago(n.created_at))}</small></div>
      <p class="evnbody">${body(n.body)}</p><button type="button" class="chip sm" data-plike="${n.id}">👍 Like</button></div>`).join('')}
    <div class="mact"><a class="btn ghost" href="#/fredag/${evId}" id="evNoteOpen">Se spilledagen</a><button class="btn primary" id="evNoteOk">OK, set</button></div></div>`;
  document.body.appendChild(wrap);
  const seen = () => sb.rpc('padel_event_notes_seen_v2', { p_event: evId }).then(() => {}, () => {});
  const close = async () => { await seen(); wrap.remove(); if (list.length > mine.length) setTimeout(askEventNotice, 300); };
  wrap.querySelectorAll('[data-plike]').forEach((b) => (b.onclick = async () => {
    const on = !b.classList.contains('on');
    b.classList.toggle('on', on); b.textContent = on ? '👍 Liket' : '👍 Like';
    try { await q(sb.rpc('padel_event_note_like_v2', { p_note: b.dataset.plike, p_on: on })); } catch { b.classList.toggle('on', !on); }
  }));
  wrap.querySelector('#evNoteOk').onclick = close;
  wrap.querySelector('#evNoteOpen').onclick = () => { seen(); wrap.remove(); };
  return true;
}
