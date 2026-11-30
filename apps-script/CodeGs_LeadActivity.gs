/* ==========================================================================
   LEAD ACTIVITY + AI LEAD REVIEW (v91, 30-11-2026)
   File list me SABSE NEECHE rakhein (CodeGs_AiUser.gs ke bhi baad).

   1. HAR BADLAAV KI HISTORY (server par, kisi bhi screen / device se)
      Enquiries, Meta (GeM bhi isi me), IndiaMART — web app ka har save
      aate hi purane record se milaya jaata hai. Jo field sach me badla
      (status, follow-up date, remark / note, owner, qty, product, value,
      qualification ...) uski EK nayi `activity` row banti hai:
        ts (server ka time), kaun (login wala user), kya se kya.
      Sirf JODA jaata hai — koi purani row / remark kabhi badla ya mitaya
      nahi jaata. Stale-write guard jo record rokta hai uska badlaav darj
      nahi hota (sg_decide_ wahi faisla deta hai). Apps Script ke imports
      (MetaAutoSyncV2, IndiaMartAutoSync) is tracking me nahi aate.

   2. `lead_history`  {coll, id} -> poori timeline (sirf us user ko jo ye lead
      CRM me dekh sakta hai — `_scope` wahi rule).
   3. `ai_lead_review` {coll, id} -> lead ki asli history se:
      kya galti hui, kaun se follow-up chhoote / late hue, remarks me kaunse
      mauke chhoote, kya alag karna chahiye tha, convert ho sakti thi ya
      nahi, aur aage ke liye sujhaav. Pehle pakke tathya (facts) server
      khud nikalta hai, AI sirf unhi par likhta hai.

   Band karna: LA_TRACK_ON = false (history likhna band), LA_ON = false (sab).
   Check: la_selfTest() — kuch nahi likhta.
   ========================================================================== */
var LA_ON = true;
var LA_TRACK_ON = true;
var LA_COLLS = ['enquiries', 'metaLeads', 'indiamartLeads'];
/* bookkeeping fields — inka badlaav history me nahi jaata */
var LA_SKIP = { id:1, updatedAt:1, updatedBy:1, syncRev:1, statusSyncedAt:1, srcRow:1, src_sig:1, importedFrom:1, createdAt:1,
  created_time_ist:1, respAt:1, respMins:1, respResult:1, respBy:1, stageChangedAt:1, statusUpdatedAt:1, statusBy:1, qualAskedAt:1,
  followUpAt:1, followUpBy:1, qualifiedAt:1, _cPhone:1, _cContact:1, history:1 };
var LA_STATUS = ['stage', 'status', 'lead_status'];      // ek hi "status" row
var LA_OWNER = ['owner', 'assigned_to'];                 // ek hi "assigned" row
var _LA_CTX = null;

function la_s_(v){ return v == null ? '' : String(v); }
function la_val_(v){
  if(v == null) return '';
  if(typeof v === 'object'){ try{ v = JSON.stringify(v); }catch(e){ v = String(v); } }
  v = String(v).replace(/\s+/g, ' ').trim();
  return v.length > 500 ? v.slice(0, 499) + '…' : v;
}
function la_same_(a, b){
  a = la_val_(a); b = la_val_(b);
  if(a === b) return true;
  if(a !== '' && b !== '' && !isNaN(+a) && !isNaN(+b) && +a === +b) return true;
  return false;
}
function la_name_(r){ return la_s_(r.name || r.full_name || r.sender_name || r.customer || r.company || r.id).slice(0, 120); }
function la_userName_(email){
  try{
    var C = CacheService.getScriptCache(), k = 'la_un_' + email, hit = C.get(k);
    if(hit) return hit;
    var rows = _readAll('users') || [], i;
    for(i = 0; i < rows.length; i++){ var b = _body(rows[i]); if(b && la_s_(b.email).toLowerCase() === email){ C.put(k, la_s_(b.name || email), 21600); return la_s_(b.name || email); } }
  }catch(e){}
  return email;
}
function la_actId_(){ return 'ACT-S-' + Date.now().toString(36).toUpperCase() + Math.random().toString(36).slice(2, 7).toUpperCase(); }

/* old vs new body -> activity rows (pure) */
function la_diff_(coll, cur, inc, by, byName, nowIso){
  var rows = [], recId = la_s_(inc.id != null ? inc.id : (cur && cur.id)), name = la_name_(inc.id != null ? inc : (cur || {}));
  var owner = la_s_(inc.owner || (cur && cur.owner) || '').toLowerCase();
  function row(field, from, to){
    rows.push({ id: la_actId_(), ts: nowIso, coll: coll, recId: recId, recName: name, field: field, from: la_val_(from), to: la_val_(to),
                remark: '', by: by, byName: byName, owner: owner, src: 'server', updatedAt: nowIso });
  }
  if(!cur){ row('created', '', la_s_(inc.stage || inc.status || inc.lead_status || 'New')); return rows; }
  var k, seen = {}, i;
  /* status (stage / status / lead_status ek saath) */
  for(i = 0; i < LA_STATUS.length; i++){
    k = LA_STATUS[i]; seen[k] = 1;
    if(inc[k] !== undefined && !la_same_(cur[k], inc[k])){ row('status', cur[k], inc[k]); break; }
  }
  for(i = 0; i < LA_STATUS.length; i++) seen[LA_STATUS[i]] = 1;
  /* owner (owner / assigned_to ek saath) */
  for(i = 0; i < LA_OWNER.length; i++){
    k = LA_OWNER[i];
    if(inc[k] !== undefined && !la_same_(cur[k], inc[k])){ row('assigned', cur.assigned_to || cur.owner, inc.assigned_to || inc.owner); break; }
  }
  for(i = 0; i < LA_OWNER.length; i++) seen[LA_OWNER[i]] = 1;
  for(k in inc){
    if(!Object.prototype.hasOwnProperty.call(inc, k) || seen[k] || LA_SKIP[k] || k.charAt(0) === '_') continue;
    if(inc[k] === undefined) continue;
    if(!la_same_(cur[k], inc[k])) row(k, cur[k], inc[k]);
  }
  return rows;
}

/* ---- capture: wraps the write path (web-app saves only) ---- */
function la_install_(){
  var done = [];
  if(typeof _route === 'function' && !_route.__la){
    var oRoute = _route;
    var wRoute = function(p){
      if(LA_ON && p && (p.action === 'lead_history' || p.action === 'ai_lead_review')){
        try{ return la_api_(p); }catch(eA){ return { ok: false, error: 'lead_error', hint: String(eA) }; }
      }
      var set = false;
      try{
        if(LA_ON && LA_TRACK_ON && p && (p.action === 'save' || p.action === 'saveMany') && LA_COLLS.indexOf(String(p.collection)) >= 0){
          var u = _verify(p.sid);
          if(u && u.email){
            _LA_CTX = { email: u.email, name: la_userName_(u.email), coll: String(p.collection), pre: null }; set = true;
            /* "before" snapshot OUTSIDE the save lock, from FastMode's read cache — the
               lock is never held longer than before. Read-only: if it is a moment old,
               only a history line can be less precise, never the data. */
            try{ var ex0 = _readAll(String(p.collection)) || [], m0 = {};
              for(var q = 0; q < ex0.length; q++){ var bq = _body(ex0[q]); var iq = la_s_(bq && bq.id != null ? bq.id : (ex0[q] && ex0[q].id)); if(iq) m0[iq] = bq; }
              _LA_CTX.pre = m0; }catch(eP){ _LA_CTX.pre = null; }
          }
        }
      }catch(e){}
      try{ return oRoute.apply(this, arguments); }
      finally{ if(set) _LA_CTX = null; }
    };
    wRoute.__la = true; wRoute.__orig = oRoute; _route = wRoute; done.push('_route');
  }
  if(typeof _upsertMany === 'function' && !_upsertMany.__la){
    var oMany = _upsertMany;
    var wMany = function(name, recs){
      var acts = [];
      try{
        if(_LA_CTX && LA_COLLS.indexOf(String(name)) >= 0 && recs && recs.length){
          var byId = (_LA_CTX.pre && _LA_CTX.coll === String(name)) ? _LA_CTX.pre : null, i;
          if(!byId){ byId = {}; var ex = _readAll(name) || [];
            for(i = 0; i < ex.length; i++){ var b0 = _body(ex[i]); var id0 = la_s_(b0 && b0.id != null ? b0.id : (ex[i] && ex[i].id)); if(id0) byId[id0] = b0; } }
          var nowIso = new Date().toISOString();
          for(i = 0; i < recs.length; i++){
            var r = recs[i]; if(!r) continue;
            var inc = _body(r) || {}, rid = la_s_(r.id != null ? r.id : inc.id), cur = rid ? byId[rid] : null;
            if(inc.id == null && rid) inc = (function(o){ var c = {}; for(var q in o) if(Object.prototype.hasOwnProperty.call(o, q)) c[q] = o[q]; c.id = rid; return c; })(inc);
            if(typeof sg_decide_ === 'function' && typeof SG_ON !== 'undefined' && SG_ON){
              var chk = inc; if(chk.updatedAt == null && r.updatedAt != null){ chk = JSON.parse(JSON.stringify(inc)); chk.updatedAt = r.updatedAt; }
              var d = sg_decide_(cur, chk); if(d.act !== 'write') continue;      /* stale / same: nothing is written, nothing logged */
            }
            if(!cur && recs.length > 25) continue;          /* bulk upload: no per-lead "created" line */
            acts = acts.concat(la_diff_(String(name), cur, inc, _LA_CTX.email, _LA_CTX.name, nowIso));
            if(acts.length >= 60){ acts = acts.slice(0, 60); break; }   /* keep one save short */
          }
        }
      }catch(eD){ Logger.log('LeadActivity diff ' + name + ': ' + eD); acts = []; }
      var res = oMany.apply(this, arguments);
      if(acts.length){
        /* batches of 10 -> FastMode writes only these rows, never the whole activity sheet */
        for(var c0 = 0; c0 < acts.length; c0 += 10){
          try{ oMany.call(this, 'activity', acts.slice(c0, c0 + 10).map(function(a){ return { id: a.id, updatedAt: a.ts, data: a }; })); }
          catch(eW){ Logger.log('LeadActivity write: ' + eW); }
        }
      }
      return res;
    };
    wMany.__la = true; wMany.__orig = oMany; _upsertMany = wMany; done.push('_upsertMany');
  }
  return done;
}
(function(){ try{ la_install_(); }catch(e){ Logger.log('LeadActivity install fail: ' + e); } })();

/* ---- access: the user must be able to see the lead in the CRM ---- */
function la_lead_(u, coll, id){
  if(LA_COLLS.indexOf(coll) < 0) return null;
  var rows = _scope(coll, _readAll(coll) || [], u) || [], i;
  for(i = 0; i < rows.length; i++){ var b = _body(rows[i]); if(b && la_s_(b.id != null ? b.id : rows[i].id) === la_s_(id)) return b; }
  return null;
}
function la_rows_(coll, id){
  var all = _readAll('activity') || [], out = [], i;
  for(i = 0; i < all.length; i++){
    var a = _body(all[i]); if(!a) continue;
    if(la_s_(a.recId) === la_s_(id) && (!a.coll || a.coll === coll)) out.push(a);
  }
  /* the same status / owner change can be logged twice (screen + server): keep the one with the remark */
  out.sort(function(x, y){ return la_s_(x.ts).localeCompare(la_s_(y.ts)); });
  var keep = [];
  for(i = 0; i < out.length; i++){
    var r = out[i];
    if(r.src === 'server' && (r.field === 'status' || r.field === 'assigned' || r.field === 'created')){
      var dup = false;
      for(var j = 0; j < out.length; j++){
        var o = out[j]; if(o === r || o.src === 'server') continue;
        var f = (o.field === 'stage') ? 'status' : o.field;
        if(f === r.field && la_key_(o.to) === la_key_(r.to) && Math.abs(Date.parse(o.ts) - Date.parse(r.ts)) < 10 * 60000){ dup = true; break; }
      }
      if(dup) continue;
    }
    keep.push(r);
  }
  return keep;
}

/* QUOTATION_SENT == Quotation Sent == quotation-sent (for comparing status values) */
function la_key_(v){ return la_s_(v).toLowerCase().replace(/[\s_\-]+/g, ' ').trim(); }

/* ---- facts from the real history (pure, no AI) ---- */
function la_ms_(v){ if(!v) return 0; if(Object.prototype.toString.call(v) === '[object Date]') return v.getTime(); var t = Date.parse(v); if(!isNaN(t)) return t;
  var m = String(v).match(/^(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{4})(?:[ T](\d{1,2}):(\d{2})(?::(\d{2}))?)?/);
  if(m) return Date.UTC(+m[3], +m[2] - 1, +m[1], +(m[4] || 0) - 5, +(m[5] || 0) - 30, +(m[6] || 0));
  return 0; }
function la_facts_(lead, rows, nowMs){
  var DAY = 864e5, created = la_ms_(lead.query_time || lead.created_time_ist || lead.createdAt || lead.date) || (rows[0] ? la_ms_(rows[0].ts) : 0);
  var status = la_s_(lead.lead_status || lead.stage || lead.status || 'New');   /* lead_status = CRM status for IndiaMART / Meta */
  var acts = rows.filter(function(r){ return r.field !== 'created'; });
  var firstMs = 0, i;
  for(i = 0; i < acts.length; i++){ if(acts[i].field !== 'assigned'){ firstMs = la_ms_(acts[i].ts); break; } }
  var respMin = lead.respMins !== undefined && lead.respMins !== '' ? Number(lead.respMins) : (firstMs && created ? Math.round((firstMs - created) / 60000) : null);
  var path = [], remarks = [], fu = [], gaps = [], lastMs = created, owners = 0;
  acts.forEach(function(r){
    var t = la_ms_(r.ts);
    if(lastMs && t - lastMs > 3 * DAY) gaps.push({ from: new Date(lastMs).toISOString(), to: r.ts, days: Math.round((t - lastMs) / DAY) });
    lastMs = Math.max(lastMs, t);
    if(r.field === 'status' || r.field === 'stage') path.push({ at: r.ts, from: r.from, to: r.to, by: r.byName || r.by, remark: r.remark || '' });
    if(r.field === 'assigned') owners++;
    if(r.remark) remarks.push({ at: r.ts, by: r.byName || r.by, text: la_val_(r.remark) });
    if(/note|remark|discussion|followUpNote/i.test(r.field) && r.to) remarks.push({ at: r.ts, by: r.byName || r.by, text: la_val_(r.to) });
    if(r.field === 'followUpDate' && r.to) fu.push({ setAt: r.ts, due: r.to, by: r.byName || r.by });
    if(r.field === 'update' && /follow/i.test(la_s_(r.to) + la_s_(r.remark))) fu.push({ setAt: r.ts, due: '', by: r.byName || r.by, note: la_val_(r.remark) });
  });
  if(lead.followUpDate && !fu.some(function(f){ return la_s_(f.due) === la_s_(lead.followUpDate); })) fu.push({ setAt: '', due: la_s_(lead.followUpDate), by: '' });
  /* was each follow-up honoured? the next activity must come on/before the due day */
  var missed = [];
  fu.forEach(function(f){
    var due = la_ms_(f.due); if(!due) return;
    var dueEnd = due + DAY, next = 0;
    for(var j = 0; j < acts.length; j++){ var t = la_ms_(acts[j].ts); if(t >= la_ms_(f.setAt || 0) + 60000 && t > due - DAY){ next = t; break; } }
    if(!next && dueEnd < nowMs) missed.push({ due: f.due, status: 'missed — no activity since', daysLate: Math.round((nowMs - dueEnd) / DAY) });
    else if(next && next > dueEnd) missed.push({ due: f.due, status: 'late', daysLate: Math.round((next - dueEnd) / DAY) });
  });
  var open = !/won|lost|not[ _]qualified|converted|closed/i.test(status);
  return {
    status: status, open: open, source: la_s_(lead.source || lead.platform || ''), product: la_s_(lead.product || lead.subject || ''), qty: la_s_(lead.qty || lead.quantity || lead.qualQty || ''),
    value: la_s_(lead.value || ''), createdAt: created ? new Date(created).toISOString() : '', ageDays: created ? Math.round((nowMs - created) / DAY) : null,
    firstResponseMinutes: respMin, activities: acts.length, statusChanges: path.length, ownerChanges: owners, remarksCount: remarks.length,
    lastActivityAt: lastMs ? new Date(lastMs).toISOString() : '', daysSinceLastActivity: lastMs ? Math.round((nowMs - lastMs) / DAY) : null,
    followUps: fu.length, followUpsMissedOrLate: missed, longGaps: gaps.slice(0, 8), statusPath: path.slice(-25), remarks: remarks.slice(-25),
    currentFollowUp: la_s_(lead.followUpDate || ''), currentNote: la_val_(lead.note || lead.followUpNote || lead.discussion || '')
  };
}

/* ---- the two API actions ---- */
function la_api_(p){
  var u = null; try{ u = _verify(p.sid); }catch(e){ u = null; }
  if(!u) return { ok: false, error: 'unauthorized' };
  var coll = la_s_(p.coll), id = la_s_(p.id);
  var lead = la_lead_(u, coll, id);
  if(!lead) return { ok: false, error: 'not_found', hint: 'This lead is not in your data' };
  var rows = la_rows_(coll, id);
  if(p.action === 'lead_history'){
    return { ok: true, coll: coll, id: id, lead: { id: id, name: la_name_(lead), status: la_s_(lead.lead_status || lead.stage || lead.status), owner: la_s_(lead.owner) },
             rows: rows.map(function(r){ return { id: r.id, ts: r.ts, field: r.field, from: r.from, to: r.to, remark: r.remark || '', by: r.by, byName: r.byName || '', src: r.src || 'app', hrs: r.hrs, sla: r.sla, late: r.late }; }),
             facts: la_facts_(lead, rows, Date.now()) };
  }
  /* ai_lead_review */
  var facts = la_facts_(lead, rows, Date.now());
  var key = 'la_rev_' + coll + '_' + id + '_' + rows.length + '_' + facts.status;
  var C = CacheService.getScriptCache();
  if(!p.force){ try{ var hit = C.get(key); if(hit) return JSON.parse(hit); }catch(eC){} }
  if(typeof ai_gemini_ !== 'function') return { ok: true, facts: facts, ai: null, aiError: 'AI is not installed' };
  if(typeof aia_userCount_ === 'function' && typeof AIA_USER_CAP !== 'undefined' && aia_userCount_(u.email, 0) >= AIA_USER_CAP) return { ok: true, facts: facts, ai: null, aiError: 'Your AI limit for today is used up' };
  var timeline = rows.slice(-90).map(function(r){ return { at: r.ts, by: r.byName || r.by, field: r.field, from: la_val_(r.from).slice(0, 160), to: la_val_(r.to).slice(0, 160), remark: la_val_(r.remark).slice(0, 300) }; });
  var biz = (typeof AI_BIZ === 'string') ? AI_BIZ : 'Oakcraft (India) sells office / institutional furniture.';
  var sys = biz + '\nYou are a strict, fair sales coach reviewing how ONE lead was handled. Use ONLY the FACTS and TIMELINE given. '
    + 'Every point must cite a real date or entry from them (e.g. "follow-up due 12/11 was done 15/11"). If the history is too thin to judge, say so plainly. '
    + 'Do not invent calls, prices or customer replies. Times are ISO (UTC); India is UTC+5:30. Plain English, short sentences.\n'
    + 'Return ONLY JSON: {"summary": max 240 chars, "conversionChance": "likely" | "possible" | "unlikely" | "unknown", '
    + '"couldHaveConverted": max 220 chars (would avoiding the mistakes likely have changed the outcome, and why), '
    + '"mistakes": [max 5 strings], "missedFollowUps": [max 5 strings], "missedOpportunities": [max 5 strings, from the remarks / requirement], '
    + '"doDifferently": [max 5 strings], "recommendations": [3-5 strings, concrete next steps for this lead or similar leads], "nextBestAction": max 160 chars}';
  var r = ai_gemini_('lead_review', sys, 'FACTS:\n' + JSON.stringify(facts) + '\n\nTIMELINE (oldest first):\n' + JSON.stringify(timeline), { json: true, maxTokens: 1500, fast: true });
  if(typeof aia_userCount_ === 'function') aia_userCount_(u.email, 1);
  if(!r || !r.ok) return { ok: true, facts: facts, ai: null, aiError: (r && (r.hint || r.error)) || 'AI error' };
  var j = r.json || {};
  function arr(v, n){ return (Object.prototype.toString.call(v) === '[object Array]' ? v : []).map(function(s){ return la_val_(s).slice(0, 300); }).filter(function(s){ return !!s; }).slice(0, n); }
  var ai = { summary: la_val_(j.summary).slice(0, 300), conversionChance: /^(likely|possible|unlikely|unknown)$/.test(j.conversionChance) ? j.conversionChance : 'unknown',
             couldHaveConverted: la_val_(j.couldHaveConverted).slice(0, 300), mistakes: arr(j.mistakes, 5), missedFollowUps: arr(j.missedFollowUps, 5),
             missedOpportunities: arr(j.missedOpportunities, 5), doDifferently: arr(j.doDifferently, 5), recommendations: arr(j.recommendations, 5),
             nextBestAction: la_val_(j.nextBestAction).slice(0, 200), model: r.model, at: new Date().toISOString() };
  var out = { ok: true, facts: facts, ai: ai };
  try{ C.put(key, JSON.stringify(out), 21600); }catch(eP){}
  return out;
}

/* ---- editor check: pure diff tests + a real lead's history; writes nothing ---- */
function la_selfTest(){
  var out = [], ok = 0, bad = 0;
  function t(n, c, info){ if(c) ok++; else bad++; out.push((c ? 'PASS ' : 'FAIL ') + n + (info ? ' — ' + info : '')); }
  t('_route wrapped', !!(_route && _route.__la)); t('_upsertMany wrapped', !!(_upsertMany && _upsertMany.__la));
  var now = new Date().toISOString();
  var d1 = la_diff_('indiamartLeads', { id: 'X', status: 'New', stage: 'New', lead_status: 'New', note: 'a', followUpDate: '' },
                    { id: 'X', status: 'Contacted', stage: 'Contacted', lead_status: 'Contacted', note: 'called, wants price', followUpDate: '2026-12-02', updatedAt: now }, 'a@b', 'A', now);
  t('status in 3 fields -> one status row', d1.filter(function(r){ return r.field === 'status'; }).length === 1);
  t('note and follow-up date recorded', d1.some(function(r){ return r.field === 'note' && r.to === 'called, wants price'; }) && d1.some(function(r){ return r.field === 'followUpDate'; }));
  t('bookkeeping fields ignored', !d1.some(function(r){ return r.field === 'updatedAt'; }));
  t('new lead -> created row', la_diff_('metaLeads', null, { id: 'Y', stage: 'New' }, 'a@b', 'A', now)[0].field === 'created');
  t('unchanged record -> no rows', la_diff_('enquiries', { id: 'Z', stage: 'New', qty: 5 }, { id: 'Z', stage: 'New', qty: '5' }, 'a@b', 'A', now).length === 0);
  try{
    var users = (_readAll('users') || []).map(function(r){ return _body(r); }).filter(function(x){ return x && x.email && !/admin|owner/i.test(la_s_(x.role)); });
    var u = users[0] ? { email: la_s_(users[0].email).toLowerCase(), role: la_s_(users[0].role || 'Sales Executive'), isAdmin: false } : null;
    if(u){
      var mine = (_scope('indiamartLeads', _readAll('indiamartLeads') || [], u) || []).map(_body).filter(function(b){ return b && b.owner === u.email; });
      if(mine.length){
        var sid = _issue(u.email, u.role);
        var h = _route({ action: 'lead_history', sid: sid, coll: 'indiamartLeads', id: mine[0].id }, 'POST');
        t('history of own lead for ' + u.email, h && h.ok && h.rows, h && h.rows ? h.rows.length + ' entries, ' + (h.facts ? h.facts.activities : 0) + ' activities' : JSON.stringify(h).slice(0, 120));
        var all = (_readAll('indiamartLeads') || []).map(_body).filter(function(b){ return b && b.owner && b.owner !== u.email; });
        if(all.length){ var x = _route({ action: 'lead_history', sid: sid, coll: 'indiamartLeads', id: all[0].id }, 'POST'); t('another user\'s lead is refused', x && x.ok === false && x.error === 'not_found'); }
      }
    }
  }catch(eT){ t('live history test ran', false, String(eT)); }
  /* cost of the extra read the tracker does on every lead save (direct sheet read, like during a save) */
  LA_COLLS.forEach(function(c){
    var hadFresh = (typeof _FM_FRESH !== 'undefined');
    if(hadFresh) _FM_FRESH++;
    var t0 = Date.now(), n = 0;
    try{ n = (_readAll(c) || []).length; }catch(eR){}
    if(hadFresh) _FM_FRESH--;
    var t1 = Date.now(); try{ _readAll(c); }catch(eR2){}
    out.push('INFO ' + c + ': ' + n + ' rows — sheet read ' + (t1 - t0) + ' ms, cached read (used for the snapshot, outside the lock) ' + (Date.now() - t1) + ' ms');
  });
  out.push(ok + ' passed, ' + bad + ' failed');
  Logger.log(out.join('\n'));
  return out.join('\n');
}
