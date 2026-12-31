(function () {
  var d = document, root = d.documentElement;
  var $ = function (s) { return d.querySelector(s); }, $$ = function (s) { return [].slice.call(d.querySelectorAll(s)); };
  var quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (location.protocol === 'file:') $$('.barra a[href$="/"], #menu a[href$="/"]').forEach(function (a) { a.href += 'index.html'; });

  /* Barra: transparente sobre la portada, se aparta al bajar y vuelve al subir */
  var barra = $('.barra'), y0 = scrollY;
  new IntersectionObserver(function (e) { barra.classList.toggle('fija', !e[0].isIntersecting); }, { rootMargin: '-72px 0px 0px 0px' }).observe($('.portada'));
  addEventListener('scroll', function () {
    var y = scrollY;
    if (Math.abs(y - y0) < 8) return;
    barra.classList.toggle('fuera', y > y0 && y > innerHeight * .6); y0 = y;
  }, { passive: true });
  barra.addEventListener('focusin', function () { barra.classList.remove('fuera'); });

  /* Capítulo actual */
  var ver = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      $$('a[href="#' + e.target.id + '"]').forEach(function (a) {
        if (!a.closest('nav')) return;
        if (e.isIntersecting) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
      });
    });
  }, { rootMargin: '-45% 0px -54% 0px' });
  ['llegada', 'porche', 'dentro', 'descanso', 'valle', 'contacto'].forEach(function (id) { ver.observe(d.getElementById(id)); });

  /* Menú */
  var menu = $('#menu');
  $('.abrir').addEventListener('click', function () { menu.showModal(); });
  menu.addEventListener('click', function (e) {
    var a = e.target.closest('a');
    if (e.target.closest('.cerrar')) menu.close();
    else if (a && a.hash && a.pathname === location.pathname) {
      e.preventDefault(); menu.close();
      requestAnimationFrame(function () { $(a.hash).scrollIntoView(); history.replaceState(null, '', a.hash); });
    }
  });

  /* Compartir con el menú del teléfono; en escritorio copia el enlace */
  $$('.compartir').forEach(function (b) {
    var t = b.textContent;
    b.addEventListener('click', function () {
      var url = location.origin + location.pathname;
      if (navigator.share && matchMedia('(pointer: coarse)').matches) navigator.share({ title: d.title, url: url }).catch(function () {});
      else if (navigator.clipboard) navigator.clipboard.writeText(url).then(function () {
        b.textContent = b.dataset.ok; setTimeout(function () { b.textContent = t; }, 2200);
      });
    });
  });

  /* Panorámica: empieza centrada */
  var pan = $('.pan');
  function centrar() { pan.scrollLeft = (pan.scrollWidth - pan.clientWidth) * .5; }
  centrar(); addEventListener('load', centrar);
  matchMedia('(orientation: portrait)').addEventListener('change', function () { setTimeout(centrar, 60); });

  /* Vídeo: solo cuando se ve, y sin reproducción automática si se ahorran datos */
  var v = $('video'), red = navigator.connection;
  if (quieto || (red && red.saveData)) v.controls = true;
  else new IntersectionObserver(function (e) {
    if (e[0].isIntersecting) { var p = v.play(); if (p) p.catch(function () { v.controls = true; }); } else v.pause();
  }, { threshold: .2 }).observe(v);

  /* Visor */
  var box = $('#visor'), tira = $('.tira'), cap = box.querySelectorAll('p span'), fotos = $$('.foto'), n = -1;
  function hoja(i) { return tira.children[i]; }
  function cargar(i) {
    var h = hoja(i); if (!h) return;
    var im = h.firstChild; if (im.src) return;
    var mini = fotos[i].querySelector('img'), g = new Image();
    im.src = mini.currentSrc || mini.src;
    g.onload = function () { im.src = g.src; }; g.src = fotos[i].href;
  }
  function pintar(i) {
    if (i === n || !fotos[i]) return; n = i;
    cap[0].textContent = fotos[i].querySelector('img').alt; cap[1].textContent = (i + 1) + ' / ' + fotos.length;
    cargar(i); cargar(i + 1); cargar(i - 1);
    box.querySelector('[data-v="-1"]').disabled = i === 0; box.querySelector('[data-v="1"]').disabled = i === fotos.length - 1;
  }
  // Animación propia: el desplazamiento suave nativo se interrumpe con scroll-snap
  var marcha = 0, moviendo = false, fin = 0;
  function parar() { if (moviendo) { moviendo = false; clearTimeout(fin); cancelAnimationFrame(marcha); tira.style.scrollSnapType = ''; } }
  function ir(i, suave) {
    i = Math.max(0, Math.min(fotos.length - 1, i)); parar(); pintar(i);
    var x0 = tira.scrollLeft, x1 = i * tira.clientWidth, t0 = performance.now(), ms = 420;
    function llegar() { tira.scrollLeft = x1; parar(); }
    if (!suave || quieto) { tira.scrollLeft = x1; return; }
    moviendo = true; tira.style.scrollSnapType = 'none'; fin = setTimeout(llegar, ms + 60);
    marcha = requestAnimationFrame(function paso(t) {
      if (!moviendo) return;
      var k = Math.max(0, Math.min(1, (t - t0) / ms)); tira.scrollLeft = x0 + (x1 - x0) * (1 - Math.pow(1 - k, 3));
      if (k < 1) marcha = requestAnimationFrame(paso); else llegar();
    });
  }
  function abrir(i) {
    if (!tira.children.length) fotos.forEach(function (f) {
      var h = d.createElement('div'), im = d.createElement('img');
      im.alt = f.querySelector('img').alt; im.draggable = false; h.appendChild(im); tira.appendChild(h);
    });
    n = -1; box.showModal(); pintar(i); ir(i);
  }
  function cerrar() { box.close(); }
  function pasar(desde, hasta, accion) {
    if (!d.startViewTransition || quieto) { accion(); return; }
    desde.style.viewTransitionName = 'foto';
    d.startViewTransition(function () {
      desde.style.viewTransitionName = ''; accion(); hasta().style.viewTransitionName = 'foto';
    }).finished.finally(function () { desde.style.viewTransitionName = ''; hasta().style.viewTransitionName = ''; });
  }
  fotos.forEach(function (a, i) {
    a.addEventListener('click', function (e) {
      if (e.ctrlKey || e.metaKey || e.shiftKey || !box.showModal) return;
      e.preventDefault();
      pasar(a.querySelector('img'), function () { return hoja(i).firstChild; }, function () { abrir(i); });
    });
  });
  tira.addEventListener('scroll', function () { if (!moviendo) pintar(Math.round(tira.scrollLeft / tira.clientWidth)); }, { passive: true });
  addEventListener('resize', function () { if (box.open) ir(n); });
  box.addEventListener('click', function (e) {
    var b = e.target.dataset.v;
    if (b === '0') cerrar(); else if (b) ir(n + +b, true);
    else if (e.target.parentNode === tira && matchMedia('(hover: hover)').matches) cerrar();
  });
  box.addEventListener('keydown', function (e) {
    var k = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (k) { e.preventDefault(); ir(n + k, true); }
  });
  // Arrastrar hacia abajo para cerrar (sin molestar al zoom con dos dedos)
  var t0 = null, dy = 0;
  function suelta() { tira.style.transition = quieto ? '' : 'transform .3s, opacity .3s'; tira.style.transform = tira.style.opacity = ''; t0 = null; dy = 0; }
  tira.addEventListener('touchstart', function (e) {
    parar();
    var vv = window.visualViewport;
    t0 = e.touches.length === 1 && (!vv || vv.scale < 1.02) ? [e.touches[0].clientX, e.touches[0].clientY] : null; dy = 0; tira.style.transition = '';
  }, { passive: true });
  tira.addEventListener('touchmove', function (e) {
    if (!t0) return;
    if (e.touches.length > 1) return suelta();
    var x = e.touches[0].clientX - t0[0], y = e.touches[0].clientY - t0[1];
    if (!dy && Math.abs(x) > 10) { t0 = null; return; }
    if (dy || y > 12) { dy = Math.max(1, y); tira.style.transform = 'translateY(' + dy * .8 + 'px) scale(' + (1 - Math.min(dy, 400) / 2600) + ')'; tira.style.opacity = 1 - Math.min(dy, 400) / 700; }
  }, { passive: true });
  tira.addEventListener('touchend', function () { var fin = dy > 90; suelta(); if (fin) cerrar(); });
  tira.addEventListener('touchcancel', suelta);
  root.classList.add('js');
})();
