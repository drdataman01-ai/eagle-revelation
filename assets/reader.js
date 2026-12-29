/* Remembers the reader's place, and reads the chapter aloud with the browser's own voices. */
(function () {
  Eagle.set('place', { file: location.pathname.split('/').pop(), title: document.querySelector('h1').textContent, lang: document.documentElement.lang });
  var bar = document.getElementById('aloud'); if (!bar) return;
  var synth = window.speechSynthesis, lang = document.documentElement.lang, T = bar.dataset;
  if (!synth || !window.SpeechSynthesisUtterance) { bar.textContent = T.none; return; }
  var play = bar.querySelector('.go'), stop = bar.querySelector('.end'), rate = bar.querySelector('.rate'), pick = bar.querySelector('.voice');
  var queue = [], at = 0, on = false, run = 0, voices = [];
  document.querySelectorAll('.read > p:not(.break), .read > h2').forEach(function (p) {
    var c = p.cloneNode(true); c.querySelectorAll('.footnote-ref').forEach(function (x) { x.remove(); });
    var text = c.textContent.replace(/\s+/g, ' ').trim(), buf = '';
    /* Short pieces: some browsers cut long speech off. */
    (text.match(/[^.!?。！？；]+[.!?。！？；」』”’]*\s*/g) || [text]).forEach(function (s) {
      if (buf && (buf + s).length > 180) { queue.push([p, buf]); buf = ''; } buf += s;
    });
    if (buf.trim()) queue.push([p, buf]);
  });
  function fill() {
    voices = synth.getVoices().filter(function (v) { return v.lang.toLowerCase().indexOf(lang.slice(0, 2)) === 0; });
    var want = lang === 'zh-Hant' ? /tw|hk/i : lang === 'zh-Hans' ? /cn/i : /Samantha|Google US English|Aria|Natural/i;
    var saved = Eagle.get('voice'), best = voices.findIndex(function (v) { return v.name === saved; });
    if (best < 0) best = voices.findIndex(function (v) { return want.test(lang === 'en' ? v.name : v.lang); });
    pick.replaceChildren.apply(pick, voices.map(function (v, i) { return new Option(v.name, i); }));
    pick.parentNode.hidden = !voices.length; pick.value = Math.max(0, best);
  }
  fill(); synth.onvoiceschanged = fill;
  function mark(p) {
    document.querySelectorAll('.reading').forEach(function (x) { x.classList.remove('reading'); });
    if (!p) return; p.classList.add('reading');
    var r = p.getBoundingClientRect(); if (r.top < 40 || r.bottom > innerHeight - 40) p.scrollIntoView({ block: 'center' });
  }
  function show() { play.textContent = on ? T.pause : T.play; stop.disabled = !on && !at; }
  function speak() {
    if (!on) return;
    if (at >= queue.length) { on = false; at = 0; mark(); show(); return; }
    var u = new SpeechSynthesisUtterance(queue[at][1]), me = ++run;
    u.lang = lang; if (voices[pick.value]) u.voice = voices[pick.value]; u.rate = +rate.value;
    u.onend = function () { if (me === run && on) { at++; speak(); } };
    u.onerror = function () { if (me === run) { on = false; show(); } };
    mark(queue[at][0]); synth.speak(u);
  }
  function halt() { on = false; run++; synth.cancel(); }
  function go() { halt(); on = true; show(); speak(); }
  play.onclick = function () { if (on) { halt(); show(); } else go(); };
  stop.onclick = function () { halt(); at = 0; mark(); show(); };
  rate.onchange = function () { if (on) go(); };
  pick.onchange = function () { Eagle.set('voice', voices[pick.value].name); if (on) go(); };
  addEventListener('pagehide', halt);
  show();
})();
