/* ==========================================================================
   LEVQORA LEADS v91 (build 2026.11.30.2)
   Enquiries · Qualified · Follow-ups · IndiaMART · Meta · GeM
     1. Premium status cards (icon, share of leads, hover / active).
     2. LEVQORA AI strip in every lead section: new & not contacted, follow-ups
        overdue / due today, hot leads, going cold, repeated "Call Not Pick",
        qualified but no quotation — click to see the leads.
     3. "View Details" (replaces the ⏱ history icon): the lead's complete,
        time-stamped activity timeline — every status change, follow-up date,
        remark / note, re-assignment and edit, who did it and exactly when.
        Loaded from the server (`lead_history`, CodeGs_LeadActivity.gs), so it
        includes changes made on any device; nothing is ever overwritten.
     4. AI Lead Review (`ai_lead_review`): mistakes, missed / late follow-ups,
        missed opportunities, what to do differently, could it have converted,
        recommendations — from the lead's real history only.
   Reads only. The only writes are the server's own activity rows.
   ========================================================================== */
(function(){
'use strict';
if(window.__lq91) return; window.__lq91 = 1;
var LQL = window.LQL = {};

function T(v){ return v == null ? '' : String(v); }
function LC(v){ return T(v).trim().toLowerCase(); }
function E(v){ return T(v).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
function A(v){ return E(v).replace(/\\/g, '\\\\'); }
function el(id){ return document.getElementById(id); }
function say(m){ try{ toast(m); }catch(e){} }
function view(){ try{ return state.view; }catch(e){ return ''; } }
function num(v){ var x = parseFloat(T(v).replace(/[^0-9.\-]/g, '')); return isFinite(x) ? x : 0; }
function pad(n){ return ('0' + n).slice(-2); }
function today(){ var d = new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
function msOf(v){
  if(!v) return 0; if(typeof v === 'number') return v;
  var s = T(v).trim(), m = s.match(/^(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{4})(?:[ ,T]+(\d{1,2}):(\d{2})(?::(\d{2}))?\s*(am|pm)?)?/i);
  if(m){ var h = +(m[4] || 0); if(m[7]){ if(/pm/i.test(m[7]) && h < 12) h += 12; if(/am/i.test(m[7]) && h === 12) h = 0; } return new Date(+m[3], +m[2] - 1, +m[1], h, +(m[5] || 0), +(m[6] || 0)).getTime(); }
  var t = Date.parse(s); return isNaN(t) ? 0 : t;
}
function isoDay(v){ var t = msOf(v); if(!t) return ''; var d = new Date(t); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
function fdate(v){ var t = msOf(v); if(!t) return T(v); var d = new Date(t); return pad(d.getDate()) + '/' + pad(d.getMonth() + 1) + '/' + d.getFullYear(); }
function ftime(v){ var t = msOf(v); if(!t) return ''; var d = new Date(t); return pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds()); }
function fday(v){ var t = msOf(v); if(!t) return ''; return new Date(t).toLocaleDateString('en-IN', { weekday:'short', day:'2-digit', month:'short', year:'numeric' }); }
function ago(ms){ if(!ms) return ''; var m = Math.round((Date.now() - ms) / 60000); if(m < 60) return m + ' min ago'; var h = Math.round(m / 60); if(h < 48) return h + ' h ago'; return Math.round(h / 24) + ' days ago'; }
function ls(k){ try{ var a = JSON.parse(localStorage.getItem(k) || '[]'); return Array.isArray(a) ? a : []; }catch(e){ return []; } }
function scoped(list, coll){ try{ return scope(list, coll) || []; }catch(e){ return list || []; } }
function userName(email){
  email = LC(email); if(!email) return '';
  if(!LQL._users){ LQL._users = {}; ls('users').forEach(function(u){ u = (u && u.data) ? u.data : u; if(u && u.email) LQL._users[LC(u.email)] = T(u.name || u.email); }); }
  return LQL._users[email] || email;
}
function chip(status){
  var c = 'c-neutral';
  try{ if(typeof ocToneClass === 'function') c = ocToneClass(status) || c; }catch(e){}
  return '<span class="chip ' + c + '">' + E(status || '—') + '</span>';
}
var SPARK = '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/></svg>';
function ico(p){ return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + p + '</svg>'; }
var IC = {
  all: ico('<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/>'),
  new: ico('<path d="M12 5v14M5 12h14"/>'),
  phone: ico('<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/>'),
  miss: ico('<path d="M23 1l-6 6M17 1l6 6"/><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3"/>'),
  clock: ico('<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>'),
  check: ico('<path d="M22 11.1V12a10 10 0 1 1-5.9-9.1"/><path d="M22 4 12 14l-3-3"/>'),
  x: ico('<circle cx="12" cy="12" r="10"/><path d="m15 9-6 6M9 9l6 6"/>'),
  doc: ico('<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h5"/>'),
  star: ico('<path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z"/>'),
  user: ico('<circle cx="12" cy="8" r="4"/><path d="M4 21v-1a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v1"/>'),
  ban: ico('<circle cx="12" cy="12" r="10"/><path d="m4.9 4.9 14.2 14.2"/>'),
  db: ico('<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14c0 1.7 4 3 9 3s9-1.3 9-3V5"/><path d="M3 12c0 1.7 4 3 9 3s9-1.3 9-3"/>'),
  fire: ico('<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.4-.5-2-1-3-1.1-2.1-.2-4 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.2.4-2.3 1-3.3.3 1.6 1.4 2.8 2.5 2.8z"/>'),
  snow: ico('<path d="M12 2v20M4.9 4.9l14.2 14.2M2 12h20M4.9 19.1 19.1 4.9"/>'),
  alert: ico('<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h.01"/>')
};
function iconFor(label){
  var l = LC(label);
  if(/total|all/.test(l)) return ['all', 'var(--brand)'];
  if(/not qualified/.test(l)) return ['ban', 'var(--crit)'];
  if(/unassigned/.test(l)) return ['user', 'var(--amber)'];
  if(/call not pick/.test(l)) return ['miss', 'var(--serious)'];
  if(/follow/.test(l)) return ['clock', 'var(--amber)'];
  if(/system master/.test(l)) return ['db', 'var(--violet)'];
  if(/quot|proposal/.test(l)) return ['doc', 'var(--teal)'];
  if(/won|convert/.test(l)) return ['star', 'var(--good)'];
  if(/lost/.test(l)) return ['x', 'var(--crit)'];
  if(/qualified/.test(l)) return ['check', 'var(--good)'];
  if(/contact/.test(l)) return ['phone', 'var(--brand)'];
  if(/new|fresh/.test(l)) return ['new', 'var(--brand)'];
  if(/overdue|late/.test(l)) return ['alert', 'var(--crit)'];
  if(/today|due/.test(l)) return ['clock', 'var(--amber)'];
  return ['all', 'var(--muted)'];
}

/* ------------------------------------------------------------ lead data */
var LEAD_VIEWS = { enquiries:1, qualified:1, followups:1, indiamart:1, metaLeads:1, gem:1 };
LQL.LEAD_VIEWS = LEAD_VIEWS;
var LEAD_COLLS = { enquiries:1, metaLeads:1, indiamartLeads:1 };
/* the CRM status of IndiaMART / Meta leads is `lead_status` (codes like QUOTATION_SENT) */
var ST_LABEL = { NEW:'New', CREATED:'New', CONTACTED:'Contacted', CALL_NOT_PICK:'Call Not Pick', FOLLOW_UP:'Follow-up', QUALIFIED:'Qualified', NOT_QUALIFIED:'Not Qualified',
  SYSTEM_MASTER:'System Master', QUOTATION_SENT:'Quotation Sent', QUOTED:'Quoted', PROPOSAL:'Proposal', WON:'Won', LOST:'Lost', UNASSIGNED:'Unassigned' };
function stLabel(v){
  var s = T(v).trim(); if(!s) return '';
  var k = s.toUpperCase().replace(/[\s\-]+/g, '_');
  if(ST_LABEL[k]) return ST_LABEL[k];
  return /[a-z]/.test(s) ? s : s.toLowerCase().replace(/_/g, ' ').replace(/\b\w/g, function(c){ return c.toUpperCase(); });
}
LQL.stLabel = stLabel;
function leadStatus(coll, r){ return stLabel(coll === 'enquiries' ? r.stage : (r.lead_status || r.stage || r.status)); }
LQL.leadStatus = leadStatus;
function norm(coll, r){
  if(!r) return null;
  var st = leadStatus(coll, r);
  return {
    coll: coll, id: T(r.id), raw: r,
    name: T(r.customer || r.full_name || r.name || r.sender_name || r.company || r.id),
    phone: T(r.phone || r.phone_number || r.sender_mobile || r.mobile || ''),
    status: st || 'New', owner: LC(r.owner), product: T(r.product || r.subject || ''),
    qty: r.qty || r.quantity || r.qualQty || '', value: r.value || '',
    source: coll === 'enquiries' ? T(r.source) : (coll === 'indiamartLeads' ? 'IndiaMART' : (LC(r.platform) === 'gem' ? 'GeM' : T(r.platform || r.source || 'Meta'))),
    created: msOf(r.query_time || r.created_time_ist || r.createdAt || r.date),
    followUpDate: isoDay(r.followUpDate), gem: LC(r.platform) === 'gem'
  };
}
function allLeads(){
  var out = [];
  try{ scoped(DB.enquiries() || [], 'enquiries').forEach(function(r){ var n = norm('enquiries', r); if(n) out.push(n); }); }catch(e){}
  scoped(ls('metaLeads'), 'metaLeads').forEach(function(r){ var n = norm('metaLeads', r); if(n) out.push(n); });
  scoped(ls('indiamartLeads'), 'indiamartLeads').forEach(function(r){ var n = norm('indiamartLeads', r); if(n) out.push(n); });
  return out;
}
function isOpen(l){ return !/won|lost|not qualified|converted|closed|junk|spam/i.test(l.status); }
function isQualified(l){ return /qualified|system master|quot|proposal/i.test(l.status) && !/not qualified/i.test(l.status); }
function leadsFor(v){
  var all = allLeads();
  if(v === 'enquiries') return all.filter(function(l){ return l.coll === 'enquiries'; });
  if(v === 'indiamart') return all.filter(function(l){ return l.coll === 'indiamartLeads'; });
  if(v === 'metaLeads') return all.filter(function(l){ return l.coll === 'metaLeads' && !l.gem; });
  if(v === 'gem') return all.filter(function(l){ return l.coll === 'metaLeads' && l.gem; });
  if(v === 'qualified') return all.filter(isQualified);
  if(v === 'followups') return all.filter(function(l){ return isOpen(l) && (l.followUpDate || /follow/i.test(l.status)); });
  return [];
}
LQL.leadsFor = leadsFor;
function findLead(coll, id){
  var list = coll === 'enquiries' ? (function(){ try{ return DB.enquiries() || []; }catch(e){ return []; } })() : ls(coll);
  var r = list.filter(function(x){ return x && T(x.id) === T(id); })[0];
  return r ? norm(coll, r) : null;
}

/* activity summary per lead (local copy, for the AI strip) */
function actIndex(){
  if(LQL._actAt && Date.now() - LQL._actAt < 15000) return LQL._act;
  var m = {};
  ls('activity').forEach(function(a){
    if(!a || !LEAD_COLLS[a.coll]) return;
    var k = a.coll + '|' + T(a.recId), x = m[k] || (m[k] = { last:0, cnp:0, n:0 });
    var t = msOf(a.ts); if(t > x.last) x.last = t; x.n++;
    if(/call not pick/i.test(T(a.to))) x.cnp++;
  });
  LQL._act = m; LQL._actAt = Date.now(); return m;
}
function score(l){
  try{ return window.LQ && LQ.leadScore ? LQ.leadScore({ stage:l.status, value:l.value, qty:l.qty, date:l.created ? new Date(l.created).toISOString() : '', source:l.source, followUpDate:l.followUpDate }) : { score:0, band:'', next:'' }; }
  catch(e){ return { score:0, band:'', next:'' }; }
}

/* ======================================================================
   1. STATUS CARDS in lead sections
   ====================================================================== */
function cardValue(k){ var v = k.querySelector('.val'); return v ? num(v.textContent) : 0; }
function enhanceCards(){
  if(!LEAD_VIEWS[view()]) return;
  var c = el('content'); if(!c) return;
  var grids = c.querySelectorAll('.kpi-grid');
  Array.prototype.forEach.call(grids, function(g){
    var cards = g.querySelectorAll('.kpi'); if(!cards.length) return;
    g.classList.add('lql-grid');
    var total = 0;
    Array.prototype.forEach.call(cards, function(k){ var l = T((k.querySelector('.lbl') || {}).textContent); if(/^total|^all/i.test(l.trim())) total = Math.max(total, cardValue(k)); });
    if(!total) Array.prototype.forEach.call(cards, function(k){ total = Math.max(total, cardValue(k)); });
    Array.prototype.forEach.call(cards, function(k){
      var lblEl = k.querySelector('.lbl'), label = T(lblEl && lblEl.textContent).trim(), n = cardValue(k);
      var sig = label + '|' + n + '|' + total;
      if(k.__lql === sig) return; k.__lql = sig;
      var ic = iconFor(label), isTotal = /^total|^all/i.test(label);
      k.classList.add('lql-card'); if(isTotal) k.classList.add('lql-total');
      if(!k.style.getPropertyValue('--acc')) k.style.setProperty('--acc', ic[1]);
      var top = k.querySelector('.lql-top');
      if(!top){ top = document.createElement('div'); top.className = 'lql-top'; k.insertBefore(top, k.firstChild); }
      var pct = total ? Math.round(n / total * 100) : 0;
      top.innerHTML = '<span class="lql-ico">' + IC[ic[0]] + '</span><span class="lql-pct">' + (isTotal ? 'All' : pct + '%') + '</span>';
      var bar = k.querySelector('.lql-bar');
      if(!bar){ bar = document.createElement('div'); bar.className = 'lql-bar'; k.appendChild(bar); }
      bar.innerHTML = '<i style="width:' + (isTotal ? 100 : Math.max(n ? 3 : 0, pct)) + '%"></i>';
    });
  });
}

/* ======================================================================
   2. AI STRIP in lead sections
   ====================================================================== */
var GROUPS = {};
function groupsFor(v){
  var leads = leadsFor(v), act = actIndex(), now = Date.now(), t = today(), out = [];
  function g(key, title, sub, acc, icon, list, why){ out.push({ key:key, title:title, sub:sub, acc:acc, icon:icon, list:list, why:why }); }
  var open = leads.filter(isOpen);
  var fresh = open.filter(function(l){ var a = act[l.coll + '|' + l.id]; return /^new$/i.test(l.status) && l.created && now - l.created > 30 * 60000 && !(a && a.n > 1); });
  var over = open.filter(function(l){ return l.followUpDate && l.followUpDate < t; });
  var due = open.filter(function(l){ return l.followUpDate === t; });
  var hot = open.filter(function(l){ return score(l).score >= 70; });
  var cold = open.filter(function(l){ var a = act[l.coll + '|' + l.id], last = Math.max(a ? a.last : 0, l.created || 0); return last && now - last > 7 * 864e5 && !/^new$/i.test(l.status); });
  var cnp = open.filter(function(l){ var a = act[l.coll + '|' + l.id]; return a && a.cnp >= 2; });
  var noQuote = leads.filter(function(l){ return /^qualified$/i.test(l.status) && l.created && now - l.created > 2 * 864e5; });
  g('fresh', 'New, not contacted', 'Waiting more than 30 min for the first call', 'var(--crit)', 'new', fresh, function(l){ return 'Came in ' + ago(l.created); });
  g('over', 'Follow-up overdue', 'Promised calls that did not happen', 'var(--crit)', 'alert', over, function(l){ return 'Was due ' + fdate(l.followUpDate); });
  g('due', 'Follow-up today', 'Calls planned for today', 'var(--amber)', 'clock', due, function(){ return 'Due today'; });
  g('hot', 'Hot leads', 'AI score 70+ — call these first', 'var(--serious)', 'fire', hot, function(l){ var s = score(l); return 'Score ' + s.score + ' · ' + s.next; });
  if(v === 'qualified') g('noquote', 'Qualified, no quotation yet', 'Send the quotation while interest is high', 'var(--violet)', 'doc', noQuote, function(l){ return 'Qualified lead from ' + fdate(l.created); });
  g('cnp', 'Call not picked 2+ times', 'Try WhatsApp or a different time', 'var(--amber)', 'miss', cnp, function(l){ var a = act[l.coll + '|' + l.id]; return (a ? a.cnp : 0) + ' unanswered calls'; });
  g('cold', 'Going cold', 'No activity for 7+ days', 'var(--muted)', 'snow', cold, function(l){ var a = act[l.coll + '|' + l.id]; return 'Last activity ' + ago(Math.max(a ? a.last : 0, l.created)); });
  return out;
}
function paintStrip(){
  var v = view(); if(!LEAD_VIEWS[v]) return;
  var c = el('content'); if(!c) return;
  /* right after the status cards; else before the list */
  var grids = c.querySelectorAll('.kpi-grid'), card = null;
  if(grids.length){ var g = grids[grids.length - 1]; card = g.nextElementSibling; if(card && card.id === 'lql-strip') card = card.nextElementSibling; if(!card){ g.insertAdjacentHTML('afterend', '<div id="lql-anchor"></div>'); card = el('lql-anchor'); } }
  if(!card) card = c.querySelector(':scope > .card') || c.querySelector('.card');
  if(!card) return;
  var groups = groupsFor(v); GROUPS[v] = groups;
  var items = groups.filter(function(x){ return x.list.length; });
  var sig = v + '|' + items.map(function(x){ return x.key + x.list.length; }).join(',');
  var box = el('lql-strip');
  if(box && box.__sig === sig && box.nextElementSibling === card) return;
  var inner = items.length ? '<div class="lq-ins">' + items.map(function(x){
    return '<button type="button" class="lq-in" style="--acc:' + x.acc + '" onclick="LQL.showGroup(\'' + x.key + '\')"><span class="in-ico">' + IC[x.icon] + '</span>'
      + '<div><b>' + E(x.title) + '</b><span>' + E(x.sub) + '</span></div><span class="in-n">' + x.list.length + '</span></button>';
  }).join('') + '</div>' : '<div class="lq-ok">✓ No lead needs attention here right now.</div>';
  var html = '<div class="lq-ai" id="lql-strip"><div class="lq-ai-head"><span class="lq-ai-badge">' + SPARK + 'LEVQORA AI</span>'
    + '<div><div class="lq-ai-title">Lead insights</div><div class="lq-ai-sub">Worked out from these leads and their activity history — open any lead with View Details for the full timeline and an AI review</div></div></div>' + inner + '</div>';
  if(box) box.remove();
  card.insertAdjacentHTML('beforebegin', html);
  el('lql-strip').__sig = sig;
}
LQL.showGroup = function(key){
  var g = (GROUPS[view()] || []).filter(function(x){ return x.key === key; })[0]; if(!g) return;
  var rows = g.list.slice().sort(function(a, b){ return score(b).score - score(a).score; }).slice(0, 200).map(function(l){
    return '<div class="lql-row"><div class="lql-row-main"><b>' + E(l.name) + '</b><small>' + E([l.phone, l.product, l.source].filter(Boolean).join(' · ')) + '</small>'
      + '<small class="lql-why">' + E(g.why(l)) + '</small></div>'
      + '<div class="lql-row-side">' + chip(l.status) + '<small>' + E(userName(l.owner) || 'Unassigned') + '</small>'
      + '<button class="btn sm primary" onclick="LQL.open(\'' + A(l.coll) + '\',\'' + A(l.id) + '\')">View Details</button></div></div>';
  }).join('');
  openModal('<div class="modal-head"><h3>' + E(g.title) + ' <span class="chip c-neutral">' + g.list.length + '</span></h3><button class="icon-btn" onclick="closeModal()">✕</button></div>'
    + '<div class="modal-body"><div class="lq-ai-sub" style="margin-bottom:10px">' + E(g.sub) + '</div><div class="lql-list">' + rows + '</div></div>');
  try{ el('modal').classList.add('lql-wide'); }catch(e){}
};

/* ======================================================================
   3. VIEW DETAILS — complete activity timeline + AI review
   ====================================================================== */
var LABEL = { status:'Status', stage:'Status', lead_status:'Status', assigned:'Assigned to', owner:'Owner', assigned_to:'Assigned to', followUpDate:'Follow-up date',
  followUpNote:'Follow-up note', note:'Note', remark:'Remark', remarks:'Remarks', discussion:'Discussion', qty:'Quantity', quantity:'Quantity', product:'Product',
  value:'Value', qualCustType:'Customer type', qualQty:'Purchase quantity', created:'Lead created', response:'First response', update:'Update', customer:'Customer',
  phone:'Phone', city:'City', priority:'Priority', source:'Source', salesperson:'Salesperson', lead_quality:'Lead quality', qualification_status:'Qualification',
  company:'Company', subject:'Requirement', sender_email:'E-mail', custom:'Custom fields', name:'Name', full_name:'Name', phone_number:'Phone', city_state:'City / state' };
function lbl(f){ return LABEL[f] || T(f).replace(/([a-z])([A-Z])/g, '$1 $2').replace(/_/g, ' ').replace(/^./, function(c){ return c.toUpperCase(); }); }
function showVal(f, v){
  v = T(v); if(!v) return '<i class="lql-empty">empty</i>';
  if(f === 'assigned' || f === 'owner' || f === 'assigned_to') return E(userName(v) || v);
  if(/date/i.test(f) && msOf(v)) return E(fdate(v));
  return E(v.length > 260 ? v.slice(0, 259) + '…' : v);
}
function localRows(coll, id){
  return ls('activity').filter(function(a){ return a && a.coll === coll && T(a.recId) === T(id); })
    .map(function(a){ return { id:a.id, ts:a.ts, field:a.field, from:a.from, to:a.to, remark:a.remark || '', by:a.by, byName:a.byName, src:a.src || 'app', hrs:a.hrs, sla:a.sla, late:a.late }; });
}
function api(action, extra, ms){
  var body = { action:action }; for(var k in extra) body[k] = extra[k];
  var init = { method:'POST', redirect:'follow', headers:{ 'Content-Type':'text/plain;charset=utf-8' }, body:JSON.stringify(body) }, timer = null;
  if(typeof AbortController !== 'undefined'){ var ac = new AbortController(); init.signal = ac.signal; timer = setTimeout(function(){ try{ ac.abort(); }catch(e){} }, ms || 30000); }
  return fetch(CLOUD.url, init).then(function(r){ return r.json(); }).then(function(j){ if(timer) clearTimeout(timer); return j || {}; })
    .catch(function(){ if(timer) clearTimeout(timer); return { ok:false, error:'network' }; });
}
function entry(a){
  var who = a.byName || userName(a.by) || a.by || '—', f = a.field, what;
  if(f === 'created') what = 'Lead created' + (a.to ? ' as ' + chip(a.to) : '');
  else if(f === 'response') what = 'First response' + (a.to ? ' — ' + E(a.to) : '');
  else if(f === 'status' || f === 'stage') what = 'Status ' + chip(a.from || '—') + ' → ' + chip(a.to || '—');
  else if(f === 'update') what = (/follow/i.test(T(a.to)) ? '↻ Follow-up again' : 'Update') + (a.to && !/follow/i.test(T(a.to)) ? ' — ' + E(a.to) : '');
  else what = '<span class="lql-f">' + E(lbl(f)) + '</span> ' + showVal(f, a.from) + ' <span class="lql-arrow">→</span> ' + showVal(f, a.to);
  var late = +a.late === 1 ? ' <span class="chip c-lost">late</span>' : '';
  return '<div class="lql-ev' + (f === 'status' || f === 'stage' ? ' is-status' : '') + (a.remark ? ' has-remark' : '') + '">'
    + '<div class="lql-dot"></div><div class="lql-evb"><div class="lql-what">' + what + late + '</div>'
    + (a.remark ? '<div class="lql-remark">“' + E(a.remark) + '”</div>' : '')
    + '<div class="lql-meta"><b>' + E(ftime(a.ts)) + '</b> · ' + E(who) + (a.src === 'server' ? '' : '') + '</div></div></div>';
}
function timelineHTML(rows){
  if(!rows.length) return '<div class="lql-empty-box">No activity recorded for this lead yet. Every change from now on is recorded automatically.</div>';
  rows = rows.slice().sort(function(a, b){ return msOf(a.ts) - msOf(b.ts); });
  var byDay = [], cur = null;
  rows.forEach(function(r){ var d = isoDay(r.ts); if(!cur || cur.d !== d){ cur = { d:d, rows:[] }; byDay.push(cur); } cur.rows.push(r); });
  return byDay.reverse().map(function(g){
    return '<div class="lql-day"><div class="lql-dayh">' + E(fday(g.d)) + ' <span>' + g.rows.length + (g.rows.length === 1 ? ' activity' : ' activities') + '</span></div>'
      + g.rows.slice().reverse().map(entry).join('') + '</div>';
  }).join('');
}
function factsHTML(f, l){
  if(!f) return '';
  var miss = (f.followUpsMissedOrLate || []).length;
  function box(n, t, acc){ if(n == null || n === '' || (typeof n === 'number' && !isFinite(n))) n = '—'; return '<div class="lql-fact" style="--acc:' + (acc || 'var(--brand)') + '"><b>' + E(n) + '</b><span>' + t + '</span></div>'; }
  var resp = f.firstResponseMinutes == null || f.firstResponseMinutes === '' ? '—' : (f.firstResponseMinutes < 60 ? f.firstResponseMinutes + ' min' : (f.firstResponseMinutes < 2880 ? Math.round(f.firstResponseMinutes / 60) + ' h' : Math.round(f.firstResponseMinutes / 1440) + ' days'));
  return '<div class="lql-facts">' + box(resp, 'First response', f.firstResponseMinutes > 60 ? 'var(--crit)' : 'var(--good)')
    + box(f.activities, 'Activities') + box(f.followUps, 'Follow-ups') + box(miss, 'Missed / late follow-ups', miss ? 'var(--crit)' : 'var(--good)')
    + box(f.daysSinceLastActivity == null ? '—' : f.daysSinceLastActivity + 'd', 'Since last activity', f.daysSinceLastActivity > 7 && f.open ? 'var(--amber)' : 'var(--brand)')
    + box(f.ageDays == null ? '—' : f.ageDays + 'd', 'Lead age') + '</div>';
}
function headHTML(l){
  var s = score(l);
  return '<div class="lql-hero"><div class="lql-hero-main"><div class="lql-av">' + E((l.name || '?').split(/\s+/).map(function(w){ return w.charAt(0); }).join('').slice(0, 2).toUpperCase()) + '</div>'
    + '<div><h3>' + E(l.name) + '</h3><div class="lql-sub">' + E([l.phone, l.source, l.product && (l.product.length > 70 ? l.product.slice(0, 69) + '…' : l.product), l.qty ? 'Qty ' + l.qty : ''].filter(Boolean).join(' · ')) + '</div>'
    + '<div class="lql-tags">' + chip(l.status) + '<span class="chip c-neutral">' + E(userName(l.owner) || 'Unassigned') + '</span>'
    + (l.followUpDate ? '<span class="chip ' + (l.followUpDate < today() && isOpen(l) ? 'c-lost' : 'c-prog') + '">Follow-up ' + E(fdate(l.followUpDate)) + '</span>' : '')
    + (s.score ? '<span class="lq-risk ' + (s.score >= 70 ? 'r-high' : s.score >= 45 ? 'r-med' : 'r-low') + '">AI score ' + s.score + ' · ' + E(s.band) + '</span>' : '') + '</div></div></div>'
    + (s.next ? '<div class="lql-next"><span class="lq-ai-badge">' + SPARK + 'Next best action</span><div>' + E(s.next) + '</div></div>' : '') + '</div>';
}
LQL.open = function(coll, id){
  var l = findLead(coll, id);
  if(!l){ say('Lead not found on this device — please refresh'); return; }
  LQL.cur = { coll:coll, id:id, tab:'info', rows:localRows(coll, id), facts:null, review:null, src:'local' };
  openModal('<div class="modal-head"><h3>Lead details</h3><button class="icon-btn" onclick="closeModal()">✕</button></div><div class="modal-body" id="lql-body"></div>');
  try{ el('modal').classList.add('lql-wide'); }catch(e){}
  paintDetails();
  api('lead_history', { coll:coll, id:id }, 25000).then(function(r){
    if(!LQL.cur || LQL.cur.id !== id) return;
    if(r && r.ok && Array.isArray(r.rows)){ LQL.cur.rows = r.rows; LQL.cur.facts = r.facts; LQL.cur.src = 'server'; }
    else LQL.cur.err = (r && r.error === 'not_found') ? 'This lead is not in your data.' : (/unknown action/i.test(T(r && r.error)) ? '' : 'Could not load the full history from the server — showing what is on this device.');
    paintDetails();
  });
};
function paintDetails(){
  var b = el('lql-body'), c = LQL.cur; if(!b || !c) return;
  var l = findLead(c.coll, c.id); if(!l) return;
  var rem = remarksOf(c, l);
  function tb(k, t, n){ return '<button class="' + (c.tab === k ? 'on' : '') + '" onclick="LQL.tab(\'' + k + '\')">' + t + (n != null ? ' <span>' + n + '</span>' : '') + '</button>'; }
  var tabs = '<div class="lql-tabs">' + tb('info', 'Enquiry details') + tb('timeline', 'Activity timeline', c.rows.length) + tb('remarks', 'Remarks', rem.length) + tb('ai', SPARK + ' AI lead review') + '</div>';
  var loading = (c.src === 'local' && !c.err ? '<div class="lql-note"><span class="lq-spin"></span> Loading the complete history…</div>' : '') + (c.err ? '<div class="lql-note">' + E(c.err) + '</div>' : '');
  var body = c.tab === 'info' ? infoHTML(l)
    : c.tab === 'timeline' ? loading + timelineHTML(c.rows)
    : c.tab === 'remarks' ? loading + remarksHTML(rem)
    : reviewHTML(c);
  b.innerHTML = headHTML(l) + actionsHTML(c) + factsHTML(c.facts, l) + tabs + '<div class="lql-pane">' + body + '</div>';
}
/* ---- complete enquiry information (every stored field) ---- */
var HIDE_INFO = { syncRev:1, srcRow:1, src_sig:1, statusSyncedAt:1, history:1, image:1 };
function infoHTML(l){
  var r = l.raw || {}, rows = [], k;
  var keys = Object.keys(r).filter(function(x){ return x.charAt(0) !== '_' && !HIDE_INFO[x]; });
  var first = ['id','enquiry_no','query_time','date','created_time_ist','createdAt','customer','full_name','sender_name','name','company','phone','phone_number','sender_mobile','sender_email','city','city_state','sender_city_state','source','platform','campaign_name','campaign','ad_name','product','subject','qty','quantity','value','stage','status','lead_status','owner','assigned_to','salesperson','followUpDate','followUpNote','note','discussion'];
  keys.sort(function(a, b){ var x = first.indexOf(a), y = first.indexOf(b); return (x < 0 ? 999 : x) - (y < 0 ? 999 : y); });
  keys.forEach(function(k){
    var v = r[k]; if(v == null || v === '') return;
    if(typeof v === 'object'){ try{ v = JSON.stringify(v); }catch(e){ v = T(v); } }
    v = T(v); if(/^data:/.test(v)) v = '(file)';
    if(/^(owner|assigned_to|updatedBy|statusBy|followUpBy|respBy)$/.test(k)) v = userName(v) || v;
    else if(/(date|time|At)$/i.test(k) && msOf(v)) v = fdate(v) + (/^\d{4}-\d{2}-\d{2}$/.test(v.trim()) || /T00:00:00(\.000)?Z$/.test(v.trim()) ? '' : (ftime(v) && ftime(v) !== '00:00:00' ? ' ' + ftime(v) : ''));
    else if(/^(lead_status|status|stage)$/.test(k)) v = stLabel(v) + (stLabel(v) !== v ? ' (' + v + ')' : '');
    rows.push('<div class="lql-kv"><span>' + E(lbl(k)) + '</span><b>' + E(v.length > 600 ? v.slice(0, 599) + '…' : v) + '</b></div>');
  });
  if(l.coll === 'enquiries'){
    try{ var cs = (DB.customers() || []).filter(function(c){ return c && (c.id === r.custId || LC(c.name) === LC(r.customer)); })[0];
      if(cs) ['contact','phone','email','city','gstin','type'].forEach(function(k){ if(cs[k]) rows.push('<div class="lql-kv"><span>Customer ' + E(lbl(k).toLowerCase()) + '</span><b>' + E(cs[k]) + '</b></div>'); }); }catch(e){}
  }
  return '<div class="lql-kvs">' + rows.join('') + '</div>';
}
/* ---- every remark / note with its time ---- */
function remarksOf(c, l){
  var out = [];
  (c.rows || []).forEach(function(a){
    if(T(a.remark).trim()) out.push({ ts:a.ts, by:a.byName || userName(a.by) || a.by, text:a.remark, ctx: (a.field === 'status' || a.field === 'stage') ? 'Status → ' + T(a.to) : (a.field === 'update' ? 'Follow-up' : lbl(a.field)) });
    if(/note|remark|discussion/i.test(T(a.field)) && T(a.to).trim()) out.push({ ts:a.ts, by:a.byName || userName(a.by) || a.by, text:a.to, ctx:lbl(a.field) + ' updated' });
  });
  var r = (l && l.raw) || {}, have = {};
  out.forEach(function(x){ have[T(x.text).trim()] = 1; });
  ['note','followUpNote','discussion','remarks','remark','cancelRemarks'].forEach(function(k){ var v = T(r[k]).trim(); if(v && !have[v]) out.push({ ts:r.followUpAt || r.updatedAt || '', by:userName(r.followUpBy || r.updatedBy || ''), text:v, ctx:'Current ' + lbl(k).toLowerCase() + (r.followUpAt || r.updatedAt ? '' : ' (time not recorded)') }); });
  return out.sort(function(a, b){ return msOf(b.ts) - msOf(a.ts); });
}
function remarksHTML(list){
  if(!list.length) return '<div class="lql-empty-box">No remarks recorded for this lead yet.</div>';
  return list.map(function(x){
    return '<div class="lql-rmk"><div class="lql-rmk-h"><b>' + E(x.ts ? fdate(x.ts) + ' ' + ftime(x.ts) : 'Time not recorded') + '</b> · ' + E(x.by || '—') + ' <span class="chip c-neutral">' + E(x.ctx) + '</span></div>'
      + '<div class="lql-remark">“' + E(x.text) + '”</div></div>';
  }).join('');
}
/* ---- the lead's own row controls (status, assign, edit, delete, select) ---- */
function rowFor(id){
  var c = el('content'); if(!c) return null;
  var want = "'" + T(id).replace(/'/g, "\\'") + "'", trs = c.querySelectorAll('tbody tr'), i;
  for(i = 0; i < trs.length; i++){
    var x = trs[i].querySelectorAll('[onclick],[onchange]');
    for(var j = 0; j < x.length; j++){ if((T(x[j].getAttribute('onclick')) + T(x[j].getAttribute('onchange'))).indexOf(want) >= 0) return trs[i]; }
  }
  return null;
}
LQL.rowFor = rowFor;
function headOf(cell){
  try{ var tr = cell.parentNode, idx = Array.prototype.indexOf.call(tr.children, cell), th = cell.closest('table').querySelectorAll('thead th')[idx]; return th ? T(th.textContent).replace(/[▼▲]/g, '').trim() : ''; }catch(e){ return ''; }
}
function actionsHTML(c){
  var tr = rowFor(c.id); LQL._row = tr; LQL._ctl = [];
  if(!tr) return '';
  var parts = [];
  Array.prototype.forEach.call(tr.querySelectorAll('select'), function(s){
    var i = LQL._ctl.push(s) - 1, lab = headOf(s.closest('td')) || 'Change';
    parts.push('<label class="lql-act"><span>' + E(lab.replace(/_/g, ' ')) + '</span><select onchange="LQL.proxySel(' + i + ',this.value)">'
      + Array.prototype.map.call(s.options, function(o){ return '<option value="' + E(o.value) + '"' + (o.value === s.value ? ' selected' : '') + (o.disabled ? ' disabled' : '') + '>' + E(o.textContent) + '</option>'; }).join('') + '</select></label>');
  });
  Array.prototype.forEach.call(tr.querySelectorAll('button'), function(b){
    var on = T(b.getAttribute('onclick'));
    if(b.classList.contains('lql-vd') || /ocTrackHistory/.test(on)) return;
    var i = LQL._ctl.push(b) - 1, t = T(b.title || b.textContent).trim() || 'Action';
    var danger = /del|remove|trash/i.test(on + t);
    parts.push('<button type="button" class="btn sm' + (danger ? ' lql-danger' : '') + '" onclick="LQL.proxyBtn(' + i + ')">' + (b.querySelector('svg') ? b.querySelector('svg').outerHTML : '') + E(t) + '</button>');
  });
  Array.prototype.forEach.call(tr.querySelectorAll('a[href^="tel:"],a[href*="wa.me"]'), function(a){
    parts.push('<a class="btn sm" href="' + E(a.getAttribute('href')) + '" target="_blank" rel="noopener">' + E(/wa\.me/.test(a.href) ? 'WhatsApp' : 'Call ' + T(a.textContent).trim()) + '</a>');
  });
  if(!parts.length) return '';
  return '<div class="lql-acts">' + parts.join('') + '</div>';
}
LQL.proxySel = function(i, v){
  var s = LQL._ctl && LQL._ctl[i]; if(!s || !document.body.contains(s)){ say('Please reopen this lead — the list was refreshed'); return; }
  s.value = v; s.dispatchEvent(new Event('change', { bubbles:true }));
  setTimeout(function(){ if(LQL.cur && el('lql-body')) paintDetails(); }, 400);
};
LQL.proxyBtn = function(i){
  var b = LQL._ctl && LQL._ctl[i]; if(!b || !document.body.contains(b)){ say('Please reopen this lead — the list was refreshed'); return; }
  b.click();
};

LQL.tab = function(t){ if(!LQL.cur) return; LQL.cur.tab = t; paintDetails(); if(t === 'ai' && !LQL.cur.review && !LQL.cur.busy) LQL.review(false); };
function list(title, items, acc){
  if(!items || !items.length) return '';
  return '<div class="lql-rv" style="--acc:' + acc + '"><h4>' + E(title) + '</h4><ul>' + items.map(function(x){ return '<li>' + E(x) + '</li>'; }).join('') + '</ul></div>';
}
function reviewHTML(c){
  if(c.busy) return '<div class="lql-note"><span class="lq-spin"></span> AI is reading the full history of this lead…</div>';
  var r = c.review;
  if(!r) return '<div class="lql-note">AI reviews the complete activity history of this lead.<div style="margin-top:10px"><button class="btn sm primary" onclick="LQL.review(false)">' + SPARK + ' Analyse this lead</button></div></div>';
  if(r.error) return '<div class="lql-note">' + E(r.error) + '</div>';
  var f = r.facts || {}, ai = r.ai, h = '';
  var missed = (f.followUpsMissedOrLate || []).map(function(m){ return 'Follow-up due ' + fdate(m.due) + ' — ' + m.status + (m.daysLate ? ' (' + m.daysLate + ' day' + (m.daysLate === 1 ? '' : 's') + ')' : ''); });
  if(ai){
    var ch = { likely:['r-low','Likely to convert'], possible:['r-med','Could convert'], unlikely:['r-high','Unlikely to convert'], unknown:['r-med','Not enough history'] }[ai.conversionChance] || ['r-med', ai.conversionChance];
    h += '<div class="lql-sum"><span class="lq-risk ' + ch[0] + '">' + E(ch[1]) + '</span><p>' + E(ai.summary) + '</p>'
      + (ai.couldHaveConverted ? '<p class="lql-could"><b>Could it have converted?</b> ' + E(ai.couldHaveConverted) + '</p>' : '')
      + (ai.nextBestAction ? '<p class="lql-could"><b>Next best action:</b> ' + E(ai.nextBestAction) + '</p>' : '') + '</div>';
    h += '<div class="lql-rvgrid">' + list('Mistakes in handling', ai.mistakes, 'var(--crit)') + list('Missed or late follow-ups', ai.missedFollowUps.length ? ai.missedFollowUps : missed, 'var(--amber)')
      + list('Missed opportunities', ai.missedOpportunities, 'var(--serious)') + list('What to do differently', ai.doDifferently, 'var(--violet)')
      + list('Recommendations', ai.recommendations, 'var(--good)') + '</div>';
    h += '<div class="lql-foot">Based on ' + (f.activities || 0) + ' recorded activities. AI can be wrong — check the timeline. <button class="btn sm" onclick="LQL.review(true)">Analyse again</button></div>';
  } else {
    h += '<div class="lql-note">' + E(r.aiError || 'AI is not available right now') + ' — here are the facts from the history:</div>'
      + '<div class="lql-rvgrid">' + list('Missed or late follow-ups', missed.length ? missed : ['None found in the recorded history'], 'var(--amber)')
      + list('Long gaps without activity', (f.longGaps || []).map(function(g){ return g.days + ' days with no activity (' + fdate(g.from) + ' → ' + fdate(g.to) + ')'; }), 'var(--serious)') + '</div>';
  }
  return h;
}
LQL.review = function(force){
  var c = LQL.cur; if(!c) return;
  c.busy = true; paintDetails();
  api('ai_lead_review', { coll:c.coll, id:c.id, force:!!force }, 45000).then(function(r){
    c.busy = false;
    if(r && r.ok){ c.review = r; if(r.facts){ var f = {}, k; for(k in (c.facts || {})) f[k] = c.facts[k]; for(k in r.facts) if(r.facts[k] != null) f[k] = r.facts[k]; c.facts = f; } }
    else c.review = { error: (r && /unknown action/i.test(T(r.error))) ? 'AI lead review needs the latest backend version.' : (r && r.error === 'not_found' ? 'This lead is not in your data.' : 'Could not reach the server — please try again.') };
    if(LQL.cur === c) paintDetails();
  });
};

/* the old ⏱ history -> View Details (orders / dispatch keep the old view) */
var origHist = window.ocTrackHistory;
window.ocTrackHistory = function(coll, id){
  if(LEAD_COLLS[coll]) return LQL.open(coll, id);
  if(typeof origHist === 'function') return origHist.apply(this, arguments);
};
function relabel(root){
  var bs = (root || document).querySelectorAll('button[onclick*="ocTrackHistory("]:not(.lql-vd)');
  Array.prototype.forEach.call(bs, function(b){
    var m = T(b.getAttribute('onclick')).match(/ocTrackHistory\(\s*'([^']*)'/);
    var coll = m ? m[1] : '';
    if(coll && !LEAD_COLLS[coll] && !/r\.src|d\.src/.test(coll)) return;
    b.classList.add('lql-vd'); b.title = 'View complete lead activity, remarks and AI review';
    b.innerHTML = 'View Details';
  });
}
/* sections whose rows never had a history button: add View Details */
var ADD_IN = { enquiries:'enquiries', gem:'metaLeads' };
function addButtons(){
  var coll = ADD_IN[view()]; if(!coll) return;
  var body = el('content'); if(!body) return;
  var trs = body.querySelectorAll('tbody tr'); if(!trs.length) return;
  var ids = {};
  (coll === 'enquiries' ? (function(){ try{ return DB.enquiries() || []; }catch(e){ return []; } })() : ls(coll)).forEach(function(r){ if(r && r.id) ids[T(r.id)] = 1; });
  Array.prototype.forEach.call(trs, function(tr){
    if(tr.querySelector('.lql-vd')) return;
    var td = tr.querySelector('td'); if(!td) return;
    var id = '', cand = [];
    Array.prototype.forEach.call(tr.querySelectorAll('[onclick]'), function(x){ var m = T(x.getAttribute('onclick')).match(/\(\s*['"]([^'"]+)['"]/); if(m) cand.push(m[1]); });
    var txt = T(td.textContent).trim(); cand.push(txt.split(/\s+/)[0]);
    var m2 = txt.match(/^[A-Za-z]{2,6}-?[0-9][A-Za-z0-9\-]*?(?=[A-Z][a-z]|\s|$)/); if(m2) cand.push(m2[0]);
    for(var i = 0; i < cand.length; i++){ if(ids[cand[i]]){ id = cand[i]; break; } }
    if(!id) return;
    var cells = tr.querySelectorAll('td'), last = cells[cells.length - 1];
    var b = document.createElement('button'); b.type = 'button'; b.className = 'lql-vd'; b.textContent = 'View Details';
    b.title = 'View complete lead activity, remarks and AI review';
    b.addEventListener('click', function(ev){ ev.stopPropagation(); LQL.open(coll, id); });
    var holder = last.querySelector('.row-actions') || last;
    holder.insertBefore(b, holder.firstChild);
  });
}

/* ======================================================================
   boot
   ====================================================================== */
var tmr = 0;
function tick(){ tmr = 0; try{ relabel(el('content')); addButtons(); enhanceCards(); paintStrip(); }catch(e){ console.warn('[lq91]', e); } }
function observe(){
  var c = el('content'); if(!c || c.__lqlObs) return; c.__lqlObs = 1;
  try{ new MutationObserver(function(){ if(!tmr) tmr = setTimeout(tick, 60); }).observe(c, { childList:true, subtree:true }); }catch(e){}
  tick();
}
observe(); [800, 2500].forEach(function(ms){ setTimeout(observe, ms); });
console.log('[lq v91] lead cards, lead AI, View Details timeline, AI lead review');
})();
