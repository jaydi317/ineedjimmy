/* Excell Sports Chiropractic — Gemini Edition Booking Micro-Bridge & OOO Preview
   Zero tracking, zero cookies, zero PHI stored or sent anywhere. */
(function () {
  'use strict';
  var C = window.EXCELL_CONFIG || {};
  var BOOK_URL = C.bookUrl || 'https://practice.chirotouch.com/portal/ExcellSportsChiropracticRehab';
  var PHONE_DISP = C.phoneDisplay || '(317) 661-3478';
  var PHONE_TEL = C.phoneTel || '+13176613478';

  /* --- 1. Local preview support for 8-second Office Note Editor --- */
  try {
    var previewMsg = localStorage.getItem('excell_ooo_preview_msg');
    var previewExp = localStorage.getItem('excell_ooo_preview_exp');
    if (previewMsg && previewMsg.trim()) {
      var hide = false;
      if (previewExp && /^\d{4}-\d{2}-\d{2}$/.test(previewExp)) {
        var d = new Date(previewExp + 'T00:00:00');
        var now = new Date(); now.setHours(0, 0, 0, 0);
        if (now >= d) hide = true;
      }
      if (!hide) {
        var box = document.getElementById('office-note');
        if (box) {
          box.innerHTML = '<span class="oob-dot" aria-hidden="true"></span><span class="oob-text"></span><a href="' + BOOK_URL + '" target="_blank" rel="noopener">Book online<span class="sr"> (opens in a new tab)</span></a><em>Local preview</em>';
          box.querySelector('.oob-text').textContent = previewMsg.trim();
          box.hidden = false;
          window.EXCELL_OUT_MSG = previewMsg.trim();
        }
      }
    }
  } catch (e) { /* storage unavailable */ }

  /* --- 2. Pre-Booking ChiroTouch Guest Micro-Bridge Modal --- */
  var bg = null, modal = null, lastFocus = null;

  function buildModal() {
    if (bg) return;
    bg = document.createElement('div');
    bg.className = 'gem-modal-bg';
    bg.hidden = true;
    bg.setAttribute('role', 'dialog');
    bg.setAttribute('aria-modal', 'true');
    bg.setAttribute('aria-labelledby', 'gem-modal-title');

    bg.innerHTML =
      '<div class="gem-modal">' +
        '<div class="gem-modal-head">' +
          '<h2 id="gem-modal-title">Quick tip before ChiroTouch opens</h2>' +
          '<button type="button" class="gem-modal-close" aria-label="Close booking guide">' +
            '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" fill="none"/></svg>' +
          '</button>' +
        '</div>' +
        '<div class="gem-modal-body">' +
          '<p style="margin:0 0 14px;color:var(--muted)">Online booking opens in our secure ChiroTouch portal. No account is needed for your first visit:</p>' +
          '<ol class="gem-modal-steps">' +
            '<li><b>Scroll down and tap “Book as Guest.”</b> (You can skip the sign-in box at the top.)</li>' +
            '<li><b>Pick “New Patient Exam.”</b> Typical first visit is <b>$225</b> (exam $150 + adjustment $75, if appropriate).</li>' +
            '<li><b>Forms arrive by text or email.</b> Submit them ahead of time and arrive right at your appointment time.</li>' +
          '</ol>' +
          '<div class="gem-modal-actions">' +
            '<a class="btn btn-book btn-lg" id="gem-go-new" href="' + BOOK_URL + '" target="_blank" rel="noopener">Continue to Online Booking →<span class="sr"> (opens in a new tab)</span></a>' +
          '</div>' +
          '<div class="gem-modal-divider">' +
            '<span><b>Already a patient?</b> Sign in on ChiroTouch or use the Excell App.</span>' +
            '<a href="tel:' + PHONE_TEL + '">Rather call? ' + PHONE_DISP + '</a>' +
          '</div>' +
        '</div>' +
      '</div>';

    document.body.appendChild(bg);
    modal = bg.querySelector('.gem-modal');

    bg.querySelector('.gem-modal-close').addEventListener('click', closeModal);
    bg.querySelector('#gem-go-new').addEventListener('click', function () {
      setTimeout(closeModal, 150);
    });
    bg.addEventListener('click', function (e) {
      if (e.target === bg) closeModal();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && bg && !bg.hidden) closeModal();
    });
  }

  function openModal() {
    buildModal();
    lastFocus = document.activeElement;
    bg.hidden = false;
    var go = bg.querySelector('#gem-go-new');
    if (go) setTimeout(function () { go.focus(); }, 20);
  }

  function closeModal() {
    if (!bg) return;
    bg.hidden = true;
    try { if (lastFocus && document.contains(lastFocus)) lastFocus.focus(); } catch (e) {}
  }

  document.addEventListener('click', function (e) {
    var a = e.target.closest ? e.target.closest('a[data-bridge="new"]') : null;
    if (!a) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    openModal();
  });
})();
