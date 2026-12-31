(function () {
  var a = document.getElementById('entrar'), l = (navigator.language || 'es').slice(0, 2);
  var ruta = { de: 'de/', fr: 'fr/', ru: 'ru/', es: '', ca: '', gl: '', eu: '' };
  a.href = 'esrafalet/' + (l in ruta ? ruta[l] : 'en/') + (location.protocol === 'file:' ? 'index.html' : '');

  // La sombra del olivo cede un poco hacia el cursor o el dedo
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var s = document.querySelector('.sombra'), x = 0, y = 0, tx = 0, ty = 0, on = false;
  function paso() {
    x += (tx - x) * .045; y += (ty - y) * .045;
    s.style.setProperty('--x', x.toFixed(4)); s.style.setProperty('--y', y.toFixed(4));
    if (Math.abs(tx - x) + Math.abs(ty - y) > .002) requestAnimationFrame(paso); else on = false;
  }
  addEventListener('pointermove', function (e) {
    tx = e.clientX / innerWidth - .5; ty = e.clientY / innerHeight - .5;
    if (!on) { on = true; requestAnimationFrame(paso); }
  }, { passive: true });
})();
