/* Closes the "Who Is It For?" menu with a click elsewhere or the Escape key. */
(function () {
  var m = document.querySelector('.menu'); if (!m) return;
  document.addEventListener('click', function (e) { if (!m.contains(e.target)) m.open = false; });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && m.open) { m.open = false; m.querySelector('summary').focus(); } });
})();
