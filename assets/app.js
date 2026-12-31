(function () {
  var d = document, file = location.protocol === 'file:';
  if (file) d.querySelectorAll('.barra a[href$="/"]').forEach(function (a) { a.href += 'index.html'; });

  // La barra cambia de color al salir de la foto de portada
  new IntersectionObserver(function (e) {
    d.querySelector('.barra').classList.toggle('fija', !e[0].isIntersecting);
  }, { rootMargin: '-72px 0px 0px 0px' }).observe(d.querySelector('.portada'));

  // El vídeo solo se carga y reproduce cuando se ve
  var v = d.querySelector('video');
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) v.controls = true;
  else new IntersectionObserver(function (e) {
    if (e[0].isIntersecting) { var p = v.play(); if (p) p.catch(function () { v.controls = true; }); } else v.pause();
  }, { threshold: .2 }).observe(v);

  // Visor de imágenes
  var box = d.getElementById('visor'), im = box.querySelector('img'), cap = box.querySelector('p');
  var f = [].slice.call(d.querySelectorAll('.foto')), n = 0, x0 = null;
  function show(i) {
    n = (i + f.length) % f.length;
    im.src = f[n].href; im.alt = cap.textContent = f[n].querySelector('img').alt;
  }
  f.forEach(function (a, i) {
    a.addEventListener('click', function (e) {
      if (e.ctrlKey || e.metaKey || e.shiftKey || !box.showModal) return;
      e.preventDefault(); show(i); box.showModal();
    });
  });
  box.addEventListener('click', function (e) {
    var b = e.target.getAttribute('data-v');
    if (b === '0' || e.target === box) box.close(); else if (b) show(n + +b);
  });
  box.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowRight') show(n + 1);
    if (e.key === 'ArrowLeft') show(n - 1);
  });
  box.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
  box.addEventListener('touchend', function (e) {
    var dx = e.changedTouches[0].clientX - x0;
    if (Math.abs(dx) > 50) show(n + (dx < 0 ? 1 : -1));
  });
})();
