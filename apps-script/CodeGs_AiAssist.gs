/* ==========================================================================
   LEVQORA AI ASSIST (v90, 30-11-2026)  —  file list me SABSE NEECHE rakhein
   (CodeGs_AiCore.gs, CodeGs_AiGemini.gs aur CodeGs_AiAdvanced.gs ke baad).

   Ek naya action `ai_assist` — har logged-in user ke liye (sirf admin nahi):
     task 'draft'  -> WhatsApp / e-mail message ka draft (order update,
                      payment reminder, dispatch info, delay, thank you,
                      lead follow-up)
     task 'brief'  -> "My Day" — aaj ka plan, user ki apni task list se
   Sirf text wapas aata hai. CRM ka koi data na padha jaata hai na badla
   jaata hai: context wahi hai jo user ki screen par pehle se hai (app
   bhejta hai). Kuch bhi apne aap send nahi hota.

   Limits: Informatics Analytics wali Gemini key, AI on/off switch aur daily
   call cap (Settings) yahan bhi lagte hain. Upar se har user ke liye
   AIA_USER_CAP calls / din.

   Band karna ho: AIA_ON = false. App tab bhi template draft dikhata hai.
   ========================================================================== */
var AIA_ON = true;
var AIA_USER_CAP = 40;          // per user, per day
var AIA_MAX_CTX = 4000;         // characters of context accepted

function aia_day_(){ return Utilities.formatDate(new Date(), Session.getScriptTimeZone() || 'Asia/Kolkata', 'yyyyMMdd'); }
function aia_userCount_(email, add){
  var c = CacheService.getScriptCache(), k = 'AIA_' + aia_day_() + '_' + String(email || '').toLowerCase().replace(/[^a-z0-9]/g, '_');
  var n = Number(c.get(k) || 0);
  if(add){ n += add; c.put(k, String(n), 21600); }
  return n;
}
function aia_cut_(s, n){ s = String(s == null ? '' : s); return s.length > n ? s.slice(0, n) : s; }

var AIA_PURPOSE = {
  update:   'a short, polite order status update',
  payment:  'a polite payment reminder for the pending amount',
  dispatch: 'a message that the order has been dispatched (tracking details to follow if missing)',
  delay:    'an honest apology for a delay, promising a confirmed new date today',
  thanks:   'a thank-you after delivery that invites the next requirement or a referral',
  followup: 'a friendly follow-up on the customer\'s furniture requirement asking for a short call'
};

function aia_route_(p){
  if(!AIA_ON) return { ok: false, error: 'ai_off' };
  var u = null;
  try{ u = _verify(p.sid); }catch(e){ u = null; }
  if(!u) return { ok: false, error: 'unauthorized' };
  if(aia_userCount_(u.email, 0) >= AIA_USER_CAP) return { ok: false, error: 'user_cap', hint: 'Daily AI limit for this user reached' };
  if(typeof ai_gemini_ !== 'function') return { ok: false, error: 'gemini_file_missing' };

  var task = String(p.task || ''), ctx = aia_cut_(p.context, AIA_MAX_CTX), lang = String(p.lang || 'english').toLowerCase();
  var biz = (typeof AI_BIZ === 'string') ? AI_BIZ : 'Oakcraft (India) sells office / institutional furniture.';
  var langRule = lang === 'hinglish'
    ? 'Write in natural Hinglish (Hindi words in Roman script mixed with simple English), the way Indian sales teams write on WhatsApp.'
    : 'Write in simple, warm Indian business English.';
  var sys, user, r;

  if(task === 'draft'){
    var purpose = AIA_PURPOSE[String(p.purpose || '')] || AIA_PURPOSE.update;
    sys = 'You write customer messages for the sales team of ' + biz + ' ' + langRule
        + ' Rules: use ONLY facts from the context; never invent prices, dates, discounts or tracking numbers; '
        + 'no markdown, no emojis except at most one; greet the contact person by first name if known; '
        + 'keep it under 90 words; end with the salesperson\'s name and "OakCraft". Return only the message text.';
    user = 'Write ' + purpose + ' for ' + (p.channel === 'email' ? 'e-mail' : 'WhatsApp') + '.\n\nContext:\n' + ctx;
    r = ai_gemini_('assist_draft', sys, user, { fast: true, maxTokens: 600 });
  } else if(task === 'brief'){
    sys = 'You are a sales coach for ' + biz + ' Turn the salesperson\'s ranked task list into today\'s plan. '
        + langRule + ' Rules: plain text only (no markdown symbols like ** or #); at most 7 numbered lines; '
        + 'group calls together, put overdue items and high-risk orders first, name the customer in each line, '
        + 'add one short tip at the end. Use only the tasks given.';
    user = ctx;
    r = ai_gemini_('assist_brief', sys, user, { fast: true, maxTokens: 700 });
  } else {
    return { ok: false, error: 'bad_task' };
  }

  aia_userCount_(u.email, 1);
  if(!r || !r.ok) return r || { ok: false, error: 'ai_error' };
  var text = String(r.text || '').replace(/\*\*/g, '').replace(/^#+\s*/gm, '').trim();
  return { ok: true, text: text, model: r.model };
}

/* ai_route_ (CodeGs_AiCore.gs) sirf admin ko aage jaane deta hai, isliye
   `ai_assist` ko usse PEHLE pakad lete hain. Baaki sab ai_* actions waise hi. */
(function(){ try{ aia_install_(); }catch(e){ Logger.log('AI assist install fail: ' + e); } })();
function aia_install_(){
  if(typeof ai_route_ !== 'function' || ai_route_.__aia) return false;
  var orig = ai_route_;
  var w = function(p){
    if(p && p.action === 'ai_assist'){
      try{ return aia_route_(p); }catch(e){ return { ok: false, error: 'ai_error', hint: String(e) }; }
    }
    return orig.apply(this, arguments);
  };
  w.__aia = true;
  ai_route_ = w;
  return true;
}

/* Editor se chalayein: kuch nahi likhta, sirf check karta hai. */
function aia_selfTest(){
  var out = [];
  out.push('ai_route_ wrapped: ' + !!(typeof ai_route_ === 'function' && ai_route_.__aia));
  out.push('ai_gemini_ present: ' + (typeof ai_gemini_ === 'function'));
  out.push('_verify present: ' + (typeof _verify === 'function'));
  out.push('no session -> ' + JSON.stringify(ai_route_({ action: 'ai_assist', task: 'draft' })));
  out.push('purposes: ' + Object.keys(AIA_PURPOSE).join(', '));
  Logger.log(out.join('\n'));
  return out.join('\n');
}
