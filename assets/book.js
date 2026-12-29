(function () {
  var p = Eagle.get('place'), b = document.getElementById('start');
  if (p && b && p.lang === document.documentElement.lang && document.querySelector('.toc a[href="' + p.file + '"]')) {
    b.href = p.file; b.textContent = b.dataset.resume.replace('{t}', p.title);
  }
})();
