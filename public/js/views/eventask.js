// Arrangementer i klubben (fx juleafslutning), hvor man ikke har svaret for sit barn eller sig selv:
// popup med Tilmeld / Kan ikke, hver gang appen åbnes, indtil man har svaret, eller fristen er gået.
import { sb, S, esc, toast, q, busy, setGroup } from '../core.js';

let lastShown = 0;
const dayFmt = (d) => new Date(d).toLocaleDateString('da-DK', { weekday: 'long', day: 'numeric', month: 'long' });
const timeFmt = (d) => new Date(d).toLocaleTimeString('da-DK', { hour: '2-digit', minute: '2-digit' });

export async function askOpenEvents() {
  if (S.viewAs || !S.me || document.querySelector('.modal')) return false;
  let list = [];
  try { list = await q(sb.rpc('padel_my_open_events_v2')) || []; } catch { return false; }
  if (!list.length || document.querySelector('.modal')) return false;
  const e = list[0];
  lastShown = Date.now();
  const wrap = document.createElement('div');
  wrap.id = 'evAskModal';
  wrap.className = 'modal';
  const when = `${dayFmt(e.starts_at)} kl. ${timeFmt(e.starts_at)}${e.ends_at ? `–${timeFmt(e.ends_at)}` : ''}`;
  wrap.innerHTML = `<div class="modal-card evask" role="dialog" aria-modal="true" aria-labelledby="evAskTitle">
    <div class="fgicon">📣</div><h2 id="evAskTitle">${esc(e.title)}</h2>
    <p class="center"><b>${esc(when.charAt(0).toUpperCase() + when.slice(1))}</b>${e.place ? `<br>${esc(e.place)}` : ''}</p>
    <p class="muted small center">${esc(e.group)}${e.price ? ` · ${e.price} kr.` : ''}${e.deadline ? ` · <b>Tilmelding senest ${esc(dayFmt(e.deadline))}</b>` : ''}</p>
    <div class="pendlist">${e.kids.map((k) => `<div class="pendrow" data-evk="${k.id}"><span class="grow"><b>${esc(k.self ? 'Dig' : k.name)}</b></span>
      <div class="mact"><button class="btn sm ghost" data-evans="${k.id}|afmeldt">Kan ikke</button><button class="btn sm primary" data-evans="${k.id}|tilmeldt">Tilmeld</button></div></div>`).join('')}</div>
    <div class="mact"><button class="btn" id="evAskLater">Senere</button><a class="btn ghost" href="#/traening" id="evAskRead">Læs mere</a></div></div>`;
  document.body.appendChild(wrap);
  const done = () => { wrap.remove(); if (list.length > 1) setTimeout(askOpenEvents, 300); };
  wrap.querySelector('#evAskLater').onclick = () => wrap.remove();
  wrap.querySelector('#evAskRead').onclick = () => { wrap.remove(); if (S.groupId !== e.group_id) setGroup(e.group_id); S.evOpen = e.id; };
  wrap.querySelectorAll('[data-evans]').forEach((b) => (b.onclick = async () => {
    const [kid, st] = b.dataset.evans.split('|');
    busy(b, true);
    try {
      await q(sb.rpc('padel_club_event_signup', { p_event: e.id, p_kid: kid, p_status: st }));
      toast(st === 'tilmeldt' ? 'Tilmeldt 🎉' : 'Tak for svaret');
      wrap.querySelector(`[data-evk="${kid}"]`)?.remove();
      if (!wrap.querySelector('[data-evk]')) done();
    } catch { busy(b, false); }
  }));
  return true;
}

// Appen ligger tit åben i baggrunden: spørg igen, når den kommer frem efter mindst en time
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && S.me && Date.now() - lastShown > 3600e3) setTimeout(askOpenEvents, 800);
});
