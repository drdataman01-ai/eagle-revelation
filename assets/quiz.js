/* Chapter questions: five for each chapter. */
(function () {
  var data = JSON.parse(document.getElementById('questions').textContent), app = document.getElementById('app');
  function done(c) { return Eagle.count('q' + c.n + '-') + ' of ' + c.q.length + ' answered'; }
  function button(t, f, line) { return el('button', { type: 'button', className: 'btn' + (line ? ' line' : ''), textContent: t, onclick: f }); }
  function list() {
    history.replaceState(null, '', location.pathname);
    app.replaceChildren(
      el('p', { className: 'score', textContent: Eagle.count('q') + ' of ' + data.length * 5 + ' questions answered' }),
      el('ul', { className: 'cards' }, data.map(function (c) {
        var s = el('span', { className: 'st', textContent: done(c) });
        return el('li', {}, [el('button', { type: 'button', onclick: function () { ask(c, 0); } }, ['Chapter ' + c.n, el('b', { textContent: c.title }), s])]);
      })));
  }
  function ask(c, i) {
    var box = el('div', { className: 'ask' }, [el('p', { className: 'score', textContent: 'Chapter ' + c.n + ': ' + c.title + ' · Question ' + (i + 1) + ' of ' + c.q.length })]);
    askQuestion(box, c.q[i].p, c.q[i].r, c.q[i].c.map(function (t, k) { return { text: t, right: k === c.q[i].a }; }), function () {
      Eagle.star('q' + c.n + '-' + i);
      var n = button(i + 1 < c.q.length ? 'Next question' : 'Finish', function () { i + 1 < c.q.length ? ask(c, i + 1) : end(c); });
      row.prepend(n); n.focus();
    });
    var row = el('div', { className: 'row' }, [button('All chapters', list, true)]);
    box.append(row); app.replaceChildren(box); scrollTo(0, 0);
  }
  function end(c) {
    Eagle.done();
    var next = data[data.indexOf(c) + 1], row = el('div', { className: 'row' });
    if (next) row.append(el('a', { className: 'btn', href: next.file, textContent: 'Read chapter ' + next.n }));
    row.append(button('All chapters', list, true));
    app.replaceChildren(el('div', { className: 'ask' }, [el('p', { className: 'st', textContent: done(c) }), el('h2', { textContent: 'You finished chapter ' + c.n + ', ' + c.title + '.' }), row]));
  }
  var m = /^#ch(\d+)$/.exec(location.hash), c = m && data.find(function (x) { return x.n === +m[1]; });
  c ? ask(c, 0) : list();
})();
