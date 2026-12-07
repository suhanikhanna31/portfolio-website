// Highlight the dock icon of the section in view (home page only).
(function () {
  try {
    var links = [].slice.call(document.querySelectorAll('.dock a[data-sec]'));
    var map = {};
    links.forEach(function (a) { map[a.dataset.sec] = a; });
    var secs = ['home', 'projects', 'experience', 'stack', 'research', 'contact']
      .map(function (id) { return document.getElementById(id); }).filter(Boolean);
    if (!('IntersectionObserver' in window) || !secs.length || !document.getElementById('home')) return;
    var alias = { research: 'stack' };
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        links.forEach(function (a) { a.classList.remove('on'); a.removeAttribute('aria-current'); });
        var t = map[e.target.id] || map[alias[e.target.id]];
        if (t) { t.classList.add('on'); t.setAttribute('aria-current', 'true'); }
      });
    }, { rootMargin: '-35% 0px -55% 0px' });
    secs.forEach(function (s) { io.observe(s); });
  } catch (err) { /* decorative only */ }
})();

// Contact form: no backend, so it opens a pre-filled email.
(function () {
  var form = document.getElementById('cform');
  if (!form) return;
  var note = document.getElementById('fnote');
  form.addEventListener('submit', function (ev) {
    ev.preventDefault();
    var f = form.elements;
    var name = f.name.value.trim(), email = f.email.value.trim(), msg = f.message.value.trim();
    var okEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    if (!name || !okEmail || !msg) {
      note.textContent = 'Please add your name, a valid email and a message.';
      note.className = 'fnote err';
      return;
    }
    note.className = 'fnote';
    var subject = 'Portfolio: ' + f.topic.value;
    var body = msg + '\n\n— ' + name + ' (' + email + ')';
    window.location.href = 'mailto:suhanikhanna31@gmail.com?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
    note.textContent = 'Opening your email app. If nothing opens, write to suhanikhanna31@gmail.com.';
  });
})();

// Project category buttons. Both panels are visible without JS; this hides the inactive one.
(function () {
  var tabs = [].slice.call(document.querySelectorAll('.tabs .tab'));
  if (!tabs.length) return;
  function show(tab, focus) {
    tabs.forEach(function (t) {
      var on = t === tab;
      t.classList.toggle('on', on);
      t.setAttribute('aria-selected', on ? 'true' : 'false');
      t.tabIndex = on ? 0 : -1;
      var panel = document.getElementById(t.getAttribute('aria-controls'));
      if (panel) panel.hidden = !on;
    });
    if (focus) tab.focus();
  }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { show(t); });
    t.addEventListener('keydown', function (e) {
      var n = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (n) { e.preventDefault(); show(tabs[(i + n + tabs.length) % tabs.length], true); }
    });
  });
  show(tabs[0]);
})();

// Game-style navigation: one "level" (section) on screen at a time.
(function () {
  var order = ['home', 'projects', 'experience', 'stack', 'research', 'contact'];
  var names = { home: 'Home', projects: 'Projects', experience: 'Experience', stack: 'Stack', research: 'Research', contact: 'Contact' };
  var screens = {};
  order.forEach(function (id) { screens[id] = document.getElementById(id); });
  if (!screens.home || !screens.projects) return;
  document.documentElement.classList.add('game');
  var seen = { home: true }, cur = 'home';
  var xpl = document.getElementById('xpl'), xpf = document.getElementById('xpf');

  function show(id, jump) {
    if (!screens[id]) id = 'home';
    cur = id; seen[id] = true;
    order.forEach(function (k) { if (screens[k]) screens[k].classList.toggle('on-screen', k === id); });
    [].forEach.call(document.querySelectorAll('.dock a[data-sec]'), function (a) {
      var on = a.dataset.sec === id;
      a.classList.toggle('on', on);
      if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    });
    [].forEach.call(document.querySelectorAll('.lvls a'), function (a) { a.classList.toggle('seen', !!seen[a.dataset.go]); });
    var n = Object.keys(seen).length;
    if (xpl) xpl.textContent = 'EXPLORED ' + n + '/' + order.length;
    if (xpf) xpf.style.width = Math.round(n / order.length * 100) + '%';
    if (jump !== false) window.scrollTo(0, 0);
  }
  function go(id) {
    if (location.hash.slice(1) !== id) location.hash = id; else show(id);
  }

  order.forEach(function (id, i) {
    var el = screens[id];
    if (!el) return;
    var p = document.createElement('div'); p.className = 'pager';
    var prev = document.createElement('button'), next = document.createElement('button');
    prev.type = next.type = 'button';
    if (i > 0) { prev.textContent = '◀ ' + names[order[i - 1]]; prev.onclick = function () { go(order[i - 1]); }; } else { prev.style.visibility = 'hidden'; }
    if (i < order.length - 1) { next.textContent = names[order[i + 1]] + ' ▶'; next.onclick = function () { go(order[i + 1]); }; } else { next.textContent = 'Back to start'; next.onclick = function () { go('home'); }; }
    p.appendChild(prev); p.appendChild(next); el.appendChild(p);
  });

  window.addEventListener('hashchange', function () { show(location.hash.slice(1)); });
  document.addEventListener('keydown', function (e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    var t = e.target, tag = t && t.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (t.closest && t.closest('.tabs'))) return;
    var i = order.indexOf(cur);
    if (e.key >= '1' && e.key <= '6') { go(order[+e.key - 1]); }
    else if (e.key === 'ArrowRight' && i < order.length - 1) { go(order[i + 1]); }
    else if (e.key === 'ArrowLeft' && i > 0) { go(order[i - 1]); }
  });
  show(location.hash.slice(1), false);
})();
