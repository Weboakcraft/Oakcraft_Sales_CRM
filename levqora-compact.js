/* ==========================================================================
   LEVQORA COMPACT LISTS v92 (build 2026.11.30.3)
   Meta · IndiaMART · Enquiries · GeM -> Enquiry ID, Enquiry Date, Source,
                                         Customer Name, Phone Number
   Orders                             -> Date, Order ID, Customer Name,
                                         Salesperson, Status
   Everything else is in "View Details" (leads: full enquiry information,
   timeline, remarks, AI review and the row's own actions; orders: the order
   detail window).

   How: the section's original table is kept in the page but hidden, so its
   filters, search, date range, sorting, paging, bulk select and every row
   action keep working exactly as before. The cards are drawn from the rows
   that table is currently showing. Nothing is saved or changed.
   Switch off: localStorage.setItem('lqc_off','1') and reload.
   ========================================================================== */
(function(){
'use strict';
if(window.__lq92) return; window.__lq92 = 1;
try{ if(localStorage.getItem('lqc_off') === '1') return; }catch(e){}

function T(v){ return v == null ? '' : String(v); }
function LC(v){ return T(v).trim().toLowerCase(); }
function E(v){ return T(v).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
function A(v){ return E(v).replace(/\\/g, '\\\\'); }
function el(id){ return document.getElementById(id); }
function view(){ try{ return state.view; }catch(e){ return ''; } }
function ls(k){ try{ var a = JSON.parse(localStorage.getItem(k) || '[]'); return Array.isArray(a) ? a : []; }catch(e){ return []; } }
function pad(n){ return ('0' + n).slice(-2); }
function msOf(v){
  if(!v) return 0;
  var s = T(v).trim(), m = s.match(/^(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{4})(?:[ ,T]+(\d{1,2}):(\d{2})(?::(\d{2}))?\s*(am|pm)?)?/i);
  if(m){ var h = +(m[4] || 0); if(m[7]){ if(/pm/i.test(m[7]) && h < 12) h += 12; if(/am/i.test(m[7]) && h === 12) h = 0; } return new Date(+m[3], +m[2] - 1, +m[1], h, +(m[5] || 0), +(m[6] || 0)).getTime(); }
  var t = Date.parse(s); return isNaN(t) ? 0 : t;
}
function fdt(v, withTime){
  var t = msOf(v); if(!t) return T(v) || '—';
  if(/^\d{4}-\d{2}-\d{2}$/.test(T(v).trim())) withTime = false;          /* date only: no fake 05:30 */
  else if(/T00:00:00(\.000)?Z$/.test(T(v).trim())) withTime = false;
  var d = new Date(t), s = pad(d.getDate()) + '/' + pad(d.getMonth() + 1) + '/' + d.getFullYear();
  if(withTime && (d.getHours() || d.getMinutes())) s += ' · ' + pad(d.getHours()) + ':' + pad(d.getMinutes());
  return s;
}
function chip(status){ var c = 'c-neutral'; try{ if(typeof ocToneClass === 'function') c = ocToneClass(status) || c; }catch(e){} return '<span class="chip ' + c + '">' + E(status || '—') + '</span>'; }
function orderChip2(s){ var m = { Confirmed:'c-new', 'In Production':'c-prog', Ready:'c-quo', Dispatched:'c-ship', Delivered:'c-won', Cancelled:'c-lost' }; return '<span class="chip ' + (m[s] || 'c-neutral') + '">' + E(s || 'Confirmed') + '</span>'; }
function initials(n){ return T(n).trim().split(/\s+/).map(function(w){ return w.charAt(0); }).join('').slice(0, 2).toUpperCase() || '?'; }
function avc(n){ try{ if(typeof avColor === 'function') return avColor(n); }catch(e){} return 'var(--brand)'; }
function custPhone(r){
  try{ var c = (DB.customers() || []).filter(function(x){ return x && (x.id === r.custId || LC(x.name) === LC(r.customer)); })[0]; return c ? T(c.phone || c.mobile) : ''; }catch(e){ return ''; }
}

/* ------------------------------------------------------------ sections */
var CFG = {
  metaLeads: { coll:'metaLeads', kind:'lead' },
  indiamart: { coll:'indiamartLeads', kind:'lead' },
  enquiries: { coll:'enquiries', kind:'lead' },
  gem:       { coll:'metaLeads', kind:'lead' },
  orders:    { coll:'orders', kind:'order' }
};
function dataFor(cfg){
  if(cfg.coll === 'enquiries'){ try{ return DB.enquiries() || []; }catch(e){ return []; } }
  if(cfg.coll === 'orders'){ try{ return (window.LQ && LQ._origOrders ? LQ._origOrders.call(DB) : DB.orders()) || []; }catch(e){ return []; } }
  return ls(cfg.coll);
}
function srcOf(v, r){
  if(v === 'indiamart') return 'IndiaMART';
  if(v === 'gem') return 'GeM';
  if(v === 'enquiries') return T(r.source) || 'Direct';
  var p = LC(r.platform);
  return p === 'fb' || p === 'facebook' ? 'Meta · Facebook' : (p === 'ig' || p === 'instagram' ? 'Meta · Instagram' : (p ? 'Meta · ' + r.platform : 'Meta'));
}
function leadCard(v, r){
  return {
    id: T(r.id),
    enq: T(r.enquiry_no || r.enquiryId || r.enqId || r.id),
    date: r.query_time || r.created_time_ist || r.createdAt || r.date,
    src: srcOf(v, r),
    name: T(r.customer || r.full_name || r.sender_name || r.name || r.company || '—'),
    phone: T(r.phone || r.phone_number || r.sender_mobile || r.mobile || (v === 'enquiries' ? custPhone(r) : '')),
    status: (window.LQL && LQL.leadStatus) ? LQL.leadStatus(v === 'enquiries' ? 'enquiries' : 'x', r) : T(r.lead_status || r.stage || r.status)
  };
}

/* main table = the one with the most body rows */
function mainTable(){
  var c = el('content'); if(!c) return null;
  var best = null, n = -1;
  Array.prototype.forEach.call(c.querySelectorAll('table'), function(t){ if(t.closest('#lqc-list') || t.closest('.modal')) return; var k = t.querySelectorAll('tbody tr').length; if(k > n){ n = k; best = t; } });
  return best;
}
function shown(tr){ return tr.style.display !== 'none' && !tr.hidden && !tr.classList.contains('hidden'); }
function rowId(tr, ids){
  var cand = [];
  Array.prototype.forEach.call(tr.querySelectorAll('[onclick],[onchange]'), function(x){
    var re = /\(\s*['"]([^'"]+)['"]/g, m, s = T(x.getAttribute('onclick')) + ' ' + T(x.getAttribute('onchange'));
    while((m = re.exec(s))) cand.push(m[1]);
  });
  var on = T(tr.getAttribute('onclick')), mo = on.match(/["']([^"']+)["']|&quot;([^&]+)&quot;/); if(mo) cand.push(mo[1] || mo[2]);
  var td = tr.querySelector('td'); if(td){ var t = T(td.textContent).trim(); cand.push(t.split(/\s+/)[0]); }
  for(var i = 0; i < cand.length; i++){ if(ids[cand[i]]) return cand[i]; }
  return '';
}

/* ------------------------------------------------------------ render */
function render(){
  var v = view(), cfg = CFG[v];
  var old = el('lqc-list');
  if(!cfg){ if(old) old.remove(); return; }
  var t = mainTable(); if(!t) return;
  var scroller = t.parentNode && t.parentNode !== el('content') && t.parentNode.children.length === 1 ? t.parentNode : t;
  var data = dataFor(cfg), byId = {};
  data.forEach(function(r){ if(r && r.id != null) byId[T(r.id)] = r; });
  var trs = Array.prototype.filter.call(t.querySelectorAll('tbody tr'), shown);
  var items = [], empty = '';
  trs.forEach(function(tr){
    var id = rowId(tr, byId);
    if(!id){ var e = tr.querySelector('td.empty, td[colspan]'); if(e && trs.length === 1) empty = T(e.textContent).trim(); return; }
    var r = byId[id]; if(!r) return;
    items.push({ tr:tr, r:r, id:id, chk:tr.querySelector('input[type=checkbox]') });
  });
  var sig = v + '|' + items.map(function(x){ return x.id + ':' + T(x.r.updatedAt) + ':' + (x.chk && x.chk.checked ? 1 : 0); }).join(',') + '|' + empty + '|' + data.length;
  scroller.classList.add('lqc-hidden-table');
  if(old && old.__sig === sig && old.nextElementSibling === scroller) return;

  var headChk = t.querySelector('thead input[type=checkbox]');
  var sorters = Array.prototype.filter.call(t.querySelectorAll('thead th'), function(th){ return th.getAttribute('onclick') || th.style.cursor === 'pointer' || /[▼▲]/.test(th.textContent); });
  LQC.sorters = sorters; LQC.headChk = headChk; LQC.items = items;
  var tools = '';
  if(headChk) tools += '<label class="lqc-all"><input type="checkbox" ' + (headChk.checked ? 'checked' : '') + ' onclick="LQC.all(this)"> Select all</label>';
  if(sorters.length > 1) tools += '<label class="lqc-sort">Sort <select onchange="LQC.sort(this.value)"><option value="">—</option>' + sorters.map(function(th, i){ return '<option value="' + i + '">' + E(T(th.textContent).replace(/[▼▲]/g, '').replace(/_/g, ' ').trim() || 'Column ' + (i + 1)) + (/[▼▲]/.test(th.textContent) ? ' ' + (/▼/.test(th.textContent) ? '▼' : '▲') : '') + '</option>'; }).join('') + '</select></label>';

  var head = cfg.kind === 'order'
    ? '<div class="lqc-head lqc-ord"><span>Date</span><span>Order ID</span><span>Customer</span><span>Salesperson</span><span>Status</span><span></span></div>'
    : '<div class="lqc-head"><span>Enquiry ID</span><span>Enquiry date</span><span>Source</span><span>Customer</span><span>Phone</span><span></span></div>';
  var body = items.map(function(x, i){
    if(cfg.kind === 'order'){
      var o = x.r;
      return '<div class="lqc-card lqc-ord" onclick="LQC.openOrder(\'' + A(x.id) + '\')">'
        + '<span class="lqc-date" data-l="Date">' + E(fdt(o.date)) + '</span>'
        + '<span class="lqc-id" data-l="Order ID">' + E(o.id) + '</span>'
        + '<span class="lqc-name" data-l="Customer"><i class="lqc-av" style="background:' + avc(o.customer) + '">' + E(initials(o.customer)) + '</i><b>' + E(o.customer || '—') + '</b></span>'
        + '<span class="lqc-sp" data-l="Salesperson">' + E(o.salesperson || '—') + '</span>'
        + '<span class="lqc-st" data-l="Status">' + orderChip2(o.status) + '</span>'
        + '<span class="lqc-go"><button type="button" class="lql-vd" onclick="event.stopPropagation();LQC.openOrder(\'' + A(x.id) + '\')">View Details</button></span></div>';
    }
    var c = leadCard(v, x.r);
    return '<div class="lqc-card" onclick="LQC.openLead(' + i + ')">'
      + (x.chk ? '<span class="lqc-chk" onclick="event.stopPropagation()"><input type="checkbox" ' + (x.chk.checked ? 'checked' : '') + ' onclick="LQC.check(' + i + ',this)"></span>' : '')
      + '<span class="lqc-id" data-l="Enquiry ID">' + E(c.enq) + '</span>'
      + '<span class="lqc-date" data-l="Enquiry date">' + E(fdt(c.date, true)) + '</span>'
      + '<span class="lqc-src" data-l="Source"><span class="lqc-srcchip">' + E(c.src) + '</span></span>'
      + '<span class="lqc-name" data-l="Customer"><i class="lqc-av" style="background:' + avc(c.name) + '">' + E(initials(c.name)) + '</i><b>' + E(c.name) + '</b>' + (c.status ? chip(c.status) : '') + '</span>'
      + '<span class="lqc-ph" data-l="Phone">' + (c.phone ? '<a href="tel:' + E(c.phone.replace(/[^\d+]/g, '')) + '" onclick="event.stopPropagation()">' + E(c.phone) + '</a>' : '—') + '</span>'
      + '<span class="lqc-go"><button type="button" class="lql-vd" onclick="event.stopPropagation();LQC.openLead(' + i + ')">View Details</button></span></div>';
  }).join('');
  var html = '<div id="lqc-list" class="lqc-list' + (cfg.kind === 'order' ? ' is-orders' : '') + '">'
    + (tools ? '<div class="lqc-tools">' + tools + '<span class="lqc-count">' + items.length + ' shown</span></div>' : '')
    + head + (body || '<div class="lqc-empty">' + E(empty || 'Nothing to show for these filters.') + '</div>') + '</div>';
  if(old) old.remove();
  scroller.insertAdjacentHTML('beforebegin', html);
  el('lqc-list').__sig = sig;
}

var LQC = window.LQC = {};
LQC.openLead = function(i){
  var x = LQC.items && LQC.items[i]; if(!x) return;
  var cfg = CFG[view()];
  if(window.LQL && LQL.open) LQL.open(cfg.coll, x.id);
};
LQC.openOrder = function(id){ try{ openOrderDetail(id); }catch(e){} };
LQC.check = function(i, box){ var x = LQC.items && LQC.items[i]; if(x && x.chk){ if(x.chk.checked !== box.checked) x.chk.click(); } };
LQC.all = function(box){ if(LQC.headChk && LQC.headChk.checked !== box.checked) LQC.headChk.click(); setTimeout(render, 60); };
LQC.sort = function(i){ var th = LQC.sorters && LQC.sorters[+i]; if(th) th.click(); };
LQC.render = render;

var tmr = 0;
function tick(){ tmr = 0; try{ render(); }catch(e){ console.warn('[lq92]', e); } }
function observe(){
  var c = el('content'); if(!c || c.__lqcObs) return; c.__lqcObs = 1;
  try{ new MutationObserver(function(muts){
    for(var i = 0; i < muts.length; i++){ var t = muts[i].target; if(t && t.closest && t.closest('#lqc-list')) continue; if(!tmr) tmr = setTimeout(tick, 70); return; }
  }).observe(c, { childList:true, subtree:true, attributes:true, attributeFilter:['style','class'] }); }catch(e){}
  tick();
}
observe(); [600, 2000].forEach(function(ms){ setTimeout(observe, ms); });
document.addEventListener('change', function(ev){ if(ev.target && ev.target.type === 'checkbox' && !(ev.target.closest && ev.target.closest('#lqc-list'))) { if(!tmr) tmr = setTimeout(tick, 70); } }, true);
console.log('[lq v92] compact lists: Meta, IndiaMART, Enquiries, GeM, Orders');
})();
