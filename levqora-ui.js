/* ==========================================================================
   LEVQORA UI v90 (build 2026.11.30.1)
   Loaded last (after every other layer). Adds, without touching saved data:
     1. Orders  = only Confirmed / In Production / Ready.
        Dispatch = Dispatched / Delivered / Cancelled (cancelled orders without
        a dispatch row are shown read-only; NO dispatch row is ever created
        for them). Lists, cards and sidebar badges follow. Excel: the Orders
        download holds every order (incl. the Dispatch ones, v96); the Dispatch
        download is unchanged.
     2. Premium status cards for Orders + Dispatch, and every other `.kpi`
        card in the CRM gets the same design (accent colour, hover, active).
     3. LEVQORA AI — rule-based signals that work for every user, offline:
        order risk / delay prediction from your own history, AI insight
        strips, "My Day" briefing on the Dashboard, lead score + next best
        action, and AI-written WhatsApp / e-mail drafts (Gemini through the
        backend `ai_assist` action, template fallback when AI is off).
   Nothing here writes to the Sheet. Remove the <script> tag to switch it off.
   ========================================================================== */
(function(){
'use strict';
if(window.__lq90) return; window.__lq90 = 1;

var LQ = window.LQ = window.LQ || {};
LQ.ver = '90';

/* ------------------------------------------------------------- helpers */
function T(v){ return v == null ? '' : String(v); }
function LC(v){ return T(v).trim().toLowerCase(); }
function E(v){ return T(v).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
function A(v){ return E(v).replace(/\\/g, '\\\\'); }
function el(id){ return document.getElementById(id); }
function val(id){ var e = el(id); return e ? T(e.value) : ''; }
function num(v){ var x = parseFloat(String(v == null ? '' : v).replace(/[^0-9.\-]/g, '')); return isFinite(x) ? x : 0; }
function say(m){ try{ toast(m); }catch(e){} }
function today(){ var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
function isoOf(v){
  v = T(v).trim(); if(!v) return '';
  var m = v.match(/^(\d{4})-(\d{2})-(\d{2})/); if(m) return m[1] + '-' + m[2] + '-' + m[3];
  m = v.match(/^(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{4})/); if(m) return m[3] + '-' + ('0' + m[2]).slice(-2) + '-' + ('0' + m[1]).slice(-2);
  var d = new Date(v); if(!isNaN(d)) return d.toISOString().slice(0, 10);
  return '';
}
function days(a, b){ a = isoOf(a); b = isoOf(b); if(!a || !b) return null; return Math.round((Date.parse(b) - Date.parse(a)) / 864e5); }
function fd(v){ var i = isoOf(v); return i ? i.slice(8, 10) + '/' + i.slice(5, 7) + '/' + i.slice(0, 4) : T(v); }
function dd(n){ return n === 0 ? 'today' : (n === 1 ? 'in 1 day' : 'in ' + n + ' days'); }
function inr(n){ return '₹' + Math.round(num(n)).toLocaleString('en-IN'); }
function inrS(n){ n = num(n); if(n >= 1e7) return '₹' + (n / 1e7).toFixed(2) + ' Cr'; if(n >= 1e5) return '₹' + (n / 1e5).toFixed(2) + ' L'; if(n >= 1e3) return '₹' + (n / 1e3).toFixed(1) + 'K'; return inr(n); }
function billOf(o){ return Math.round(num(o && o.amount) * 1.18); }
function scoped(coll, list){ try{ return scope(list || DB[coll](), coll) || []; }catch(e){ try{ return list || DB[coll]() || []; }catch(e2){ return []; } } }
function rawOrders(){ try{ return (LQ._origOrders || DB.orders).call(DB) || []; }catch(e){ return []; } }
function rawDispatch(){ try{ return (LQ._origDispatch || DB.dispatch).call(DB) || []; }catch(e){ return []; } }
function me(){ try{ return AUTH.current() || {}; }catch(e){ return {}; } }
function isAdmin(){ try{ return !!AUTH.isAdmin(); }catch(e){ return false; } }
function view(){ try{ return state.view; }catch(e){ return ''; } }
function wrap(name, make){
  var cur = window[name];
  if(typeof cur !== 'function' || cur.__lq90) return false;
  var w = make(cur); w.__lq90 = 1; w.__lqInner = cur; window[name] = w; return true;
}

var SVG = {
  spark:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/></svg>',
  layers:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2 2 7l10 5 10-5-10-5z"/><path d="m2 17 10 5 10-5"/><path d="m2 12 10 5 10-5"/></svg>',
  check:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>',
  gear:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>',
  box:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.7l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.7l7 4a2 2 0 0 0 2 0l7-4a2 2 0 0 0 1-1.7z"/><path d="M3.3 7 12 12l8.7-5M12 22V12"/></svg>',
  truck:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 3h15v13H1z"/><path d="M16 8h4l3 3v5h-7z"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/></svg>',
  done:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.1V12a10 10 0 1 1-5.9-9.1"/><path d="M22 4 12 14l-3-3"/></svg>',
  x:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="m15 9-6 6M9 9l6 6"/></svg>',
  all:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>',
  out:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17 17 7M8 7h9v9"/></svg>',
  clock:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>',
  alert:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h.01"/></svg>',
  rupee:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h12M6 8h12M6 13l8.5 8M6 13h3a5 5 0 0 0 0-10"/></svg>',
  phone:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/></svg>',
  fire:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.4-.5-2-1-3-1.1-2.1-.2-4 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.2.4-2.3 1-3.3.3 1.6 1.4 2.8 2.5 2.8z"/></svg>',
  map:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13S3 17 3 10a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>'
};

/* ======================================================================
   1. ORDERS vs DISPATCH — status decides the section
   ====================================================================== */
var IN_ORDERS = { 'Confirmed':1, 'In Production':1, 'Ready':1 };
var ORD_LIST  = ['Confirmed','In Production','Ready'];
var DIS_LIST  = ['Dispatched','Delivered','Cancelled'];
var META = {
  'Confirmed':     { acc:'var(--brand)',   ico:'check',  hint:'Order confirmed, not started' },
  'In Production': { acc:'var(--amber)',   ico:'gear',   hint:'Being manufactured' },
  'Ready':         { acc:'var(--violet)',  ico:'box',    hint:'Ready, waiting for dispatch' },
  'Dispatched':    { acc:'var(--teal)',    ico:'truck',  hint:'On the way to the customer' },
  'Delivered':     { acc:'var(--good)',    ico:'done',   hint:'Delivered to the customer' },
  'Cancelled':     { acc:'var(--crit)',    ico:'x',      hint:'Cancelled orders' }
};
function stOf(o){ var s = T(o && o.status).trim(); return s || 'Confirmed'; }
function inOrders(o){ return !!o && !!IN_ORDERS[stOf(o)]; }
LQ.inOrders = inOrders;
LQ.inDispatchSection = function(o){ return !!o && !inOrders(o); };

function ordMap(){ var m = {}; rawOrders().forEach(function(o){ if(o && o.id) m[T(o.id)] = o; }); return m; }

/* Cancelled orders that have no dispatch row -> read-only rows for the
   Dispatch list. Never saved. id prefix CXL- marks them. */
function virtualCancelled(){
  var have = {};
  rawDispatch().forEach(function(d){ if(d && d.orderId) have[T(d.orderId)] = 1; });
  var out = [];
  rawOrders().forEach(function(o){
    if(!o || !o.id || stOf(o) !== 'Cancelled' || have[T(o.id)]) return;
    out.push({ id:'CXL-' + o.id, orderId:o.id, customer:o.customer || '', custId:o.custId || '', product:o.product || '',
               qty:o.qty || '', courier:'', tracking:'', status:'Cancelled',
               dispatchedOn:isoOf(o.cancelledAt) || isoOf(o.updatedAt) || isoOf(o.date) || '', eta:'',
               salesperson:o.salesperson || '', owner:o.owner || o.ownerEmail || '', __lqVirtual:1 });
  });
  return out;
}
LQ.virtualCancelled = virtualCancelled;
function dispatchAll(){ return rawDispatch().concat(virtualCancelled()); }
function disOrderStatus(d, m){
  if(d && d.__lqVirtual) return 'Cancelled';
  var o = m[T(d && d.orderId)], s = T(o && o.status);
  if(s) return s;
  return T(d && d.status) === 'Delivered' ? 'Delivered' : 'Dispatched';
}

/* temporary collection patches (only while a painter / export runs) */
var depthO = 0, depthD = 0;
/* `async` keeps the patch until a returned promise settles (Excel export
   awaits the XLSX library before it reads the data). */
function withOrdersOnly(fn, async){
  if(depthO) return fn();
  var orig = DB.orders, prev = LQ._origOrders; LQ._origOrders = orig; depthO++;
  DB.orders = function(){ var a = orig.apply(DB, arguments); return Array.isArray(a) ? a.filter(inOrders) : a; };
  function undo(){ DB.orders = orig; LQ._origOrders = prev; depthO--; }
  return settle(fn, undo, async);
}
function withDispatchPlus(fn, async){
  if(depthD) return fn();
  var orig = DB.dispatch, prev = LQ._origDispatch; LQ._origDispatch = orig; depthD++;
  DB.dispatch = function(){ var a = orig.apply(DB, arguments); return Array.isArray(a) ? a.concat(virtualCancelled()) : a; };
  function undo(){ DB.dispatch = orig; LQ._origDispatch = prev; depthD--; }
  return settle(fn, undo, async);
}
function settle(fn, undo, async){
  var r;
  try{ r = fn(); }catch(e){ undo(); throw e; }
  if(async && r && typeof r.then === 'function'){
    var done = false, fin = function(){ if(!done){ done = true; undo(); } };
    setTimeout(fin, 20000);   /* never leave a list filtered for long */
    return r.then(function(v){ fin(); return v; }, function(e){ fin(); throw e; });
  }
  undo(); return r;
}

/* Safety: a save that happens while a list is temporarily filtered must
   never lose the hidden records, and the read-only cancelled rows must
   never reach the Sheet. */
function guardSaves(){
  if(typeof DB === 'undefined' || !DB || typeof DB.save !== 'function' || DB.save.__lq90) return;
  var orig = DB.save;
  var g = function(k, v){
    try{
      if(k === 'dispatch' && Array.isArray(v)) v = v.filter(function(d){ return !(d && d.__lqVirtual); });
      if(k === 'orders' && Array.isArray(v) && depthO && LQ._origOrders){
        var full = LQ._origOrders.call(DB) || [], byId = {}, seen = {};
        v.forEach(function(o){ if(o && o.id) byId[T(o.id)] = o; });
        var merged = full.map(function(o){ var id = T(o && o.id); seen[id] = 1; return byId[id] || o; });
        v.forEach(function(o){ if(o && o.id && !seen[T(o.id)]) merged.push(o); });
        console.warn('[lq90] orders saved while filtered — kept all ' + merged.length + ' orders');
        v = merged;
      }
    }catch(e){}
    var args = Array.prototype.slice.call(arguments); args[1] = v;
    return orig.apply(this, args);
  };
  g.__lq90 = 1; DB.save = g;
}

/* ---------------- base filters (same as the old v66 cards) ---------------- */
function q(){ return LC(val('globalSearch')); }
function ordBase(){
  var rg = {}; try{ rg = (window.ocRangeOf && window.ocRangeOf('orders')) || {}; }catch(e){ rg = {}; }
  var emp = LC(val('f-oemp')), qq = q();
  return scoped('orders', rawOrders()).filter(function(o){
    if(!o) return false;
    if(rg.from || rg.to){
      var d = T(o.date || o.createdAt || o.updatedAt).slice(0, 10);
      if(!d || (rg.from && d < rg.from) || (rg.to && d > rg.to)) return false;
    }
    if(emp && LC(o.salesperson) !== emp) return false;
    if(qq && [o.id, o.customer, o.product, o.salesperson].join(' ').toLowerCase().indexOf(qq) < 0) return false;
    return true;
  });
}
function disBase(){
  var f = val('f-dstat'), qq = q();
  return scoped('dispatch', dispatchAll()).filter(function(d){
    if(!d) return false;
    if(f && !d.__lqVirtual && d.status !== f) return false;
    if(f && d.__lqVirtual) return false;
    return !qq || [d.id, d.customer, d.tracking, d.orderId, d.courier, d.product].join(' ').toLowerCase().indexOf(qq) >= 0;
  });
}

/* ---------------------------------------------------------- status cards */
function statCard(o){
  var pct = o.total ? Math.round(o.count / o.total * 100) : 0;
  return '<button type="button" class="lq-stat' + (o.isTotal ? ' is-total' : '') + (o.on ? ' is-on' : '') + '" style="--acc:' + o.acc + '" onclick="' + o.call + '" title="' + E(o.title) + '">'
    + '<div class="st-top"><span class="st-ico">' + (SVG[o.ico] || '') + '</span>' + (o.tag ? '<span class="st-tag"' + (o.tagAcc ? ' style="--acc:' + o.tagAcc + '"' : '') + '>' + o.tag + '</span>' : '') + '</div>'
    + '<div><div class="st-num">' + o.count + '</div><div class="st-lbl">' + E(o.label) + '</div></div>'
    + '<div class="st-bar"><i style="width:' + (o.isTotal ? 100 : Math.max(o.count ? 4 : 0, pct)) + '%"></i></div>'
    + '<div class="st-meta"><span>' + o.left + '</span><span>' + o.right + '</span></div>'
    + '</button>';
}
function holder(id){
  var c = el('content'); if(!c) return null;
  var h = el(id);
  if(!h){ h = document.createElement('div'); h.id = id; h.className = 'lq-stats'; c.insertBefore(h, c.firstChild); }
  else if(h.parentNode === c && c.firstChild !== h){ c.insertBefore(h, c.firstChild); }
  return h;
}

function paintOrdStats(){
  if(!el('ord-body')) return;
  var h = holder('lq-ord-stats'); if(!h) return;
  var base = ordBase(), live = base.filter(inOrders), moved = base.length - live.length;
  var by = {}, amt = {}, late = {}, t = today();
  live.forEach(function(o){
    var s = stOf(o); by[s] = (by[s] || 0) + 1; amt[s] = (amt[s] || 0) + billOf(o);
    var exp = isoOf(o.expDispatch); if(exp && exp < t) late[s] = (late[s] || 0) + 1;
  });
  var f = val('f-ostat'), lateAll = 0; ORD_LIST.forEach(function(s){ lateAll += late[s] || 0; });
  var totalAmt = 0; live.forEach(function(o){ totalAmt += billOf(o); });
  var html = statCard({ isTotal:1, on:!f && !LQ.aiPick, count:live.length, total:live.length, label:'Active Orders', ico:'layers', acc:'var(--brand)',
    tag: lateAll ? lateAll + ' late' : 'On track', call:"LQ.ordCard('')", title:'Every order still in progress (Confirmed + In Production + Ready)',
    left:inrS(totalAmt), right:'incl. GST' });
  ORD_LIST.forEach(function(s){
    var c = by[s] || 0, m = META[s];
    html += statCard({ on:f === s, count:c, total:live.length, label:s, ico:m.ico, acc:m.acc,
      tag: late[s] ? late[s] + ' late' : '', tagAcc: late[s] ? 'var(--crit)' : '',
      call:"LQ.ordCard('" + s + "')", title:m.hint + ' — click to filter', left:inrS(amt[s] || 0), right:(live.length ? Math.round(c / live.length * 100) : 0) + '%' });
  });
  html += statCard({ count:moved, total:base.length, label:'In Dispatch', ico:'out', acc:'var(--teal)', tag:'Open ↗',
    call:"LQ.ordCard('__dispatch')", title:'Dispatched, Delivered and Cancelled orders are in the Dispatch section',
    left:'Shipped, delivered & cancelled', right:'' });
  h.innerHTML = html;
}
LQ.ordCard = function(s){
  if(s === '__dispatch'){ try{ setView('dispatch'); }catch(e){} return; }
  LQ.aiPick = null;
  var se = el('f-ostat'); if(!se) return;
  se.value = (se.value === s) ? '' : s;
  paintTable('ord-body');
};

function paintDisStats(){
  if(!el('dis-body')) return;
  var h = holder('lq-dis-stats'); if(!h) return;
  var m = ordMap(), base = disBase(), by = {}, amt = {}, t = today(), overdue = 0;
  base.forEach(function(d){
    var s = disOrderStatus(d, m); by[s] = (by[s] || 0) + 1; amt[s] = (amt[s] || 0) + billOf(m[T(d.orderId)]);
    if(s === 'Dispatched' && isoOf(d.eta) && isoOf(d.eta) < t) overdue++;
  });
  var f = window.__disOSt || '';
  var totalAmt = 0; base.forEach(function(d){ totalAmt += billOf(m[T(d.orderId)]); });
  var html = statCard({ isTotal:1, on:!f && !LQ.aiPickD, count:base.length, total:base.length, label:'All Dispatch', ico:'truck', acc:'var(--brand)',
    tag:(by['Dispatched'] || 0) + ' in transit', call:"LQ.disCard('')", title:'Every dispatched, delivered and cancelled order', left:inrS(totalAmt), right:'incl. GST' });
  var list = DIS_LIST.slice();
  Object.keys(by).forEach(function(s){ if(list.indexOf(s) < 0) list.push(s); });
  list.forEach(function(s){
    var mm = META[s] || { acc:'var(--muted)', ico:'all', hint:'Dispatch rows whose order is ' + s };
    var tag = '';
    if(s === 'Dispatched' && overdue) tag = overdue + ' past ETA';
    html += statCard({ on:f === s, count:by[s] || 0, total:base.length, label:s, ico:mm.ico, acc:mm.acc, tag:tag, tagAcc: tag ? 'var(--crit)' : '',
      call:"LQ.disCard('" + A(s) + "')", title:mm.hint + ' — click to filter', left:inrS(amt[s] || 0), right:(base.length ? Math.round((by[s] || 0) / base.length * 100) : 0) + '%' });
  });
  h.innerHTML = html;
}
LQ.disCard = function(s){
  LQ.aiPickD = null;
  window.__disOSt = (window.__disOSt === s) ? '' : s;
  paintTable('dis-body');
};

/* ------------------------------------------- row decoration after paint */
function decorateOrders(){
  var se = el('f-ostat');
  if(se) Array.prototype.slice.call(se.options).forEach(function(op){ if(op.value && !IN_ORDERS[op.value]) op.remove(); });
  try{
    var head = document.querySelector('#content .card-head h3');
    if(head && /Orders/.test(head.textContent)){
      var chip = head.querySelector('.chip'); if(chip) chip.textContent = scoped('orders', rawOrders()).filter(inOrders).length;
    }
    var tip = null;
    Array.prototype.slice.call(document.querySelectorAll('#content .card > div')).forEach(function(d){ if(!tip && /^Tip: click any order row/.test(T(d.textContent).trim())) tip = d; });
    if(tip && !tip.__lq){
      tip.__lq = 1;
      tip.innerHTML = 'Showing orders in progress — <b>Confirmed</b>, <b>In Production</b> and <b>Ready</b>. Dispatched, Delivered and Cancelled orders are in the '
        + '<a href="#" onclick="event.preventDefault();setView(\'dispatch\')" style="color:var(--brand);font-weight:650">Dispatch section</a>. Click any row for full details.';
    }
  }catch(e){}
}
function decorateDispatch(){
  var body = el('dis-body'); if(!body) return;
  var m = ordMap();
  Array.prototype.slice.call(body.querySelectorAll('tr')).forEach(function(tr){
    var c0 = tr.querySelector('td'); if(!c0) return;
    var id = T(c0.textContent).trim();
    var cells = tr.querySelectorAll('td');
    if(id.indexOf('CXL-') === 0){
      var oid = id.slice(4);
      tr.classList.add('lq-cxl');
      c0.innerHTML = '<span class="sub" title="Cancelled order — no dispatch record">—</span>';
      if(cells.length >= 10){
        cells[8].innerHTML = '<span class="chip c-lost">Cancelled</span>';
        cells[9].innerHTML = '<button class="btn sm" onclick="openOrderDetail(\'' + A(oid) + '\')">View order</button>';
      }
      return;
    }
    var row = rawDispatch().filter(function(d){ return d && T(d.id) === id; })[0];
    var o = row ? m[T(row.orderId)] : null;
    if(o && stOf(o) === 'Cancelled' && cells.length >= 9 && !cells[8].querySelector('.lq-oc')){
      cells[8].insertAdjacentHTML('beforeend', ' <span class="chip c-lost lq-oc" title="The order itself was cancelled">Order cancelled</span>');
    }
  });
  try{
    var head = document.querySelector('#content .card-head h3');
    if(head && /Dispatch/.test(head.textContent)){
      var chip = head.querySelector('.chip.c-neutral'); if(chip) chip.textContent = scoped('dispatch', dispatchAll()).length;
      var tr = head.querySelector('.chip.c-prog');
      if(tr){ var n = scoped('dispatch', rawDispatch()).filter(function(d){ return disOrderStatus(d, m) === 'Dispatched'; }).length; tr.textContent = n + ' in transit'; tr.style.display = n ? '' : 'none'; }
    }
  }catch(e){}
}

/* ------------------------------------------------------- the wrappers */
function installSplit(){
  wrap('paintTable', function(inner){
    return function(bodyId){
      var self = this, args = arguments, r;
      if(bodyId === 'ord-body'){
        r = withOrdersOnly(function(){ return withAiPick(function(){ return inner.apply(self, args); }); });
        try{ decorateOrders(); paintOrdStats(); paintAiStrip('orders'); }catch(e){ console.warn('[lq90] orders', e); }
        return r;
      }
      if(bodyId === 'dis-body'){
        r = withDispatchPlus(function(){ return withAiPickD(function(){ return inner.apply(self, args); }); });
        try{ decorateDispatch(); paintDisStats(); paintAiStrip('dispatch'); }catch(e){ console.warn('[lq90] dispatch', e); }
        return r;
      }
      return inner.apply(self, args);
    };
  });
  wrap('renderOrders', function(inner){ return function(){ var r = inner.apply(this, arguments); try{ decorateOrders(); paintOrdStats(); paintAiStrip('orders'); }catch(e){} return r; }; });
  wrap('renderDispatch', function(inner){
    return function(){ var self = this, args = arguments; var r = withDispatchPlus(function(){ return inner.apply(self, args); }); try{ decorateDispatch(); paintDisStats(); paintAiStrip('dispatch'); }catch(e){} return r; };
  });
  wrap('exportExcel', function(inner){
    return function(section){
      var self = this, args = arguments;
      /* v96: the Orders Excel holds EVERY order (Confirmed / In Production / Ready
         and the Dispatched / Delivered / Cancelled ones shown in Dispatch) in the
         Orders column format. A status picked in the Orders filter still narrows it. */
      if(section === 'orders') return inner.apply(self, args);
      if(section === 'dispatch') return withDispatchPlus(function(){ return inner.apply(self, args); }, true);
      return inner.apply(self, args);
    };
  });
  wrap('refreshBadges', function(inner){
    return function(){
      var r = inner.apply(this, arguments);
      try{
        var o = el('nb-ord'), d = el('nb-dis');
        if(o){ var n = String(scoped('orders', rawOrders()).filter(inOrders).length); if(o.textContent !== n) o.textContent = n; o.title = 'Orders in progress: Confirmed, In Production, Ready'; }
        if(d){ var k = String(scoped('dispatch', dispatchAll()).length); if(d.textContent !== k) d.textContent = k; d.title = 'Dispatched, Delivered and Cancelled'; }
      }catch(e){}
      return r;
    };
  });
}

/* ======================================================================
   2. CARDS EVERYWHERE — give every `.kpi` the new design
   ====================================================================== */
function accOf(k){
  var s = k.getAttribute('style') || '';
  var m = s.match(/border-left\s*:\s*\d+px\s+solid\s+([^;]+)/i); if(m) return m[1].trim();
  var v = k.querySelector('.val[style*="color"]'); if(v && v.style.color) return v.style.color;
  var i = k.querySelector('.k-ico'); if(i && i.style.color) return i.style.color;
  return '';
}
function enhanceKpis(root){
  var list = (root || document).querySelectorAll('.kpi:not(.lq-kpi)');
  for(var i = 0; i < list.length; i++){
    var k = list[i]; k.classList.add('lq-kpi');
    var acc = accOf(k); if(acc) k.style.setProperty('--acc', acc);
    var st = k.getAttribute('style') || '';
    if(/outline\s*:\s*2px/i.test(st)) k.classList.add('lq-active');
    if(/cursor\s*:\s*pointer/i.test(st) || k.getAttribute('onclick')) k.classList.add('lq-click');
    k.style.borderLeft = ''; k.style.outline = '';
  }
}
var moT = 0;
function observe(){
  var c = el('content'); if(!c || c.__lqObs) return; c.__lqObs = 1;
  try{
    new MutationObserver(function(){ if(moT) return; moT = setTimeout(function(){ moT = 0; enhanceKpis(c); dashHook(); }, 30); })
      .observe(c, { childList:true, subtree:true });
  }catch(e){}
  enhanceKpis(c);
}

/* ======================================================================
   3. LEVQORA AI — signals (rule based, instant, private)
   ====================================================================== */
/* typical days from order to dispatch, learnt from this CRM's own history */
var leadCache = { at:0, all:0, by:{} };
function leadTimes(){
  if(Date.now() - leadCache.at < 60000) return leadCache;
  var m = ordMap(), per = {}, all = [];
  rawDispatch().forEach(function(d){
    var o = m[T(d && d.orderId)]; if(!o) return;
    var n = days(o.date, d.dispatchedOn); if(n == null || n < 0 || n > 180) return;
    var key = LC(o.product).split(/\s+/).slice(0, 2).join(' ');
    (per[key] = per[key] || []).push(n); all.push(n);
  });
  function med(a){ if(!a.length) return 0; a = a.slice().sort(function(x, y){ return x - y; }); return a[Math.floor(a.length / 2)]; }
  var by = {}; Object.keys(per).forEach(function(k){ if(per[k].length >= 2) by[k] = med(per[k]); });
  leadCache = { at:Date.now(), all:med(all) || 10, by:by, n:all.length };
  return leadCache;
}
function typicalDays(o){ var L = leadTimes(), key = LC(o.product).split(/\s+/).slice(0, 2).join(' '); return L.by[key] || L.all || 10; }

/* order risk: returns {level:'high'|'med'|'low', score, reasons[], next} */
LQ.orderRisk = function(o){
  var t = today(), s = stOf(o), r = [], score = 0, next = '';
  var exp = isoOf(o.expDispatch), age = days(o.date, t) || 0, pay = LC(o.payment), bill = billOf(o);
  if(s === 'Cancelled') return { level:'low', score:0, reasons:['Order is cancelled'], next:'No action needed' };
  if(IN_ORDERS[s]){
    var need = typicalDays(o), left = exp ? days(t, exp) : null;
    var stageLeft = s === 'Confirmed' ? need : (s === 'In Production' ? Math.ceil(need * 0.5) : 1);
    if(exp && left < 0){ score += 60; r.push('Expected delivery was ' + fd(exp) + ' (' + Math.abs(left) + (Math.abs(left) === 1 ? ' day' : ' days') + ' ago) — still ' + s); next = 'Call the customer, share a new date and push production'; }
    else if(exp && left != null && left < stageLeft){ score += 35; r.push('Due ' + dd(left) + ' (' + fd(exp) + ') but about ' + stageLeft + (stageLeft === 1 ? ' day' : ' days') + ' of work is left, going by your past orders'); next = next || 'Prioritise this order in production today'; }
    if(s === 'Ready' && age > need + 2){ score += 20; r.push('Ready — dispatch it to free stock and collect payment'); next = next || 'Book the transport and dispatch'; }
    if(s === 'Confirmed' && age > 3){ score += 15; r.push('Confirmed ' + age + ' days ago and not in production yet'); next = next || 'Move it to In Production'; }
  }
  if(s === 'Dispatched'){
    var d = rawDispatch().filter(function(x){ return x && T(x.orderId) === T(o.id); })[0];
    if(d && isoOf(d.eta) && isoOf(d.eta) < t){ score += 30; r.push('ETA ' + fd(d.eta) + ' has passed — confirm delivery'); next = next || 'Confirm delivery with the customer and mark it Delivered'; }
    if(d && !T(d.tracking).trim()){ score += 10; r.push('No tracking number on the dispatch'); }
  }
  if(/pending/.test(pay) && (s === 'Dispatched' || s === 'Delivered')){ score += 30; r.push('Payment pending on a ' + s.toLowerCase() + ' order (' + inrS(bill) + ')'); next = next || 'Send a payment reminder'; }
  else if(/pending/.test(pay) && bill >= 100000 && IN_ORDERS[s]){ score += 12; r.push('No advance received on a ' + inrS(bill) + ' order'); next = next || 'Ask for the advance before dispatch'; }
  if(!r.length) r.push(s === 'Delivered' ? 'Delivered — a good time to ask for a review or a repeat order' : 'On track');
  return { level: score >= 50 ? 'high' : (score >= 25 ? 'med' : 'low'), score:Math.min(100, score), reasons:r, next: next || (s === 'Delivered' ? 'Thank the customer and ask for the next requirement' : 'Keep the customer updated') };
};

/* lead score 0-100 + next best action for an enquiry / lead */
var STAGE_W = { 'new':30, 'contacted':40, 'call not pick':25, 'follow-up':45, 'qualified':65, 'system master':60, 'quoted':70, 'quotation sent':70, 'proposal':72, 'won':100, 'lost':0, 'not qualified':5 };
LQ.leadScore = function(e){
  var t = today(), st = LC(e.stage || e.status), s = STAGE_W.hasOwnProperty(st) ? STAGE_W[st] : 35, r = [], next = '';
  var age = days(e.date || e.createdAt, t); var fu = isoOf(e.followUpDate);
  var v = num(e.value); if(v >= 500000){ s += 12; r.push('High value (' + inrS(v) + ')'); } else if(v >= 100000){ s += 6; }
  var q = num(e.qty); if(q >= 50){ s += 6; r.push(q + ' pieces'); }
  if(age != null){ if(age <= 2){ s += 10; r.push('Fresh lead'); } else if(age > 45){ s -= 15; r.push('Old lead (' + age + ' days)'); } }
  if(/referral|repeat|website/i.test(T(e.source))){ s += 6; r.push('Source: ' + e.source); }
  if(/won|lost|not qualified/.test(st)) next = st === 'won' ? 'Create the order' : 'Closed';
  else if(fu && fu < t){ s += 4; r.push('Follow-up overdue since ' + fd(fu)); next = 'Call now — the follow-up is overdue'; }
  else if(fu && fu === t){ r.push('Follow-up due today'); next = 'Call today as planned'; }
  else if(/new/.test(st)){ next = 'First call within 10 minutes'; }
  else if(/call not pick/.test(st)){ next = 'Try again at a different time and send a WhatsApp'; }
  else if(/qualified|system master/.test(st)){ next = 'Send the quotation'; }
  else if(/quot|proposal/.test(st)){ next = 'Follow up on the quotation and handle objections'; }
  else next = 'Set a follow-up date';
  s = Math.max(0, Math.min(100, Math.round(s)));
  return { score:s, band: s >= 70 ? 'Hot' : (s >= 45 ? 'Warm' : 'Cold'), reasons:r, next:next };
};
function isOpenLead(e){ var st = LC(e && (e.stage || e.status)); return !!e && !/won|lost|not qualified/.test(st); }

/* --------------------------------------------- AI quick-filter for lists */
LQ.aiPick = null; LQ.aiPickD = null;
function withAiPick(fn){
  if(!LQ.aiPick) return fn();
  var pick = LQ.aiPick.ids, orig = DB.orders;
  DB.orders = function(){ var a = orig.apply(DB, arguments); return Array.isArray(a) ? a.filter(function(o){ return o && pick[T(o.id)]; }) : a; };
  try{ return fn(); } finally { DB.orders = orig; }
}
function withAiPickD(fn){
  if(!LQ.aiPickD) return fn();
  var pick = LQ.aiPickD.ids, orig = DB.dispatch;
  DB.dispatch = function(){ var a = orig.apply(DB, arguments); return Array.isArray(a) ? a.filter(function(d){ return d && pick[T(d.id)]; }) : a; };
  try{ return fn(); } finally { DB.dispatch = orig; }
}
function insight(o){
  return '<button type="button" class="lq-in" style="--acc:' + o.acc + '" onclick="' + o.call + '" title="' + E(o.title || '') + '">'
    + '<span class="in-ico">' + SVG[o.ico] + '</span><div><b>' + E(o.title) + '</b><span>' + o.sub + '</span></div><span class="in-n">' + o.n + '</span></button>';
}
function stripShell(id, title, sub, inner, tools){
  return '<div class="lq-ai" id="' + id + '"><div class="lq-ai-head"><span class="lq-ai-badge">' + SVG.spark + 'LEVQORA AI</span>'
    + '<div><div class="lq-ai-title">' + title + '</div><div class="lq-ai-sub">' + sub + '</div></div>'
    + '<div class="lq-ai-tools">' + (tools || '') + '</div></div>' + inner + '</div>';
}
var AI_GROUPS = {};
function paintAiStrip(kind){
  var bodyId = kind === 'orders' ? 'ord-body' : 'dis-body'; var body = el(bodyId); if(!body) return;
  var card = body.closest('.card'); if(!card) return;
  var id = 'lq-ai-' + kind, box = el(id);
  var groups = kind === 'orders' ? orderGroups() : dispatchGroups();
  AI_GROUPS[kind] = groups;
  var pick = kind === 'orders' ? LQ.aiPick : LQ.aiPickD;
  var items = groups.filter(function(g){ return g.n; });
  var inner = items.length ? '<div class="lq-ins">' + items.map(function(g){
    return insight({ acc:g.acc, ico:g.ico, title:g.title, sub:g.sub, n:g.n, call:"LQ.pick('" + kind + "','" + g.key + "')" });
  }).join('') + '</div>' : '<div class="lq-ok">✓ Nothing needs attention here right now.</div>';
  var tools = pick ? '<span class="chip c-new">Filter: ' + E(pick.title) + '</span><button class="btn sm" onclick="LQ.pick(\'' + kind + '\',\'\')">Clear</button>' : '';
  var sub = kind === 'orders' ? 'Risks and next steps worked out from your orders and past delivery times' : 'Delivery, tracking and payment follow-ups';
  var html = stripShell(id, kind === 'orders' ? 'Order insights' : 'Dispatch insights', sub, inner, tools);
  if(box){ box.outerHTML = html; } else { card.insertAdjacentHTML('beforebegin', html); }
}
LQ.pick = function(kind, key){
  var g = key ? (AI_GROUPS[kind] || []).filter(function(x){ return x.key === key; })[0] : null;
  var pick = g ? { title:g.title, ids:g.ids } : null;
  if(kind === 'orders'){
    if(LQ.aiPick && g && LQ.aiPick.title === g.title) pick = null;
    LQ.aiPick = pick; if(pick){ var se = el('f-ostat'); if(se) se.value = ''; }
    paintTable('ord-body');
  } else {
    if(LQ.aiPickD && g && LQ.aiPickD.title === g.title) pick = null;
    LQ.aiPickD = pick; if(pick) window.__disOSt = '';
    paintTable('dis-body');
  }
  if(pick) say('Showing: ' + pick.title);
};
function group(key, title, sub, acc, ico, list, idOf){
  var ids = {}; list.forEach(function(x){ ids[T(idOf ? idOf(x) : x.id)] = 1; });
  return { key:key, title:title, sub:sub, acc:acc, ico:ico, n:list.length, ids:ids };
}
function orderGroups(){
  var live = scoped('orders', rawOrders()).filter(inOrders), t = today();
  var late = [], soon = [], ready = [], noAdv = [], stuck = [], amtLate = 0, amtAdv = 0;
  live.forEach(function(o){
    var s = stOf(o), exp = isoOf(o.expDispatch), left = exp ? days(t, exp) : null, age = days(o.date, t) || 0;
    if(exp && left < 0){ late.push(o); amtLate += billOf(o); }
    else if(exp && left <= 3 && s !== 'Ready') soon.push(o);
    if(s === 'Ready') ready.push(o);
    if(s === 'Confirmed' && age > 3) stuck.push(o);
    if(/pending/.test(LC(o.payment)) && billOf(o) >= 50000){ noAdv.push(o); amtAdv += billOf(o); }
  });
  return [
    group('late', 'Past delivery date', inrS(amtLate) + ' of orders are late — update the customers', 'var(--crit)', 'alert', late),
    group('soon', 'Due in 3 days, not ready', 'Push these through production first', 'var(--amber)', 'clock', soon),
    group('ready', 'Ready to dispatch', 'Book transport and send them out', 'var(--violet)', 'truck', ready),
    group('stuck', 'Waiting to start', 'Confirmed more than 3 days ago, not in production', 'var(--brand)', 'gear', stuck),
    group('noadv', 'No advance received', inrS(amtAdv) + ' — ask for the advance before dispatch', 'var(--serious)', 'rupee', noAdv)
  ];
}
function dispatchGroups(){
  var m = ordMap(), rows = scoped('dispatch', rawDispatch()), t = today();
  var eta = [], track = [], collect = [], amt = 0;
  rows.forEach(function(d){
    var o = m[T(d.orderId)], s = disOrderStatus(d, m);
    if(s === 'Dispatched' && isoOf(d.eta) && isoOf(d.eta) < t) eta.push(d);
    if(s === 'Dispatched' && (!T(d.courier).trim() || !T(d.tracking).trim())) track.push(d);
    if(o && (s === 'Dispatched' || s === 'Delivered') && /pending/.test(LC(o.payment))){ collect.push(d); amt += billOf(o); }
  });
  var cx = scoped('dispatch', dispatchAll()).filter(function(d){ return disOrderStatus(d, m) === 'Cancelled'; });
  var monthCx = cx.filter(function(d){ var o = m[T(d.orderId)]; return T(isoOf((o && (o.cancelledAt || o.updatedAt)) || d.dispatchedOn)).slice(0, 7) === t.slice(0, 7); });
  return [
    group('eta', 'Past ETA, not delivered', 'Confirm delivery and mark Delivered', 'var(--crit)', 'alert', eta),
    group('track', 'Courier / tracking missing', 'Add them so customers can track', 'var(--amber)', 'map', track),
    group('collect', 'Payment to collect', inrS(amt) + ' pending on shipped orders', 'var(--serious)', 'rupee', collect),
    group('cxl', 'Cancelled this month', 'Check the reasons in each order', 'var(--muted)', 'x', monthCx)
  ];
}

/* ---------------------------------------------- Dashboard: My Day */
function myDay(){
  var t = today(), tasks = [];
  var enq = []; try{ enq = scoped('enquiries', DB.enquiries()); }catch(e){}
  enq.filter(isOpenLead).forEach(function(e){
    var fu = isoOf(e.followUpDate), sc = LQ.leadScore(e);
    var due = fu && fu <= t;
    if(due || sc.score >= 70){
      var why = due ? (fu < t ? 'Follow-up overdue since ' + fd(fu) : 'Follow-up due today') : sc.next;
      if(due && sc.reasons.length) why += ' · ' + sc.reasons.filter(function(x){ return !/follow-up/i.test(x); }).slice(0, 1).join('');
      tasks.push({ kind:'lead', id:e.id, title:(e.customer || e.name || e.id) + (e.product ? ' — ' + e.product : ''),
        sub:why.replace(/ · $/, ''), act:'Call ' + (e.customer || e.name || 'the lead') + (e.product ? ' about ' + e.product : ''),
        score:sc.score + (due ? (fu < t ? 25 : 15) : 0), tag:sc.band + ' ' + sc.score, acc: sc.score >= 70 ? 'var(--crit)' : 'var(--amber)' });
    }
  });
  scoped('orders', rawOrders()).forEach(function(o){
    var r = LQ.orderRisk(o); if(r.level === 'low') return;
    tasks.push({ kind:'order', id:o.id, title:(o.customer || '') + ' · ' + o.id, sub:r.reasons[0], act:r.next + ' (' + o.id + ', ' + (o.customer || '') + ')', score:r.score + 10,
      tag:(r.level === 'high' ? 'High risk' : 'Watch'), acc: r.level === 'high' ? 'var(--crit)' : 'var(--amber)' });
  });
  tasks.sort(function(a, b){ return b.score - a.score; });
  return tasks;
}
LQ.myDay = myDay;
function dashHook(){
  if(view() !== 'dashboard') return;
  var c = el('content'); if(!c || el('lq-day')) return;
  var anchor = c.querySelector('.kpi-grid'); if(!anchor) return;
  var tasks = myDay(), top = tasks.slice(0, 40);
  var nLead = tasks.filter(function(x){ return x.kind === 'lead'; }).length, nOrd = tasks.length - nLead;
  var hot = 0; try{ hot = scoped('enquiries', DB.enquiries()).filter(function(e){ return isOpenLead(e) && LQ.leadScore(e).score >= 70; }).length; }catch(e){}
  var collect = 0; scoped('orders', rawOrders()).forEach(function(o){ var s = stOf(o); if((s === 'Dispatched' || s === 'Delivered') && /pending/.test(LC(o.payment))) collect += billOf(o); });
  var list = top.length ? top.map(function(x){
    return '<button type="button" class="lq-task" style="--acc:' + x.acc + '" onclick="LQ.openTask(\'' + x.kind + '\',\'' + A(x.id) + '\')">'
      + '<span class="t-dot"></span><span class="t-main"><b>' + E(x.title) + '</b><small>' + E(x.sub) + '</small></span><span class="t-score">' + E(x.tag) + '</span></button>';
  }).join('') : '<div class="lq-ok">✓ You are all caught up — no overdue follow-ups or risky orders.</div>';
  var name = T(me().name || '').split(' ')[0];
  var html = stripShell('lq-day', 'My Day' + (name ? ' — ' + E(name) : ''), 'Your most important calls and orders today, ranked by AI',
    '<div class="lq-day"><div class="lq-list">' + list + '</div><div>'
    + '<div class="lq-mini"><div><b>' + nLead + '</b><span>Leads to call</span></div><div><b>' + nOrd + '</b><span>Orders to act on</span></div>'
    + '<div><b>' + hot + '</b><span>Hot leads (score ≥ 70)</span></div><div><b>' + inrS(collect) + '</b><span>Payment to collect</span></div></div>'
    + '<div class="lq-sum" id="lq-plan">' + E(planText(tasks)) + '</div></div></div>',
    '<button class="btn sm primary" onclick="LQ.aiPlan()">' + SVG.spark.replace('<svg', '<svg width="15" height="15"') + 'Write my plan with AI</button>');
  anchor.insertAdjacentHTML('beforebegin', html);
}
function planText(tasks){
  if(!tasks.length) return 'Nothing urgent today. Good time to call cold leads and ask delivered customers for repeat orders.';
  var out = ['Today\'s plan:'], i = 1;
  tasks.slice(0, 6).forEach(function(x){ out.push((i++) + '. ' + (x.act || x.title) + ' — ' + x.sub); });
  if(tasks.length > 6) out.push('…and ' + (tasks.length - 6) + ' more in the list.');
  return out.join('\n');
}
LQ.openTask = function(kind, id){
  if(kind === 'order'){ try{ openOrderDetail(id); }catch(e){} return; }
  try{ openEnqModal(id); }catch(e){ try{ setView('enquiries'); }catch(e2){} }
};

/* ------------------------------------------------ backend AI (Gemini) */
function aiCall(body, ms){
  body.action = 'ai_assist';
  var init = { method:'POST', redirect:'follow', headers:{ 'Content-Type':'text/plain;charset=utf-8' }, body:JSON.stringify(body) };
  var timer = null, ac = null;
  if(typeof AbortController !== 'undefined'){ ac = new AbortController(); init.signal = ac.signal; timer = setTimeout(function(){ try{ ac.abort(); }catch(e){} }, ms || 30000); }
  return fetch(CLOUD.url, init).then(function(r){ return r.json(); })
    .then(function(j){ if(timer) clearTimeout(timer); return j || { ok:false }; })
    .catch(function(e){ if(timer) clearTimeout(timer); return { ok:false, error:'network' }; });
}
var AI_ERR = { no_key:'AI key not set up yet (AI Dashboard → Settings)', ai_off:'AI is switched off in Settings', daily_cap:'Today\'s AI limit is used up',
  user_cap:'Your AI limit for today is used up', network:'No internet connection', unauthorized:'Please log in again', forbidden:'AI is not enabled for your account' };
function aiErr(r){ var e = r && r.error; if(e && /unknown ai action|forbidden/.test(T(e) + T(r.hint))) return 'AI drafting needs the latest backend version'; return AI_ERR[e] || 'AI is not available right now'; }

LQ.aiPlan = function(){
  var box = el('lq-plan'); if(!box) return;
  var tasks = myDay().slice(0, 15);
  box.innerHTML = '<span class="lq-spin"></span> Writing your plan…';
  var ctx = 'Salesperson: ' + T(me().name || me().email) + '\nDate: ' + today() + '\nTasks (highest priority first):\n'
    + tasks.map(function(x, i){ return (i + 1) + '. [' + x.kind + '] ' + x.title + ' | ' + x.sub + ' | ' + x.tag; }).join('\n');
  aiCall({ task:'brief', context:ctx }, 35000).then(function(r){
    if(r && r.ok && r.text){ box.textContent = r.text; }
    else { box.textContent = planText(myDay()) + '\n\n(' + aiErr(r) + ' — showing the built-in plan.)'; }
  });
};

/* message drafts: Gemini when available, good templates otherwise */
function custOf(rec){
  try{ var cs = DB.customers() || []; return cs.filter(function(c){ return c && ((rec.custId && c.id === rec.custId) || LC(c.name) === LC(rec.customer)); })[0] || {}; }catch(e){ return {}; }
}
function phoneOf(rec){ var c = custOf(rec); var p = T(rec.phone || rec.mobile || c.phone || c.mobile).replace(/\D/g, ''); if(p.length === 10) p = '91' + p; return p; }
function template(kind, rec, purpose, lang){
  var who = T(custOf(rec).contact || rec.contact || '').split(' ')[0] || 'Sir/Madam';
  var co = T(me().name || 'Team OakCraft'), oid = T(rec.id), prod = T(rec.product), amt = inr(billOf(rec));
  var eta = isoOf(rec.expDispatch) ? fd(rec.expDispatch) : '';
  var EN = {
    update:'Dear ' + who + ',\n\nGreetings from OakCraft. Quick update on your order ' + oid + ' (' + prod + '): it is currently ' + stOf(rec) + '.' + (eta ? ' Expected delivery: ' + eta + '.' : '') + '\n\nWe will keep you posted. Please reach out for anything you need.\n\nRegards,\n' + co,
    payment:'Dear ' + who + ',\n\nThank you for choosing OakCraft. This is a gentle reminder about the payment of ' + amt + ' for order ' + oid + ' (' + prod + ').\n\nKindly arrange the payment at your earliest convenience and share the details with us.\n\nRegards,\n' + co,
    dispatch:'Dear ' + who + ',\n\nYour order ' + oid + ' (' + prod + ') has been dispatched. We will share the tracking details shortly.\n\nRegards,\n' + co,
    delay:'Dear ' + who + ',\n\nWe sincerely apologise — your order ' + oid + ' (' + prod + ') is taking a little longer than planned. Our team is prioritising it and we will confirm the new delivery date today.\n\nThank you for your patience.\n\nRegards,\n' + co,
    thanks:'Dear ' + who + ',\n\nThank you for your order ' + oid + '. We hope you are happy with the ' + prod + '. If you need anything more for your office, we would be glad to help.\n\nRegards,\n' + co,
    followup:'Dear ' + who + ',\n\nThis is ' + co + ' from OakCraft, following up on your requirement' + (prod ? ' for ' + prod : '') + '. Can we schedule a quick call to share the best options and prices?\n\nRegards,\n' + co
  };
  var HI = {
    update:'Namaste ' + who + ' ji,\n\nOakCraft se aapke order ' + oid + ' (' + prod + ') ka update: abhi status ' + stOf(rec) + ' hai.' + (eta ? ' Expected delivery: ' + eta + '.' : '') + '\n\nKoi bhi zaroorat ho to batayein.\n\nDhanyavaad,\n' + co,
    payment:'Namaste ' + who + ' ji,\n\nOakCraft chunne ke liye dhanyavaad. Order ' + oid + ' (' + prod + ') ke ' + amt + ' ke payment ka ek chhota sa reminder.\n\nKripya jaldi payment karke details share kar dein.\n\nDhanyavaad,\n' + co,
    dispatch:'Namaste ' + who + ' ji,\n\nAapka order ' + oid + ' (' + prod + ') dispatch ho gaya hai. Tracking details jaldi share karte hain.\n\nDhanyavaad,\n' + co,
    delay:'Namaste ' + who + ' ji,\n\nMaafi chahte hain — order ' + oid + ' (' + prod + ') me thoda samay aur lag raha hai. Hum ise priority par le rahe hain aur aaj hi nayi delivery date confirm karenge.\n\nDhanyavaad,\n' + co,
    thanks:'Namaste ' + who + ' ji,\n\nOrder ' + oid + ' ke liye dhanyavaad. Umeed hai ' + prod + ' aapko pasand aaya. Aage koi bhi requirement ho to zaroor batayein.\n\nDhanyavaad,\n' + co,
    followup:'Namaste ' + who + ' ji,\n\nMain ' + co + ', OakCraft se' + (prod ? ' — aapki ' + prod + ' ki requirement' : '') + ' ke baare me follow-up kar raha/rahi hoon. Kya hum ek chhoti si call kar sakte hain?\n\nDhanyavaad,\n' + co
  };
  return ((lang === 'hinglish') ? HI : EN)[purpose] || EN.update;
}
function recContext(kind, rec){
  var c = custOf(rec), lines = [];
  if(kind === 'order'){
    var risk = LQ.orderRisk(rec);
    lines.push('Order ' + rec.id + ' dated ' + fd(rec.date), 'Customer: ' + T(rec.customer) + (c.contact ? ' (contact ' + c.contact + ')' : '') + (c.city ? ', ' + c.city : ''),
      'Product: ' + T(rec.product) + ' x ' + T(rec.qty), 'Status: ' + stOf(rec), 'Billing: ' + inr(billOf(rec)) + ' incl. GST', 'Payment: ' + T(rec.payment),
      'Expected delivery: ' + (rec.expDispatch ? fd(rec.expDispatch) : 'not set'), 'Signals: ' + risk.reasons.join('; '));
  } else {
    var sc = LQ.leadScore(rec);
    lines.push('Lead ' + rec.id + ' from ' + T(rec.source) + ' on ' + fd(rec.date), 'Customer: ' + T(rec.customer || rec.name) + (rec.contact ? ' (contact ' + rec.contact + ')' : ''),
      'Requirement: ' + T(rec.product) + (rec.qty ? ' x ' + rec.qty : ''), 'Stage: ' + T(rec.stage), 'Value: ' + inr(rec.value), 'Next follow-up: ' + (rec.followUpDate ? fd(rec.followUpDate) : '-'),
      'Remarks: ' + T(rec.remarks || rec.note || rec.followUpNote || '').slice(0, 400), 'AI score: ' + sc.score + ' (' + sc.band + ')');
  }
  lines.push('Our salesperson: ' + T(me().name || rec.salesperson || ''));
  return lines.join('\n');
}
function assistHTML(kind, rec){
  var sig, title;
  if(kind === 'order'){
    var r = LQ.orderRisk(rec); title = 'AI Assist';
    sig = '<span class="lq-risk ' + (r.level === 'high' ? 'r-high' : r.level === 'med' ? 'r-med' : 'r-low') + '">' + (r.level === 'high' ? 'High risk' : r.level === 'med' ? 'Needs attention' : 'On track') + '</span>'
      + '<div class="as-sig">' + r.reasons.map(function(x){ return '<div><i style="--acc:' + (r.level === 'high' ? 'var(--crit)' : 'var(--amber)') + '"></i>' + E(x) + '</div>'; }).join('')
      + '<div><i style="--acc:var(--brand)"></i><b>Next best action:</b>&nbsp;' + E(r.next) + '</div></div>';
  } else {
    var s = LQ.leadScore(rec); title = 'AI Lead Score';
    sig = '<span class="lq-risk ' + (s.score >= 70 ? 'r-high' : s.score >= 45 ? 'r-med' : 'r-low') + '">' + s.band + ' · ' + s.score + '/100</span>'
      + '<div class="as-sig">' + (s.reasons.length ? s.reasons : ['Standard lead']).map(function(x){ return '<div><i></i>' + E(x) + '</div>'; }).join('')
      + '<div><i></i><b>Next best action:</b>&nbsp;' + E(s.next) + '</div></div>';
  }
  var purposes = kind === 'order'
    ? [['update','Order update'],['payment','Payment reminder'],['dispatch','Dispatch info'],['delay','Delay apology'],['thanks','Thank you / repeat order']]
    : [['followup','Follow-up'],['update','Share an update']];
  var defP = kind === 'order' ? (/pending/.test(LC(rec.payment)) && !IN_ORDERS[stOf(rec)] ? 'payment' : (LQ.orderRisk(rec).level === 'high' && IN_ORDERS[stOf(rec)] ? 'delay' : 'update')) : 'followup';
  return '<div class="lq-assist" id="lq-assist" data-kind="' + kind + '" data-id="' + E(rec.id) + '">'
    + '<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap"><span class="lq-ai-badge">' + SVG.spark + 'LEVQORA AI</span><b style="font-size:13.5px">' + title + '</b>' + sig.split('<div class="as-sig">')[0] + '</div>'
    + '<div class="as-sig">' + sig.split('<div class="as-sig">')[1]
    + '<div class="as-row"><select id="lq-as-p">' + purposes.map(function(p){ return '<option value="' + p[0] + '"' + (p[0] === defP ? ' selected' : '') + '>' + p[1] + '</option>'; }).join('') + '</select>'
    + '<select id="lq-as-l"><option value="english">English</option><option value="hinglish">Hinglish</option></select>'
    + '<button class="btn sm primary" onclick="LQ.draft()">' + SVG.spark.replace('<svg', '<svg width="15" height="15"') + 'Draft message</button></div>'
    + '<div id="lq-as-out"></div></div>';
}
LQ.draft = function(){
  var box = el('lq-assist'); if(!box) return;
  var kind = box.getAttribute('data-kind'), id = box.getAttribute('data-id');
  var rec = (kind === 'order' ? rawOrders() : (DB.enquiries() || [])).filter(function(x){ return x && T(x.id) === id; })[0]; if(!rec) return;
  var p = val('lq-as-p'), l = val('lq-as-l'), out = el('lq-as-out');
  out.innerHTML = '<div class="as-note"><span class="lq-spin"></span> Writing…</div>';
  aiCall({ task:'draft', purpose:p, lang:l, channel:'whatsapp', context:recContext(kind, rec) }, 30000).then(function(r){
    var text = (r && r.ok && r.text) ? r.text : template(kind, rec, p, l);
    var note = (r && r.ok && r.text) ? 'Written by AI — please read before sending.' : aiErr(r) + ' — a ready template is shown instead.';
    var ph = phoneOf(rec);
    out.innerHTML = '<textarea id="lq-as-txt"></textarea><div class="as-row">'
      + '<button class="btn sm" onclick="LQ.copyDraft()">Copy</button>'
      + (ph ? '<button class="btn sm" onclick="LQ.waDraft(\'' + ph + '\')">Open in WhatsApp</button>' : '')
      + '<button class="btn sm" onclick="LQ.draft()">Rewrite</button></div><div class="as-note">' + E(note) + ' Nothing is sent automatically.</div>';
    el('lq-as-txt').value = text;
  });
};
LQ.copyDraft = function(){ var t = el('lq-as-txt'); if(!t) return; try{ navigator.clipboard.writeText(t.value).then(function(){ say('Copied'); }, function(){ t.select(); document.execCommand('copy'); say('Copied'); }); }catch(e){ t.select(); try{ document.execCommand('copy'); say('Copied'); }catch(e2){} } };
LQ.waDraft = function(ph){ var t = el('lq-as-txt'); if(!t) return; window.open('https://wa.me/' + ph + '?text=' + encodeURIComponent(t.value), '_blank'); };

function injectAssist(kind, id){
  var m = el('modal'); if(!m || el('lq-assist')) return;
  var rec = (kind === 'order' ? rawOrders() : (function(){ try{ return DB.enquiries() || []; }catch(e){ return []; } })()).filter(function(x){ return x && T(x.id) === T(id); })[0];
  if(!rec) return;
  var body = m.querySelector('.modal-body'); if(!body) return;
  body.insertAdjacentHTML(kind === 'order' ? 'afterbegin' : 'beforeend', assistHTML(kind, rec));
}
function installAssist(){
  wrap('openOrderDetail', function(inner){ return function(id){ var r = inner.apply(this, arguments); [60, 260, 700].forEach(function(ms){ setTimeout(function(){ injectAssist('order', id); }, ms); }); return r; }; });
  wrap('openEnqModal', function(inner){ return function(id){ var r = inner.apply(this, arguments); if(id) [80, 300].forEach(function(ms){ setTimeout(function(){ injectAssist('lead', id); }, ms); }); return r; }; });
}

/* ======================================================================
   boot
   ====================================================================== */
function install(){
  guardSaves(); installSplit(); installAssist(); observe();
  try{ refreshBadges(); }catch(e){}
  var v = view();
  try{ if(v === 'orders' || v === 'dispatch') setView(v); else if(v === 'dashboard') dashHook(); }catch(e){}
}
install();
/* older layers sometimes re-wrap these a moment after load — stay outermost */
[800, 2500, 6000].forEach(function(ms){ setTimeout(function(){
  var again = false;
  ['paintTable','renderOrders','renderDispatch','exportExcel','refreshBadges','openOrderDetail','openEnqModal'].forEach(function(n){ if(typeof window[n] === 'function' && !window[n].__lq90) again = true; });
  if(typeof DB !== 'undefined' && DB.save && !DB.save.__lq90) guardSaves();
  if(again){ installSplit(); installAssist(); try{ refreshBadges(); if(view() === 'orders' || view() === 'dispatch') setView(view()); }catch(e){} }
  observe();
}, ms); });
console.log('[lq v90] LEVQORA UI — theme, status split, cards, AI');
})();
