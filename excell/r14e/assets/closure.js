/* A single root config.js controls the closure notice on every page. */
(function () {
  var c = window.EXCELL_CLOSURE;
  if (!c || c.on !== true || typeof c.message !== 'string' || !c.message.trim()) return;
  var parts = new Intl.DateTimeFormat('en-US', {timeZone:'America/Indianapolis',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());
  function part(type) { return parts.find(function(p) { return p.type === type; }).value; }
  var today = part('year') + '-' + part('month') + '-' + part('day');
  if ((c.showFrom && today < c.showFrom) || (c.hideAfter && today > c.hideAfter)) return;
  var notice = document.createElement('div');
  notice.className = 'excell-closure'; notice.setAttribute('role', 'status');
  notice.textContent = c.message;
  var header = document.querySelector('.top');
  if (header) header.before(notice); else document.body.prepend(notice);
  document.documentElement.classList.add('has-excell-closure');
  function size() { document.documentElement.style.setProperty('--closure-height', notice.getBoundingClientRect().height + 'px'); }
  size(); new ResizeObserver(size).observe(notice);
})();
