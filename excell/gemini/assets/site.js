/* Excell Sports Chiropractic, site behaviour (v3, Nov 23 2026; v3.2 Nov 27: share text, video captions).
   Settings come from assets/config.js. Facts and prices are written into the pages at build time
   from the truth file, so this script only adds the live extras.
   No tracking, no cookies, nothing typed here is saved or sent anywhere. */
(function(){
  var C = window.EXCELL_CONFIG || {};
  var ROOT = document.body.getAttribute('data-root') || '';
  var DRAFT = /[?&]draft=1\b/.test(location.search);

  function esc(s){ return String(s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];}); }
  function isSet(v){ return typeof v === 'string' && v.trim() !== '' && !/_HERE$/.test(v.trim()); }
  window.EXCELL_FMT = function(s){ return esc(s); };

  /* ---------- opened straight from the hard drive: make folder links work ---------- */
  if(location.protocol === 'file:'){
    document.querySelectorAll('a[href]').forEach(function(a){
      var h = a.getAttribute('href');
      if(/^(https?:|mailto:|tel:|#)/.test(h)) return;
      var parts = h.split('#');
      if(/\/$/.test(parts[0])) a.setAttribute('href', parts[0] + 'index.html' + (parts[1] ? '#' + parts[1] : ''));
    });
  }

  /* ---------- draft mode (?draft=1): show the [DOC TO CONFIRM] tags and Jimmy's placeholders ---------- */
  if(DRAFT){
    document.documentElement.classList.add('is-draft');
    document.querySelectorAll('[data-draft]').forEach(function(el){ el.hidden = false; });
    document.querySelectorAll('a[href]').forEach(function(a){
      var h = a.getAttribute('href');
      if(/^(https?:|mailto:|tel:|#)/.test(h) || h.indexOf('draft=1') > -1) return;
      var p = h.split('#'); a.setAttribute('href', p[0] + (p[0].indexOf('?') > -1 ? '&' : '?') + 'draft=1' + (p[1] ? '#' + p[1] : ''));
    });
  }

  /* ---------- toasts ---------- */
  var toast = document.getElementById('toast'), tt;
  function say(msg){ if(!toast) return; toast.textContent = msg; toast.classList.add('show'); clearTimeout(tt); tt = setTimeout(function(){ toast.classList.remove('show'); }, 3600); }

  /* ---------- mobile menu ---------- */
  var burger = document.querySelector('.burger'), mnav = document.getElementById('mnav');
  if(burger && mnav){
    burger.addEventListener('click', function(){ var o = mnav.classList.toggle('open'); burger.setAttribute('aria-expanded', o ? 'true' : 'false'); burger.setAttribute('aria-label', o ? 'Close menu' : 'Open menu'); });
    document.addEventListener('keydown', function(e){ if(e.key === 'Escape' && mnav.classList.contains('open')){ mnav.classList.remove('open'); burger.setAttribute('aria-expanded','false'); burger.focus(); } });
  }
  /* desktop dropdowns: keyboard + touch friendly */
  document.querySelectorAll('.dd > button').forEach(function(b){
    b.addEventListener('click', function(){ var o = b.parentNode.classList.toggle('open'); b.setAttribute('aria-expanded', o ? 'true' : 'false'); });
  });
  document.addEventListener('keydown', function(e){
    if(e.key !== 'Escape') return;
    document.querySelectorAll('.dd.open').forEach(function(d){ d.classList.remove('open'); var b = d.querySelector('button'); b.setAttribute('aria-expanded','false'); b.focus(); });
  });
  document.addEventListener('click', function(e){ document.querySelectorAll('.dd.open').forEach(function(d){ if(!d.contains(e.target)){ d.classList.remove('open'); d.querySelector('button').setAttribute('aria-expanded','false'); } }); });

  /* skip link: put keyboard focus on <main> (tabindex=-1) */
  var skip = document.querySelector('.skip'), mainEl = document.getElementById('main');
  if(skip && mainEl) skip.addEventListener('click', function(){ setTimeout(function(){ mainEl.focus(); }, 0); });

  /* phones/tablets: the question helper opens from the sticky bar's chat button (no floating button over the page) */
  var askBtn = document.querySelector('[data-ask-helper]');
  if(askBtn){
    var wireAsk = function(){ if(window.ExcellHelper && typeof window.ExcellHelper.open === 'function'){ askBtn.hidden = false; } };
    askBtn.addEventListener('click', function(){ if(window.ExcellHelper) window.ExcellHelper.open(); });
    if(document.readyState === 'complete') wireAsk(); else window.addEventListener('load', wireAsk);
  }

  /* open a FAQ answer from a #q-... link */
  if(location.hash.indexOf('#q-') === 0){ var d = document.getElementById(location.hash.slice(1)); if(d && d.tagName === 'DETAILS') d.open = true; }

  /* ---------- OFFICE NOTE: a spot Dr. McCray fills himself ----------
     1) officeNoteCsvUrl = a one-cell Google Sheet "Publish to web" CSV link. Cell A2 = the note, optional B2 = date it disappears.
     2) If there is no sheet link (or it can't be read), office-note.json next to the home page is used.
     Empty = nothing shows. Any error = nothing shows. Text is shown as plain text (no HTML).
     ?out=1 on any page previews what a note looks like. */
  var noteBox = document.getElementById('office-note');
  function parseDate(s){
    s = String(s || '').trim(); if(!s) return null; var m;
    if((m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/))) return new Date(+m[1], +m[2]-1, +m[3]);
    if((m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2,4})$/))) return new Date(+m[3] < 100 ? 2000 + +m[3] : +m[3], +m[1]-1, +m[2]);
    return null;
  }
  /* A hide date that can't be read (e.g. "Monday") HIDES the note, so a note can never get stuck on the site.
     Readable formats: 11/28/2026 or 2026-11-28. Empty = no expiry. */
  function expired(hideOn){
    var str = String(hideOn || '').trim(); if(!str) return false;
    var d = parseDate(str);
    if(!d){ try { console.info('Office note hidden: hide date "' + str + '" is not a date like 11/28/2026'); } catch(e){} return true; }
    var now = new Date(); now.setHours(0,0,0,0); return now >= d;
  }
  function csvRows(text){
    var rows = [], row = [], f = '', q = false;
    for(var i = 0; i < text.length; i++){
      var c = text[i];
      if(q){ if(c === '"'){ if(text[i+1] === '"'){ f += '"'; i++; } else q = false; } else f += c; }
      else if(c === '"') q = true;
      else if(c === ','){ row.push(f); f = ''; }
      else if(c === '\n' || c === '\r'){ if(c === '\r' && text[i+1] === '\n') i++; row.push(f); rows.push(row); row = []; f = ''; }
      else f += c;
    }
    if(f !== '' || row.length){ row.push(f); rows.push(row); }
    return rows;
  }
  function showNote(msg, demo){
    if(!noteBox) return;
    msg = String(msg || '').replace(/\s+/g, ' ').trim();
    if(msg.length > 280) msg = msg.slice(0, 279).replace(/\s+\S*$/, '') + '…';   // long notes end cleanly with an ellipsis
    if(!msg) return;
    noteBox.innerHTML = '<span class="oob-dot" aria-hidden="true"></span><span class="oob-text"></span>' +
      '<a href="' + esc(C.bookUrl) + '" target="_blank" rel="noopener">Book online<span class="sr"> (opens in a new tab)</span></a>' + (demo ? '<em>Preview</em>' : '');
    noteBox.querySelector('.oob-text').textContent = msg;   // plain text only, never HTML
    noteBox.hidden = false;
    window.EXCELL_OUT_MSG = msg;
  }
  function fromJson(){
    if(!noteBox) return Promise.resolve(null);
    return fetch(ROOT + 'office-note.json', { cache: 'no-store' }).then(function(r){ if(!r.ok) throw 0; return r.json(); })
      .then(function(j){ if(!j || expired(j.hideAfter)) return null; return String(j.message || '').trim() || null; }).catch(function(){ return undefined; });
  }
  function fromSheet(){
    if(!isSet(C.officeNoteCsvUrl) || !/^https:\/\/docs\.google\.com\//.test(C.officeNoteCsvUrl)) return Promise.resolve(undefined);
    return fetch(C.officeNoteCsvUrl, { cache: 'no-store' }).then(function(r){ if(!r.ok) throw 0; return r.text(); })
      .then(function(t){ var rows = csvRows(t), r2 = rows[1] || []; if(expired(r2[1])) return null; return (r2[0] || '').trim() || null; })
      .catch(function(){ return undefined; });
  }
  var staticNote = noteBox && noteBox.getAttribute('data-static') === '1' && !noteBox.hidden;
  if(staticNote) window.EXCELL_OUT_MSG = noteBox.querySelector('.oob-text').textContent;
  if(noteBox && location.protocol !== 'file:'){
    fromSheet().then(function(m){ return m === undefined ? fromJson() : m; }).then(function(m){
      if(m === undefined){ return; }                       // nothing could be read: keep the built-in note as is
      if(m){ if(!staticNote || noteBox.querySelector('.oob-text').textContent !== m) showNote(m, false); }
      else { noteBox.hidden = true; window.EXCELL_OUT_MSG = null; }
    }).then(function(){
      if(noteBox.hidden && /[?&]out=1\b/.test(location.search)) showNote('The office will be closed Thursday. Online booking is open for Friday and next week.', true);
    });
  } else if(noteBox && noteBox.hidden && /[?&]out=1\b/.test(location.search)) {
    showNote('The office will be closed Thursday. Online booking is open for Friday and next week.', true);
  }

  /* ---------- Google rating + review count: live from Google only. No key = nothing shows. ---------- */
  function setReviews(rating, count, url){
    document.querySelectorAll('[data-g-rating]').forEach(function(el){ el.textContent = rating.toFixed(1); });
    document.querySelectorAll('[data-g-count]').forEach(function(el){ el.textContent = count.toLocaleString('en-US'); });
    document.querySelectorAll('[data-g-live]').forEach(function(el){ el.hidden = false; });
    if(url) document.querySelectorAll('[data-g-link]').forEach(function(a){ a.href = url; });
    var sec = document.getElementById('reviews'); if(sec) sec.hidden = false;
  }
  if(isSet(C.googleMapsKey) && isSet(C.googlePlaceId) && document.querySelector('[data-g-rating]')){
    window.__excellMaps = function(){
      google.maps.importLibrary('places').then(function(lib){
        var place = new lib.Place({ id: C.googlePlaceId });
        return place.fetchFields({ fields: ['rating','userRatingCount','googleMapsURI'] }).then(function(){
          if(place.rating && place.userRatingCount) setReviews(place.rating, place.userRatingCount, place.googleMapsURI);
        });
      }).catch(function(){ /* stay hidden */ });
    };
    var s = document.createElement('script');
    s.src = 'https://maps.googleapis.com/maps/api/js?key=' + encodeURIComponent(C.googleMapsKey) + '&v=weekly&loading=async&callback=__excellMaps';
    s.async = true; s.onerror = function(){}; document.head.appendChild(s);
  }

  /* ---------- 3 featured Google reviews: only real text Jimmy pastes into config. Empty = nothing. ---------- */
  var revBox = document.getElementById('featured-reviews');
  var REVS = (C.featuredReviews || []).filter(function(r){ return r && isSet(r.text); }).slice(0, 3);
  if(revBox && REVS.length){
    revBox.innerHTML = REVS.map(function(r){
      return '<figure class="rev"><blockquote>' + esc(r.text) + '</blockquote><figcaption>' + esc(r.source || 'Google review') + '</figcaption></figure>';
    }).join('');
    revBox.hidden = false;
    var sec2 = document.getElementById('reviews'); if(sec2) sec2.hidden = false;
  }
  if(DRAFT){ var rs = document.getElementById('reviews'); if(rs) rs.hidden = false; }

  /* ---------- Hello video: the player appears only once a real file is set ---------- */
  var hv = document.getElementById('hello-video');
  if(hv && isSet(C.helloVideo)){
    var v = document.createElement('video');
    v.controls = true; v.playsInline = true; v.preload = 'none';
    v.src = /^https?:/.test(C.helloVideo) ? C.helloVideo : ROOT + C.helloVideo;
    v.setAttribute('poster', ROOT + 'images/dr-mccray.jpg');
    v.setAttribute('aria-label', 'Hello from Dr. Marcus McCray, D.C.');
    /* v3.2: English captions, on by default, once helloVideoCaptions points at a .vtt file */
    if(isSet(C.helloVideoCaptions)){
      var tr = document.createElement('track');
      tr.kind = 'captions'; tr.srclang = 'en'; tr.label = 'English'; tr.default = true;
      tr.src = /^https?:/.test(C.helloVideoCaptions) ? C.helloVideoCaptions : ROOT + C.helloVideoCaptions;
      v.appendChild(tr);
    }
    hv.appendChild(v); hv.hidden = false; if(hv.parentNode) hv.parentNode.classList.add('has-video');
    var still = document.getElementById('hello-still'); if(still) still.hidden = true;
  }

  /* ---------- Send this to a friend: just the link, no rewards ---------- */
  document.addEventListener('click', function(e){
    var sb = e.target.closest('[data-share]'); if(!sb) return;
    var url = isSet(C.shareUrl) ? C.shareUrl : location.href.split('?')[0].split('#')[0];
    /* v3.2 wording, every fact from the truth file: name, address (W 86th St), exam first, no referral needed, online booking.
       No rewards, no offers. */
    var text = 'Dr. Marcus McCray, D.C., Excell Sports Chiropractic on W 86th St. Exam first, straight answers. No referral needed. Book online any time:';
    if(navigator.share){ navigator.share({ title: 'Excell Sports Chiropractic', text: text, url: url }).catch(function(){}); }
    else if(navigator.clipboard){ navigator.clipboard.writeText(text + ' ' + url).then(function(){ say('Link copied. Paste it in a text to your friend.'); }, function(){ say(url); }); }
    else { say(url); }
  });

  /* ---------- Map: loads only when someone taps it (no Google cookies before that) ---------- */
  document.querySelectorAll('[data-map]').forEach(function(btn){
    btn.addEventListener('click', function(){
      var f = document.createElement('iframe');
      f.src = btn.getAttribute('data-map'); f.title = 'Map to Excell Sports Chiropractic'; f.loading = 'lazy';
      f.referrerPolicy = 'no-referrer'; f.className = 'map-frame';
      btn.parentNode.replaceChild(f, btn);
    });
  });

  /* ---------- App QR code (library loads only where the QR is visible, i.e. not on phones) ---------- */
  function drawQR(){
    document.querySelectorAll('[data-qr]').forEach(function(box){
      if(typeof qrcode !== 'function' || box.querySelector('svg')) return;
      var target = isSet(C.appQrTarget) ? C.appQrTarget : new URL(ROOT + 'app.html', location.href).href;
      var q = qrcode(0, 'M'); q.addData(target); q.make();
      box.insertAdjacentHTML('afterbegin', q.createSvgTag({ scalable: true, margin: 0 }));
    });
  }
  var qrBoxes = [].filter.call(document.querySelectorAll('[data-qr]'), function(b){ return b.offsetParent !== null; });
  if(qrBoxes.length){
    if(typeof qrcode === 'function') drawQR();
    else if(window.EXCELL_QR_LIB){ var qs = document.createElement('script'); qs.src = window.EXCELL_QR_LIB; qs.async = true; qs.onload = drawQR; document.head.appendChild(qs); }
  }

  /* ---------- FINAL design: "Where does it hurt?" tabs (keyboard: arrows, Home, End) ---------- */
  document.querySelectorAll('[data-tabs]').forEach(function(box){
    var tabs = [].slice.call(box.querySelectorAll('[role="tab"]'));
    function pick(t, focus){
      tabs.forEach(function(x){ var on = x === t; x.setAttribute('aria-selected', on ? 'true' : 'false'); x.tabIndex = on ? 0 : -1;
        var pn = document.getElementById(x.getAttribute('aria-controls')); if(pn) pn.hidden = !on; });
      if(focus) t.focus();
    }
    tabs.forEach(function(t, i){
      t.addEventListener('click', function(){ pick(t); });
      t.addEventListener('keydown', function(e){
        var j = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : e.key === 'Home' ? 0 : e.key === 'End' ? tabs.length - 1 : null;
        if(j === null) return; e.preventDefault(); pick(tabs[(j + tabs.length) % tabs.length], true);
      });
    });
    if(tabs.length) pick(tabs[0]);
  });

  /* ---------- FINAL design: first-visit walkthrough, the room photo follows the step you're reading (desktop, motion allowed) ---------- */
  var wt = document.querySelector('.wt');
  if(wt && document.body.classList.contains('d-walkthroughSwap') && 'IntersectionObserver' in window && window.matchMedia('(min-width: 900px) and (prefers-reduced-motion: no-preference)').matches){
    var pics = wt.querySelectorAll('[data-pic]');
    var io = new IntersectionObserver(function(es){
      es.forEach(function(en){ if(!en.isIntersecting) return; var n = en.target.getAttribute('data-step');
        pics.forEach(function(im){ im.classList.toggle('on', im.getAttribute('data-pic') === n); }); });
    }, { rootMargin: '-45% 0px -45% 0px' });
    wt.querySelectorAll('[data-step]').forEach(function(li){ io.observe(li); });
  }

})();
