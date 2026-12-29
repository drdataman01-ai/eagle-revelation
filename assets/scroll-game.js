/* Carry the Scroll: the reader drags the scroll along the roads from Patmos through the seven churches.
   At each city: a question, a verse to put in order, the seal, and the church's lamp is lit. */
(function () {
  var cities = JSON.parse(document.getElementById('cities').textContent).cities, panel = document.getElementById('panel');
  var token = document.getElementById('token'), PATMOS = [238, 652];
  var lamps = Math.min(Eagle.get('lamps') || 0, 7);
  function button(t, f, line) { return el('button', { type: 'button', className: 'btn' + (line ? ' line' : ''), textContent: t, onclick: f }); }
  function text(t, c) { return el('p', { textContent: t, className: c || '' }); }
  var map = document.getElementById('map'), narrow = matchMedia('(max-width:900px)');
  var next = -1, along = 0, held = false; /* the city the scroll may travel to now, and how far it has come */
  function place(x, y) { token.style.transform = 'translate(' + x + 'px,' + y + 'px)'; }
  function draw(at) {
    cities.forEach(function (c, i) {
      var g = document.getElementById('c' + i);
      g.classList.toggle('lit', i < lamps); g.classList.toggle('goal', i === next);
      document.getElementById('r' + i).setAttribute('stroke-opacity', i <= at ? 1 : 0);
    });
    token.classList.toggle('ready', next >= 0);
    if (at < 0) place(PATMOS[0], PATMOS[1]); else place(cities[at].x, cities[at].y);
    document.getElementById('lampcount').textContent = lamps + ' of 7 lamps lit';
  }
  /* Where the finger or mouse is, in the map's own units */
  function point(e) { var p = map.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; return p.matrixTransform(map.getScreenCTM().inverse()); }
  function follow(e) {
    var road = document.getElementById('r' + next), len = road.getTotalLength(), p = point(e), best = 1e9, at = along;
    /* The scroll stays on the road: go to the nearest part of it, a stretch at a time. */
    for (var d = Math.max(0, along - 45); d <= Math.min(len, along + 45); d += 1.5) {
      var q = road.getPointAtLength(d), far = Math.hypot(q.x - p.x, q.y - 26 - p.y);
      if (far < best) { best = far; at = d; }
    }
    along = at; var o = road.getPointAtLength(at); place(o.x, o.y);
    return len - at;
  }
  token.addEventListener('pointerdown', function (e) {
    if (next < 0) return;
    held = true; token.classList.add('held'); try { token.setPointerCapture(e.pointerId); } catch (x) {} e.preventDefault();
  });
  token.addEventListener('touchstart', function (e) { if (next >= 0) e.preventDefault(); }, { passive: false });
  token.addEventListener('pointermove', function (e) { if (held) follow(e); });
  function drop(e) {
    if (!held) return;
    held = false; token.classList.remove('held');
    var road = document.getElementById('r' + next);
    if (road.getTotalLength() - along < 24) return arrive(next);
    document.getElementById('tip').textContent = 'The scroll is waiting on the road. Pick it up and carry it on to ' + cities[next].name + '.';
  }
  token.addEventListener('pointerup', drop); token.addEventListener('pointercancel', drop);
  cities.forEach(function (c, i) { document.getElementById('c' + i).addEventListener('click', function () { if (i === next && !held) arrive(i); }); });
  function show(kids) { panel.replaceChildren.apply(panel, kids); var h = panel.querySelector('h2'); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } }
  function start() {
    if (lamps === 7) return finish();
    travel(lamps);
  }
  function travel(i) {
    next = i; along = 0; draw(i - 1);
    var c = cities[i], tip = text('Drag the scroll along the road to ' + c.name + '.', 'say2'); tip.id = 'tip'; tip.setAttribute('role', 'status');
    show([el('h2', { textContent: i ? 'On the road to ' + c.name : 'The island of Patmos' }),
      text(i ? 'The scroll is in ' + cities[i - 1].name + '. The next church is ' + c.name + '.' : 'John puts the scroll into Centurion’s hands. “Take it to the seven churches,” he says. “Read it aloud to each of them.”'),
      tip, el('div', { className: 'row' }, [button('Move the scroll for me', function () { arrive(i); }, true)].concat(i ? [button('Start again from Patmos', again, true)] : []))]);
    if (narrow.matches && i) map.scrollIntoView({ block: 'start' });
  }
  function arrive(i) {
    next = -1; draw(i); var c = cities[i]; Eagle.ding();
    var box = el('div');
    askQuestion(box, c.q, c.qref, shuffle(c.a.map(function (t, k) { return { text: t, right: !k }; })), function (say) {
      Eagle.star('g' + i + 'q'); var n = button('Open the scroll', function () { verse(i); }); say.after(n); n.focus();
    });
    box.querySelector('h2').style.fontSize = '1.25rem';
    show([el('h2', { textContent: c.name }), text(c.who), box, el('p', {}, [el('a', { href: 'chapter-' + c.ch + '.html', textContent: 'Look it up in the story' })])]);
    if (narrow.matches) panel.scrollIntoView({ block: 'start' });
  }
  function verse(i) {
    var c = cities[i], words = c.verse.split(' '), at = 0;
    var slot = el('div', { className: 'slot' }); slot.setAttribute('aria-live', 'polite');
    var tiles = el('div', { className: 'tiles' }, shuffle(words).map(function (w) {
      var b = el('button', { type: 'button', textContent: w });
      b.onclick = function () {
        [].forEach.call(tiles.children, function (x) { x.classList.remove('hint', 'shake'); });
        if (w !== words[at]) { void b.offsetWidth; b.classList.add('shake'); Eagle.miss(); return; }
        b.disabled = true; at++; slot.textContent = words.slice(0, at).join(' ');
        if (at === words.length) seal(i);
      };
      return b;
    }));
    var hint = button('Show me the next word', function () {
      var b = [].find.call(tiles.children, function (x) { return !x.disabled && x.textContent === words[at]; }); if (b) { b.classList.add('hint'); b.focus(); }
    }, true);
    show([el('h2', { textContent: 'The letter to ' + c.name }), text('Tap the words in the right order.'), slot, tiles, el('p', {}, [hint])]);
  }
  function seal(i) {
    var c = cities[i]; Eagle.star('g' + i + 's'); lamps = Math.max(lamps, i + 1); Eagle.set('lamps', lamps); draw(i); Eagle.done();
    var wax = document.getElementById('waxart').content.cloneNode(true);
    var go = i < 6 ? button('Take the road to ' + cities[i + 1].name, function () { travel(i + 1); }) : button('See all seven lamps', finish);
    show([wax, el('h2', { textContent: 'Sealed. The lamp of ' + c.name + ' is burning.' }), el('div', { className: 'slot', textContent: '“' + c.verse + '”' }), text(c.ref, 'ref'), go]); go.focus();
  }
  function finish() {
    next = -1; draw(6);
    var nm = el('p', { className: 'nm' }), input = el('input', { id: 'reader', maxLength: 40, autocomplete: 'off', value: Eagle.get('name') || '' });
    function put() { nm.textContent = input.value; Eagle.set('name', input.value); } input.oninput = put; nm.textContent = input.value;
    show([el('div', { className: 'cert' }, [el('h2', { textContent: 'The scroll is delivered' }), nm,
        text('carried John’s scroll from Patmos to all seven churches, and lit seven lamps.'), text('“Blessed is the one who reads aloud the words of this prophecy.” Revelation 1:3', 'ref')]),
      el('label', { className: 'field noprint' }, ['Your name for the certificate', input]),
      el('div', { className: 'row noprint' }, [button('Print the certificate', function () { print(); }), button('Carry it again', again, true)])]);
  }
  function again() { lamps = 0; Eagle.set('lamps', 0); start(); }
  start();
})();
