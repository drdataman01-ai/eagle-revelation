/* Remembers stars, lamps and the reader's place in this browser only. Nothing is sent anywhere. */
var Eagle = (function () {
  var key = 'eagle:' + document.body.dataset.book, mem = {};
  function all() { try { return JSON.parse(localStorage.getItem(key)) || mem; } catch (e) { return mem; } }
  function set(k, v) { var d = all(); d[k] = v; mem = d; try { localStorage.setItem(key, JSON.stringify(d)); } catch (e) {} }
  function star(id) { var s = all().stars || {}; s[id] = 1; set('stars', s); }
  function count(prefix) { return Object.keys(all().stars || {}).filter(function (k) { return k.indexOf(prefix || '') === 0; }).length; }
  var ac;
  function tone(notes) {
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      notes.forEach(function (f, i) {
        var o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + i * 0.12;
        o.frequency.value = f; g.gain.setValueAtTime(0.15, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.45);
        o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + 0.5);
      });
    } catch (e) {}
  }
  return { get: function (k) { return all()[k]; }, set: set, star: star, count: count,
    ding: function () { tone([880, 1175]); }, miss: function () { tone([262]); }, done: function () { tone([523, 659, 784, 1047]); } };
})();
function el(tag, props, kids) {
  var n = Object.assign(document.createElement(tag), props || {});
  (kids || []).forEach(function (k) { n.append(k); });
  return n;
}
function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
/* One question. choices: [{text, right}]. The reader may try again until it is right. */
function askQuestion(box, prompt, ref, choices, onRight) {
  var say = el('p', { className: 'say2' }); say.setAttribute('role', 'status');
  var opts = el('div', { className: 'opts' }, choices.map(function (c) {
    var b = el('button', { type: 'button', textContent: c.text });
    b.onclick = function () {
      if (c.right) {
        b.className = 'yes'; [].forEach.call(opts.children, function (x) { x.disabled = true; });
        say.textContent = 'That is right!'; Eagle.ding(); onRight(say);
      } else { b.className = 'no'; b.disabled = true; say.textContent = 'Not quite. Try another answer.'; Eagle.miss(); }
    };
    return b;
  }));
  box.append(el('h2', { textContent: prompt }));
  if (ref) box.append(el('p', { className: 'ref', textContent: ref }));
  box.append(opts, say);
}
