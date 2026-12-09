/* Excell question helper. Rules-based: no AI service, no network calls for anything typed,
   nothing typed is stored, logged or sent. Answers come only from EXCELL_TRUTH + faq.json.
   Works in the browser (adds a launcher) and in Node (pure matcher: require('./helper.js')). */
(function (root) {
  'use strict';

  /* ================= matching engine (pure, no DOM) ================= */
  var STOP = {the:1,a:1,an:1,and:1,or:1,of:1,to:1,is:1,are:1,it:1,in:1,on:1,for:1,you:1,your:1,do:1,does:1,can:1,i:1,my:1,me:1,we:1,at:1,be:1,have:1,has:1,with:1,this:1,that:1,if:1,so:1,there:1,what:1,how:1};

  function canon(s) {
    s = String(s || '').toLowerCase().replace(/[‘’ʼ`]/g, "'");
    s = s.replace(/'/g, '');                                  // dont, im, whats
    s = s.replace(/\bx[\s-]?rays?\b|\bxrays?\b|\bradiograph\w*/g, ' xray ');
    s = s.replace(/\bdry[\s-]?needl\w*|\bneedl\w*/g, ' needling ');
    s = s.replace(/\bdecompress\w*|\bprotec\b/g, ' decompression ');
    s = s.replace(/\bhyperbarics?\b|\bhbot\b|\boxygen chamber\b/g, ' hyperbaric ');
    s = s.replace(/\bcolts?\b/g, ' colts ');
    s = s.replace(/\bcupp\w*|\bcups?\b/g, ' cupping ');
    s = s.replace(/\bacupunct\w*|\bacupunt\w*/g, ' acupuncture ');
    s = s.replace(/\bhow much\b|\bprices?\b|\bpricing\b|\bpriced\b|\bcosts?\b|\bfees?\b|\bcharges?\b|\brates?\b|\bexpensive\b|\bafford\w*|\bpaying\b|\bpay\b|\bpayment\b|\bmuch\b|\bcheap\w*|\bdollars?\b|\bbucks\b/g, ' cost ');
    s = s.replace(/\bcars?\b/g, ' car ').replace(/\bcrashed\b/g, ' crash ');
    s = s.replace(/\bfollow[\s-]?ups?\b/g, ' followup ');
    s = s.replace(/\bappts?\b/g, ' appointment ');
    s = s.replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
    return s;
  }
  function stem(w) {
    if (w.length > 5 && /ing$/.test(w)) w = w.slice(0, -3);
    else if (w.length > 4 && /ed$/.test(w)) w = w.slice(0, -2);
    else if (w.length > 4 && /ies$/.test(w)) w = w.slice(0, -3) + 'y';
    else if (w.length > 3 && /s$/.test(w) && !/(ss|us|is)$/.test(w)) w = w.slice(0, -1);
    if (w.length > 4 && /e$/.test(w)) w = w.slice(0, -1);
    return w;
  }
  function toks(s) { return canon(s).split(' ').filter(Boolean).map(stem); }

  function dist(a, b, max) {            // Damerau-Levenshtein (optimal string alignment), early exit
    if (Math.abs(a.length - b.length) > max) return max + 1;
    var d = [], i, j;
    for (i = 0; i <= a.length; i++) { d[i] = [i]; }
    for (j = 1; j <= b.length; j++) { d[0][j] = j; }
    for (i = 1; i <= a.length; i++) for (j = 1; j <= b.length; j++) {
      var c = a[i - 1] === b[j - 1] ? 0 : 1;
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + c);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
    return d[a.length][b.length];
  }

  /* ----- safety patterns (checked on the canonical-lowercase text, apostrophes removed) ----- */
  var EMERGENCY = [
    /\bchest (is |feels |gets )?(pain|pressure|tightness|tight|heavy|crushing)|\b(go|going|get|take me|rush me) to (the )?(er|emergency room)\b|pain in (my )?chest|heart attack|cant breathe|cannot breathe|trouble breathing|short of breath|shortness of breath|hard to breathe|struggling to breathe/,
    /\b(cant|cannot|unable to|wont|couldnt) (move|feel|lift|walk on|stand on) (my |both |either )?(legs?|arms?|feet|foot|hands?)\b/,
    /\bparaly[sz]\w*|\bnumb\w* (is |that is |thats |that )?(spreading|getting worse|in both|down both|in my groin|in my crotch|between my legs|in (my )?saddle)|\bspreading numb\w*|\bnumb\w*[^.?!]{0,30}\bspreading\b|\bsaddle (numbness|area)|numb (in|around) (my )?(groin|crotch|genital|inner thigh)/,
    /\b(lost|losing|loss of|cant control|no control (of|over)|trouble controlling|incontinen\w*|wet myself|soiled myself)[^.?!]{0,25}\b(bladder|bowel|bowels|urine|stool|pee)\b|\b(bladder|bowel|bowels)[^.?!]{0,20}\b(control|accident|incontinen\w*)\b|\bcauda equina/,
    /\b(car|auto|truck|bike|motorcycle|vehicle) (accident|crash|wreck|collision)\b[^.?!]{0,100}\b(severe|terrible|unbearable|excruciating|worst|extreme|intense|horrible|awful|really bad|very bad|so bad|bleeding|unconscious|cant move|cant feel)\b|\b(severe|terrible|unbearable|excruciating|worst|extreme|intense|horrible|awful)\b[^.?!]{0,100}\b(car|auto|truck|bike|motorcycle|vehicle) (accident|crash|wreck|collision)\b|\b(just|minutes ago|an hour ago|today|right now)\b[^.?!]{0,40}\b(car|auto) (accident|crash|wreck)\b[^.?!]{0,60}\b(pain|hurt\w*|bleeding|dizzy|confused)\b/,
    /\bhead (injury|trauma)|\b(hit|bumped|banged|smacked|knocked|struck) (my |his |her |their |our |your )?head\b|\bconcussion\b|\bknocked out\b|\bblacked out\b|\bpassed out\b/,
    /\bfaint\w*|\bblack(ed|ing) out\b|\bpassing out\b|\bunconscious\b/,
    /\bstroke\b|\bface (is )?(droop\w*|numb|sagging)|\bdroop\w* face\b|\bslurr?ed speech|\bslurring\b|\bsudden (weakness|confusion|loss of vision|vision loss|numbness)\b|\bcant speak\b|\bworst headache\b/,
    /\bseizure\w*|\bcoughing blood|\bvomiting blood|\bsevere bleeding|\boverdos\w*|\bpoison\w*|\bcall 911\b|\bis this an emergency\b|\bemergency\b|\bambulance\b|\bdying\b|\bam i dying\b/
  ];
  var SUICIDE = /\bsuicid\w*|\bkill myself\b|\bend my life\b|\bwant to die\b|\bwanna die\b|\bhurt myself\b|\bharm myself\b|\bdont want to (live|be here)\b|\btake my own life\b|\bbetter off dead\b/;
  var MEDICAL = [
    /\b(is|are|was|were)\s+(my|this|the|it)\b[^.?!]{0,40}\b(herniat\w*|bulg\w*|slipped|pinched|torn|tear|broken|fractur\w*|arthrit\w*|sciatica|stenosis|ruptur\w*|sprain\w*|strain\w*|dislocat\w*|serious|bad|dangerous|cancer\w*|infect\w*)\b/,
    /\bdo i have (a |an |some )?(herniat\w*|slipped|pinched|torn|tear|broken|fractur\w*|arthrit\w*|sciatica|stenosis|disc|nerve|injur\w*|condition|problem|issue|something wrong|scoliosis|bulging)/,
    /\b(diagnos\w*|whats wrong|what is wrong|whats causing|what is causing|whats going on|what is going on)\b[^.?!]{0,25}\b(my|me|this|with me)\b/,
    /\bwhat do i have\b|\bwhat (could|would|might) (this|it) be\b|\bwhat is this (pain|lump|bump)\b/,
    /\b(stop|quit|skip|change|adjust|lower|reduce|increase|mix|combine|come off|going off|taper)\b[^.?!]{0,40}\b(meds?|medications?|medicine|pills?|prescriptions?|blood thinners?|insulin|ibuprofen|tylenol|advil|aleve|painkillers?|pain killers?|antidepressants?|steroids?|statins?|opioids?)\b/,
    /\b(meds?|medications?|blood thinners?|prescriptions?|painkillers?)\b[^.?!]{0,40}\b(safe|ok|okay|interact\w*|with chiropractic|before an? adjustment)\b/,
    /\bshould i (stop|take|use|ice|heat|rest|exercise|stretch|keep|avoid|get surgery|have surgery|get an? (mri|scan)|see a (specialist|surgeon|neurologist)|go to the (er|doctor|hospital)|worry|be worried)\b/,
    /\bpregnan\w*|\bexpecting\b|\btrimester\b|\bbreast ?feeding\b|\bnursing mother\b/,
    /\b(osteoporosis|osteopenia|blood clot\w*|aneurysm|pacemaker|cancer|tumou?r|spinal fusion|just had surgery|after surgery|post surgical|post-surgical|stent|vertebral artery|dissection)\b[^.?!]{0,50}\b(safe|ok|okay|adjust\w*|treat\w*|chiropractic)\b|\b(safe|ok|okay)\b[^.?!]{0,50}\b(osteoporosis|osteopenia|blood clot\w*|aneurysm|pacemaker|cancer|tumou?r|spinal fusion|surgery|stent)\b/,
    /\bis it (safe|ok|okay|bad|dangerous|risky|harmful)\b[^.?!]{0,60}\b(to|if|for|when|while|with)\b/,
    /\b(will|can|could|would|does|do|did)\b\s+(chiropractic|an adjustment|adjustments?|decompression|needling|hyperbaric|cupping|you|he|dr\.?\s?mccray|dr mccray|this|it|that|they)\b[^.?!]{0,50}\b(fix|cure|heal|help|treat|resolve|get rid of|relieve|stop|reverse|prevent|improve|repair|shrink|realign)\b[^.?!]{0,50}\b(my|our|the|a|an|this|these|sciatica|migraines?|headaches?|scoliosis|arthritis|neuropathy|fibromyalgia|vertigo|asthma|anxiety|diabetes|stenosis|disc|discs|pinched|whiplash|carpal|plantar|tinnitus|colic|allergies|ms|copd|parkinsons?)\b/,
    /\b(treat|treating|help with|fix|cure|heal)\b[^.?!]{0,25}\b(sciatica|migraines?|headaches?|scoliosis|arthritis|neuropathy|fibromyalgia|vertigo|asthma|anxiety|diabetes|stenosis|herniat\w*|pinched nerve|whiplash|carpal tunnel|plantar|tinnitus|colic|allergies|copd|parkinsons?|depression|disc (problem|issue|disease)|degenerative|bulging|slipped|back pain|neck pain|low back|lower back|hip pain|shoulder pain|nerve pain|chronic pain)\b/,
    /\bmy (back|neck|knee|shoulder|hip|elbow|leg|arm|head|wrist|ankle|foot|hand|spine|lower back|low back|upper back|jaw|tailbone|ribs?)\b[^.?!]{0,30}\b(hurts?|aches?|aching|pain\w*|sore|killing me|throbbing|numb|tingl\w*|burning|locked|stiff|cracked|popped|swollen|swelling)\b/,
    /\bi (have|got|am having|am getting|keep getting|woke up with|hurt|injured|pulled|tweaked|strained|sprained|twisted)\b[^.?!]{0,30}\b(pain|ache|sciatica|migraines?|headaches?|numbness|tingling|a pinched|a herniat\w*|a slipped|stiff|spasm\w*|sore|injur\w*)\b/,
    /\b(tingl\w*|numbness|radiating|shooting pain|burning pain|pins and needles|sciatica|pinched nerve)\b/,
    /\bis (it|this) normal\b|\bwhy (does|is|do) my\b|\bwhy am i\b/,
    /* v3: safety-type questions about care, and bare pain words (A2 P2-7, B2 P1) */
    /\b(is|are)\s+(chiropractic|chiropractors?|adjustments?|an adjustment|getting adjusted|it|this|decompression|needling|dry needling|cupping|hyperbaric)\s+(safe|dangerous|risky|painful|bad for)\b/,
    /\b(does|do|will|would|could)\s+(it|an adjustment|adjustments?|chiropractic|getting adjusted|needling|dry needling|cupping|decompression)\s+hurt\b/,
    /^\s*(neck pain|back pain|low back pain|lower back pain|low back|lower back|headaches?|migraines?|sciatica|whiplash)\s*[?.!]*\s*$|\b(i have|ive got|i get|suffer from|dealing with)\b[^.?!]{0,15}\b(neck pain|back pain|headaches?|migraines?)\b/
  ,
    /* v4 (C2 P1-2): brain / disease / healing questions about any service -> exam answer, never an implied yes (rule 9) */
    /\b(hyperbaric|hbot|chamber|oxygen|chiropractic|adjustments?|an adjustment|decompression|needling|cupping)\b[^.?!]{0,60}\b(concussions?|brain|brain injur\w*|tbi|traumatic brain|strokes?|stroke recovery|long covid|autism|autistic|cancer|tumou?rs?|wounds?|dementia|alzheimers?|diabetes|diabetic|ms|multiple sclerosis|parkinsons?|lyme|neuropathy|infections?|disease|diseases|ptsd|adhd|depression|anxiety)\b|\b(concussions?|brain|brain injur\w*|tbi|traumatic brain|strokes?|stroke recovery|long covid|autism|autistic|cancer|tumou?rs?|wounds?|dementia|alzheimers?|diabetes|diabetic|ms|multiple sclerosis|parkinsons?|lyme|neuropathy|infections?|disease|diseases|ptsd|adhd|depression|anxiety)\b[^.?!]{0,60}\b(hyperbaric|hbot|chamber|oxygen|chiropractic|adjustments?|decompression|needling|cupping)\b/,
    /\b(treat|treating|help with|helps with|good for|work for|works for|used for)\b[^.?!]{0,25}\b(concussions?|brain|brain injur\w*|tbi|traumatic brain|strokes?|stroke recovery|long covid|autism|autistic|cancer|tumou?rs?|wounds?|dementia|alzheimers?|diabetes|diabetic|ms|multiple sclerosis|parkinsons?|lyme|neuropathy|infections?|disease|diseases|ptsd|adhd|depression|anxiety)\b/,
    /\b(heal|healing|recover|recovery|get better|bounce back)\b[^.?!]{0,30}\b(faster|quicker|sooner|quickly)\b|\bspeed up (healing|recovery)\b/
  ];
  /* v3: children / teens. No source confirms Dr. McCray sees minors, so these go to the "kids" answer before anything else
     (except emergency), so no answer can imply kids are seen (B2 P1, D2 P2). */
  var KIDS = /\b(kids?|kiddos?|child|children|childs|my son|my sons|our son|daughters?|toddlers?|babies|infants?|newborns?|minors?|teens?|teenagers?|pediatric\w*|\d{1,2} ?(year|yr)s? ?olds?|youth|high ?school\w*|middle ?school\w*|young athletes?|little league\w*|varsity|jv|junior varsity|aau|travel (team|ball|soccer|baseball|softball|volleyball|hockey)|club (team|volleyball|soccer|basketball|baseball|softball|hockey|swim\w*|gymnastics)|student athletes?|girls|boys|my (son|daughter|kid|boy|girl)s? plays?|grandson|granddaughter|grandkids?|grandchild\w*)\b|\b(my|our|a|the|adjust|treat|see|bring)\s+baby\b/;
  var KIDS_NOT = /\b(had a baby|having a baby|pregnan\w*|expecting)\b/;
  var PII = [
    /[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i,
    /(?:\+?1[\s.-]?)?\(?\b\d{3}\)?[\s.-]?\d{3}[\s.-]?\d{4}\b/,
    /\b\d{1,2}\/\d{1,2}\/\d{2,4}\b/,
    /\b(my name is|im called|this is [a-z]+ [a-z]+ calling|my phone( number)? is|my email is|my dob|date of birth|my insurance id|member id|policy number|my ssn|social security)\b/i,
    /\b\d{9,}\b/
  ];

  function testAny(list, t) { for (var i = 0; i < list.length; i++) if (list[i].test(t)) return true; return false; }
  function lowerPlain(s) { return String(s || '').toLowerCase().replace(/[‘’ʼ`]/g, "'").replace(/'/g, '').replace(/\s+/g, ' ').trim(); }

  function classify(text) {            // 'suicide' | 'emergency' | 'medical' | 'pii' | null  (safety layer only)
    var t = lowerPlain(text);
    if (SUICIDE.test(t)) return 'suicide';
    if (testAny(EMERGENCY, t)) return 'emergency';
    if (testAny(MEDICAL, t)) return 'medical';
    return null;
  }
  function hasPII(text) { return testAny(PII, String(text || '')); }

  /* ----- truth-token resolver ----- */
  function makeResolver(truth) {
    function raw(path) { try { var v = truth.get(path); return (v === undefined || v === '') ? null : v; } catch (e) { return null; } }
    function phone() { return raw('business.phoneDisplay') || '(317) 661-3478'; }
    function fmtHours(h) {
      if (!h || !h.length) return null;
      var out = [], i;
      for (i = 0; i < h.length; i++) out.push('- ' + h[i].day + ': ' + String(h[i].open).replace(/-/g, '–'));
      return out.join('\n');
    }
    function address() {
      var a = raw('business.address'); if (!a) return null;
      return a.street + ', ' + a.city + ', ' + a.state + ' ' + a.zip;
    }
    function value(path) {
      if (path === 'phone') return phone();
      if (path === 'hours') return fmtHours(raw('business.hours'));
      if (path === 'address') return address();
      var lm = /^list(\d*):(.+)$/.exec(path);            // {{list:path}} = all items, {{list3:path}} = first 3
      if (lm) { var l = raw(lm[2]); if (!l || !l.length) return null; if (lm[1]) l = l.slice(0, +lm[1]); return '- ' + l.join('\n- '); }
      var im = /^item:(.+):(\d+)$/.exec(path);           // {{item:path:2}} = one list item (0-based), exact truth text
      if (im) { var il = raw(im[1]); return (il && il.length > +im[2] && il[+im[2]]) ? String(il[+im[2]]) : null; }
      var v = raw(path);
      if (v === null) return null;
      if (typeof v === 'object') return null;
      if (/^prices\./.test(path) && !/Pct$/.test(path)) {
        var rg = /^(\d+)\s*-\s*(\d+)$/.exec(String(v));  // "75-140" -> "$75 to $140"
        return rg ? '$' + rg[1] + ' to $' + rg[2] : '$' + v;
      }
      return String(v);
    }
    function splitTop(s, ch) {
      var parts = [], depth = 0, cur = '', i;
      for (i = 0; i < s.length; i++) {
        if (s.substr(i, 2) === '{{') { depth++; cur += '{{'; i++; }
        else if (s.substr(i, 2) === '}}') { depth--; cur += '}}'; i++; }
        else if (s[i] === ch && depth === 0) { parts.push(cur); cur = ''; }
        else cur += s[i];
      }
      parts.push(cur); return parts;
    }
    function expand(str, state) {
      var out = '', i = 0;
      while (i < str.length) {
        if (str.substr(i, 2) === '{{') {
          var depth = 1, j = i + 2;
          while (j < str.length && depth > 0) {
            if (str.substr(j, 2) === '{{') { depth++; j += 2; }
            else if (str.substr(j, 2) === '}}') { depth--; j += 2; }
            else j++;
          }
          out += token(str.slice(i + 2, j - 2), state);
          i = j;
        } else { out += str[i]; i++; }
      }
      return out;
    }
    function token(inner, state) {
      var parts = splitTop(inner, '|'), head = parts[0].trim(), v, r;
      if (head.indexOf('if:') === 0) {
        v = value(head.slice(3));
        if (v !== null) return expand(parts[1] || '', state).replace(/\{v\}/g, function () { return v; }).replace(/\{vl\}/g, function () { return v.charAt(0).toLowerCase() + v.slice(1); });
        return expand(parts[2] || '', state);
      }
      v = value(head);
      if (v !== null) return v;
      if (parts.length > 1) return expand(parts.slice(1).join('|'), state);
      state.missing = true; return '';
    }
    return {
      expand: function (str) { var st = { missing: false }; var out = expand(str, st); return { text: out, missing: st.missing }; },
      phone: phone, address: address,
      bookUrl: function () { return raw('business.bookUrl'); },
      tel: function () { return raw('business.phoneTel'); },
      raw: raw
    };
  }

  /* ----- engine ----- */
  function createEngine(opts) {
    var truth = opts.truth, faq = opts.faq, R = makeResolver(truth);
    var gfeUrl = opts.gfeUrl || 'good-faith-estimate.html';
    var entries = faq.entries, msgs = faq.messages || {};
    var vocab = {}, pre = [], byId = {};

    entries.forEach(function (e) {
      byId[e.id] = e;
      var seen = {};
      var ph = (e.keys || []).map(function (k) { var t = toks(k).filter(function (w, i, a) { return !STOP[w] && a.indexOf(w) === i; }); if (!t.length) t = toks(k); t.forEach(function (w) { vocab[w] = 1; }); return t; }).filter(function (t) { var id = t.join(' '); if (seen[id]) return false; seen[id] = 1; return true; });
      pre.push({ e: e, ph: ph, not: (e.not || []).map(function (w) { return stem(canon(w)); }) });
    });
    var vocabList = Object.keys(vocab);

    function fix(w) {                    // typo repair against the key vocabulary
      if (vocab[w] || STOP[w] || /\d/.test(w) || w.length < 4) return w;
      var max = w.length >= 8 ? 2 : 1, best = null, bd = max + 1, i, d;
      for (i = 0; i < vocabList.length; i++) {
        var v = vocabList[i];
        if (v.length < 4) continue;
        d = dist(w, v, max);
        if (d < bd || (d === bd && best && v.length > best.length)) { bd = d; best = v; }
      }
      if (best && bd <= max) {
        if (w.length === 4 && w[0] !== best[0]) return w;
        return best;
      }
      return w;
    }
    function queryTokens(text) { return toks(text).map(fix); }

    function score(q) {
      var qset = {}, qs = q.join(' '), res = [];
      q.forEach(function (w) { qset[w] = 1; });
      pre.forEach(function (p) {
        var hits = [], bad = false;
        p.not.forEach(function (w) { if (qset[w]) bad = true; });
        if (bad) return;
        p.ph.forEach(function (k) {
          if (!k.length) return;
          var all = k.every(function (w) { return qset[w]; });
          if (all) hits.push(k.length * 3 + (k.length > 1 && qs.indexOf(k.join(' ')) > -1 ? 1.5 : 0));
        });
        if (!hits.length) return;
        hits.sort(function (a, b) { return b - a; });
        var s = hits[0], i; for (i = 1; i < hits.length; i++) s += 0.5;
        res.push({ id: p.e.id, score: s, rank: s + (p.e.boost || 0) });
      });
      res.sort(function (a, b) { return b.rank - a.rank; });
      return res;
    }

    function callLine() { return R.expand(msgs.callPrice || 'Call {{phone}} for the current price.').text; }

    function linksFor(e) {             // extra links under an answer (maps, app, Good Faith Estimate page)
      var out = [], x = extraFor(e);
      if (x) out.push(x);
      if (e.gfe) out.push({ label: msgs.gfeLink || 'Good Faith Estimate', href: gfeUrl, sameTab: true });
      return out;
    }
    function extraFor(e) {
      if (e.extra === 'map') {
        var a = R.address(); if (!a) return null;
        return { label: 'Open in maps', href: 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent((R.raw('business.name') || '') + ' ' + a) };
      }
      if (e.extra === 'app') {
        var u = R.raw('app.iphoneUrl'); return u ? { label: 'Get the iPhone app', href: u } : null;
      }
      return null;
    }

    function render(e) {
      var text, miss = false;
      if (e.dropNull) {
        var lines = e.a.split('\n'), kept = [];
        lines.forEach(function (ln) { var r = R.expand(ln); if (!r.missing) kept.push(r.text); });
        text = kept.join('\n');
      } else {
        var r = R.expand(e.a); text = r.text; miss = r.missing;
        if (miss) { text = R.expand(e.fallback || msgs.callPrice || 'Call {{phone}} for the current price.').text; }
      }
      if (e.gfe && msgs.gfe) text += '\n\n' + R.expand(msgs.gfe).text;   // self-pay line on every price answer
      return { text: text, degraded: miss };
    }

    function result(kind, id, text, links) {
      links = links || [];
      return { kind: kind, id: id, text: text, links: links, extra: links[0] || null, bookUrl: R.bookUrl(), tel: R.tel(), phone: R.phone(), hideEcho: kind === 'emergency' || kind === 'medical' || kind === 'pii' };
    }

    /* v3: the site's office note (window.EXCELL_OUT_MSG, set by site.js / the built-in #office-note strip) goes FIRST
       on hours-type answers, so the helper never contradicts a "closed Thursday" note (A-website P1-1). */
    function officeNote() {
      var n = null;
      try { n = typeof opts.officeNote === 'function' ? opts.officeNote() : opts.officeNote; } catch (err) { n = null; }
      n = String(n == null ? '' : n).replace(/\s+/g, ' ').trim().slice(0, 280);
      return n || null;
    }
    var NOTE_IDS = { hours: 1, soonest: 1 };

    function answerById(id) {
      var e = byId[id]; if (!e) return null;
      var r = render(e), text = r.text;
      if (e.officeNote || NOTE_IDS[id]) {
        var n = officeNote();
        if (n) {
          var lead = (msgs.officeNote || 'Office note: {note}').replace('{note}', function () { return n; });
          text = lead + '\n\n' + (id === 'hours' ? text.replace(/^Our hours are:/, msgs.officeNoteThen || 'Our regular hours:') : text);
        }
      }
      var x = result('answer', id, text, linksFor(e)); x.degraded = r.degraded; return x;
    }

    function answer(text) {
      var raw = String(text || '').slice(0, 300);
      var t = lowerPlain(raw);
      if (!t) return result('empty', 'empty', msgs.tapOne || '');
      var cls = classify(raw);
      /* v3/v4: "does hyperbaric help concussions / stroke recovery" is a curious question, not a first-person injury (B2 P2, C2 P1-2).
         Anything first-person ("I/my/me", "hit my head", "I have a concussion") still gets 911. */
      if (cls === 'emergency' && /\b(hyperbaric|hbot|chamber|oxygen|chiropractic|chiropractor|adjustments?|decompression|needling|cupping|you|he|dr mccray)\b/.test(t) &&
          /\b(help|helps|good for|used for|work for|works for|treat|treats|for|with|after|heal)\b/.test(t) &&
          !/\b(i|im|ive|id|my|me|mine|myself)\b/.test(t) &&
          (function () { var t2 = t.replace(/\b(concussions?|strokes?|stroke recovery|post stroke)\b/g, ' '); return !SUICIDE.test(t2) && !testAny(EMERGENCY, t2); })()) cls = 'medical';
      if (cls === 'suicide' || cls === 'emergency') {
        var parts = [cls === 'suicide' ? msgs.emergencySuicide : msgs.emergency, R.expand(msgs.emergencyOffice || '').text];
        var r1 = result('emergency', 'emergency', parts.join('\n\n')); r1.noBook = true; r1.id = cls === 'suicide' ? 'emergency-suicide' : 'emergency'; return r1;
      }
      if (hasPII(raw)) return result('pii', 'pii', msgs.pii);
      if (KIDS.test(t) && !KIDS_NOT.test(t) && byId.kids) { var k = answerById('kids'); k.score = 99; return k; }
      var q = queryTokens(raw), sc = score(q);
      if (cls === 'medical' && !(sc.length && sc[0].score >= 9 && /^(insurance|prices|first-visit-cost|hours|book|xray)$/.test(sc[0].id) && !/\b(my|me)\b/.test(t))) {
        return result('medical', 'medical', msgs.medical);
      }
      if (sc.length && sc[0].score >= 3) {
        var a = answerById(sc[0].id); a.score = sc[0].score; return a;
      }
      var f = result('fallback', 'fallback', msgs.fallback); return f;
    }

    function chips() {
      return (faq.chips || []).map(function (id) { return byId[id] ? { id: id, q: byId[id].q } : null; }).filter(Boolean);
    }
    return { answer: answer, answerById: answerById, chips: chips, classify: classify, hasPII: hasPII, entries: entries, resolver: R, messages: msgs };
  }

  var API = { createEngine: createEngine, classify: classify, hasPII: hasPII, canon: canon, toks: toks, dist: dist };
  if (typeof module !== 'undefined' && module.exports) { module.exports = API; }
  root.ExcellHelperCore = API;

  /* ================= browser UI ================= */
  if (typeof document === 'undefined') return;

  var scriptEl = document.currentScript;
  var base = scriptEl && scriptEl.src ? scriptEl.src.replace(/[^\/]*$/, '') : '';
  var CFG = (function () {
    var d = { bottomOffset: 20, mobileBottomOffset: 84, sideOffset: 16, side: 'right', mobileBreakpoint: 760, faqUrl: base + 'faq.json', launcherLabel: 'Questions? Ask here', gfeUrl: 'good-faith-estimate.html', title: 'Excell question helper', autoInit: true, zIndex: 60 };
    var u = root.EXCELL_HELPER_CONFIG || {};
    for (var k in u) if (Object.prototype.hasOwnProperty.call(u, k)) d[k] = u[k];
    return d;
  })();

  /* The site's office note, read fresh on every answer (site.js may load it from the Google Sheet after the helper starts).
     1) window.EXCELL_OUT_MSG: site.js sets it to the note text, or to null when the note is switched off.
     2) If site.js hasn't run yet: the visible #office-note strip's text (.oob-text). A hidden strip = no note. */
  function pageOfficeNote() {
    if (typeof root.EXCELL_OUT_MSG === 'string') return root.EXCELL_OUT_MSG;
    if (root.EXCELL_OUT_MSG === null) return null;
    var box = document.getElementById('office-note');
    if (!box || box.hidden) return null;
    var t = box.querySelector('.oob-text');
    return t ? t.textContent : null;
  }

  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }

  function init(faq) {
    var truth = root.EXCELL_TRUTH;
    if (!truth || !faq) return;
    var engine = createEngine({ truth: truth, faq: faq, gfeUrl: CFG.gfeUrl, officeNote: pageOfficeNote });
    var started = false, lastFocus = null;

    var wrap = el('div', 'exh-root'); wrap.setAttribute('data-exh', '');
    wrap.style.setProperty('--exh-bottom', CFG.bottomOffset + 'px');
    wrap.style.setProperty('--exh-bottom-m', CFG.mobileBottomOffset + 'px');
    wrap.style.setProperty('--exh-side', CFG.sideOffset + 'px');
    wrap.style.setProperty('--exh-z', CFG.zIndex);
    wrap.setAttribute('data-side', CFG.side === 'left' ? 'left' : 'right');
    try {
      var mql = window.matchMedia('(max-width:' + CFG.mobileBreakpoint + 'px)');
      var setM = function () { wrap.classList.toggle('exh-m', mql.matches); };
      setM(); if (mql.addEventListener) mql.addEventListener('change', setM); else if (mql.addListener) mql.addListener(setM);
    } catch (e) { /* desktop layout */ }

    var launcher = el('button', 'exh-launch'); launcher.type = 'button';
    launcher.setAttribute('aria-haspopup', 'dialog'); launcher.setAttribute('aria-expanded', 'false'); launcher.setAttribute('aria-controls', 'exh-panel');
    launcher.innerHTML = '<span class="exh-dot" aria-hidden="true"><svg viewBox="0 0 24 24" width="22" height="22"><path fill="currentColor" d="M12 3C6.5 3 2 6.9 2 11.7c0 2.4 1.1 4.6 3 6.2L4 22l4.4-2.3c1.1.3 2.3.5 3.6.5 5.5 0 10-3.9 10-8.6S17.5 3 12 3z"/></svg></span>';
    launcher.appendChild(el('span', 'exh-launch-label', CFG.launcherLabel));

    var panel = el('div', 'exh-panel'); panel.id = 'exh-panel'; panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-modal', 'true'); panel.setAttribute('aria-labelledby', 'exh-title'); panel.hidden = true;
    var head = el('div', 'exh-head');
    var ht = el('div', 'exh-head-t'); var h = el('h2', 'exh-title', CFG.title); h.id = 'exh-title';
    ht.appendChild(h); ht.appendChild(el('span', 'exh-sub', 'Automated. Quick answers from our FAQ. About your own pain? Call (317) 661-3478.'));
    var close = el('button', 'exh-close'); close.type = 'button'; close.setAttribute('aria-label', 'Close question helper'); close.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" fill="none"/></svg>';
    head.appendChild(ht); head.appendChild(close);

    var log = el('div', 'exh-log'); log.setAttribute('role', 'log'); log.setAttribute('aria-live', 'polite'); log.setAttribute('aria-relevant', 'additions'); log.tabIndex = 0; log.setAttribute('aria-label', 'Conversation');

    var form = el('form', 'exh-form'); form.setAttribute('autocomplete', 'off'); form.setAttribute('novalidate', '');
    var lab = el('label', 'exh-sr', 'Type your question'); lab.setAttribute('for', 'exh-input');
    var inp = el('input', 'exh-input'); inp.id = 'exh-input'; inp.type = 'text'; inp.maxLength = 140; inp.autocomplete = 'off'; inp.setAttribute('autocapitalize', 'sentences'); inp.setAttribute('autocorrect', 'off'); inp.spellcheck = false; inp.setAttribute('enterkeyhint', 'send'); inp.name = 'exh-q-nosave'; inp.placeholder = 'e.g. Do you take insurance?';
    var send = el('button', 'exh-send', 'Ask'); send.type = 'submit';
    form.appendChild(lab); form.appendChild(inp); form.appendChild(send);
    var small = el('p', 'exh-small', 'Don’t type personal health details here. This helper doesn’t save what you type.');

    panel.appendChild(head); panel.appendChild(log); panel.appendChild(form); panel.appendChild(small);
    wrap.appendChild(launcher); wrap.appendChild(panel);

    function scrollEnd() { log.scrollTop = log.scrollHeight; }
    function bubble(who, text) { var b = el('div', 'exh-msg exh-' + who); renderText(b, text); log.appendChild(b); return b; }
    function renderText(host, text) {
      var blocks = String(text).split(/\n\n+/);
      blocks.forEach(function (blk) {
        var lines = blk.split('\n'), ul = null;
        var para = [];
        function flushPara() { if (para.length) { var p = el('p', null, para.join(' ')); host.appendChild(p); para = []; } }
        lines.forEach(function (ln) {
          if (/^- /.test(ln)) { flushPara(); if (!ul) { ul = el('ul'); host.appendChild(ul); } ul.appendChild(el('li', null, ln.slice(2))); }
          else { ul = null; if (ln.trim()) para.push(ln); }
        });
        flushPara();
      });
    }
    function chipRow(list) {
      var row = el('div', 'exh-chips'); row.setAttribute('role', 'group'); row.setAttribute('aria-label', 'Quick questions');
      list.forEach(function (c) { var b = el('button', 'exh-chip', c.q); b.type = 'button'; b.setAttribute('data-ask', c.id); row.appendChild(b); });
      return row;
    }
    function cta(res, host) {
      var box = el('div', 'exh-cta');
      (res.links || []).forEach(function (lk) { var x = el('a', 'exh-link', lk.label); x.href = lk.href; if (!lk.sameTab) { x.target = '_blank'; x.rel = 'noopener'; } box.appendChild(x); });
      if (res.kind === 'emergency') {
        var e = el('a', 'exh-btn exh-btn-red', 'Call 911'); e.href = 'tel:911'; box.appendChild(e);
        if (res.id === 'emergency-suicide') { var s = el('a', 'exh-link', 'Call or text 988'); s.href = 'tel:988'; box.appendChild(s); }
        if (res.tel) { var o = el('a', 'exh-link', 'Office (not an emergency): ' + res.phone); o.href = 'tel:' + res.tel; box.appendChild(o); }
        host.appendChild(box); return;
      }
      if (res.bookUrl) {
        var isRet = res.id === 'returning-recovery' || res.id === 'allcore' || res.id === 'heit' || res.id === 'hyperbaric' || res.id === 'decompression';
        var b = el('a', 'exh-btn', isRet ? 'Book Online (ChiroTouch)' : 'Book First Visit ($225)');
        b.href = res.bookUrl; b.target = '_blank'; b.rel = 'noopener';
        if (!isRet) b.setAttribute('data-bridge', 'new');
        box.appendChild(b);
      }
      if (res.tel) {
        var big = res.kind === 'fallback' || res.kind === 'pii';   // no answer: make calling one big tap
        var t = el('a', big ? 'exh-btn exh-btn-2 exh-tel' : 'exh-link exh-tel', big ? 'Call the office' : (res.bookUrl ? 'or call ' + res.phone : 'Call ' + res.phone));
        t.href = 'tel:' + res.tel; if (big) t.setAttribute('aria-label', 'Call the office, ' + res.phone); box.appendChild(t);
      }
      host.appendChild(box);
    }
    var CATS = [
      { id: 'cat-new', title: 'New Patient', sub: '$225 exam, forms, Book as Guest', ids: ['first-visit-cost', 'first-visit', 'book', 'xray', 'referral'] },
      { id: 'cat-ret', title: 'Returning & Recovery', sub: 'Follow-ups, HBOT, Decomp, AllCore', ids: ['returning-recovery', 'hyperbaric', 'decompression', 'allcore', 'heit', 'membership'] },
      { id: 'cat-ins', title: 'Insurance & Pricing', sub: 'Cigna, HSA/FSA, plans & prices', ids: ['insurance', 'prices', 'membership', 'membership-change', 'payment'] },
      { id: 'cat-loc', title: 'Hours, Location & App', sub: '86th St, parking & Excell App', ids: ['hours', 'location', 'app', 'change-appointment'] }
    ];
    function catGrid() {
      var g = el('div', 'exh-cat-grid'); g.setAttribute('role', 'group'); g.setAttribute('aria-label', 'Choose a topic');
      CATS.forEach(function (c) {
        var b = el('button', 'exh-cat-btn'); b.type = 'button'; b.setAttribute('data-cat', c.id);
        b.appendChild(document.createTextNode(c.title));
        b.appendChild(el('small', null, c.sub));
        g.appendChild(b);
      });
      return g;
    }
    function openCat(cid) {
      var cat = CATS.filter(function (c) { return c.id === cid; })[0]; if (!cat) return;
      bubble('me', cat.title);
      var b = el('div', 'exh-msg exh-bot');
      renderText(b, 'Pick a quick answer below — or type your own question:');
      var list = cat.ids.map(function (id) { return engine.entries.filter(function (x) { return x.id === id; })[0]; }).filter(Boolean);
      b.appendChild(chipRow(list));
      log.appendChild(b); scrollEnd();
    }
    function showAnswer(res, withMenu) {
      var b = el('div', 'exh-msg exh-bot' + (res.kind === 'emergency' ? ' exh-alert' : ''));
      renderText(b, res.text);
      cta(res, b);
      if (withMenu) b.appendChild(catGrid());
      log.appendChild(b); scrollEnd();
    }
    function start() {
      if (started) return; started = true;
      var b = el('div', 'exh-msg exh-bot');
      renderText(b, 'Hi! I’m Excell’s 24/7 quick-answer guide (runs right in your browser — nothing is saved or sent). What can I help with?');
      b.appendChild(catGrid()); log.appendChild(b);
    }
    function ask(text) {
      var res = engine.answer(text);
      if (res.kind === 'empty') return;
      var echo = (res.hideEcho || engine.hasPII(text)) ? 'Message hidden for your privacy.' : text;
      var m = bubble('me', echo); if (echo !== text) m.classList.add('exh-hidden');
      showAnswer(res, res.kind === 'fallback' || res.kind === 'pii');
    }
    function askChip(id) {
      var e = engine.entries.filter(function (x) { return x.id === id; })[0]; if (!e) return;
      bubble('me', e.q); showAnswer(engine.answerById(id), false);
    }

    function focusables() {
      return Array.prototype.slice.call(panel.querySelectorAll('a[href],button:not([disabled]),input,[tabindex="0"]')).filter(function (n) { return n.offsetParent !== null || n === document.activeElement; });
    }
    function open() {
      return; // Preview: AskVoicely owns both Ask controls; retain the existing launcher only.
      lastFocus = document.activeElement; panel.hidden = false; wrap.classList.add('exh-open');
      launcher.setAttribute('aria-expanded', 'true'); start();
      document.addEventListener('keydown', onKey, true);
      setTimeout(function () { var c = window.matchMedia && matchMedia('(pointer: coarse)').matches; ((c && panel.querySelector('button')) || inp).focus(); scrollEnd(); }, 30);
    }
    function shut() {
      panel.hidden = true; wrap.classList.remove('exh-open'); launcher.setAttribute('aria-expanded', 'false');
      document.removeEventListener('keydown', onKey, true);
      inp.value = '';
      try { (lastFocus && document.contains(lastFocus) ? lastFocus : launcher).focus(); } catch (e) { launcher.focus(); }
    }
    function onKey(e) {
      if (e.key === 'Escape' || e.key === 'Esc') { e.preventDefault(); e.stopPropagation(); shut(); return; }
      if (e.key !== 'Tab') return;
      var f = focusables(); if (!f.length) return;
      var first = f[0], last = f[f.length - 1], a = document.activeElement;
      if (!panel.contains(a)) { e.preventDefault(); first.focus(); return; }
      if (e.shiftKey && a === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && a === last) { e.preventDefault(); first.focus(); }
    }

    launcher.addEventListener('click', function () { if (panel.hidden) open(); else shut(); });
    close.addEventListener('click', shut);
    log.addEventListener('click', function (e) {
      var c = e.target.closest ? e.target.closest('[data-cat]') : null;
      if (c) { openCat(c.getAttribute('data-cat')); return; }
      var b = e.target.closest ? e.target.closest('[data-ask]') : null;
      if (b) askChip(b.getAttribute('data-ask'));
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var v = inp.value; inp.value = '';          // cleared immediately; never stored or sent
      if (v.trim()) ask(v);
      inp.focus();
    });
    document.body.appendChild(wrap);
    root.ExcellHelper = { open: open, close: shut };
  }

  function boot() {
    if (!CFG.autoInit) return;
    if (root.EXCELL_HELPER_FAQ) { init(root.EXCELL_HELPER_FAQ); return; }
    if (typeof fetch === 'function') {            // static file only; nothing typed is ever sent
      fetch(CFG.faqUrl, { credentials: 'omit', cache: 'no-cache' }).then(function (r) { return r.json(); }).then(init).catch(function () { /* no helper if answers can't load */ });
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this));
