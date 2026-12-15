/* Menú de celular de Estudio Graphica.
   Hamburguesa en la barra superior y, en la home, botón de menú junto al botón de agendar (abajo, donde llega el pulgar).
   Se abre como hoja desde abajo con filas de 56 px. Solo se ve en pantallas de hasta 760 px. */
(function () {
  if (window.__egMenu) return;
  window.__egMenu = true;

  var css = document.createElement('link');
  css.rel = 'stylesheet';
  css.href = '/assets/css/eg-menu.css';
  document.head.appendChild(css);

  var path = location.pathname.replace(/index\.html$/, '');
  function activo(href) {
    var h = href.split('#')[0];
    if (!h) return false;
    if (h === '/') return path === '/' && href.indexOf('#') === -1;
    return path.indexOf(h) === 0;
  }

  var I = {
    plan: 'M20 12a8 8 0 1 1-2.5-5.8M20 4v4h-4M12 8v4l2.5 1.5',
    portafolio: 'M3 7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM3 15l5-4 4 3 3-2 6 4',
    servicios: 'M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z',
    proceso: 'M5 12h14M13 6l6 6-6 6',
    preguntas: 'M9.5 9a2.5 2.5 0 1 1 3.6 2.2c-.7.4-1.1 1-1.1 1.8M12 17h.01M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0z',
    blog: 'M5 4h14v16H5zM9 9h6M9 13h6M9 17h3',
    agendar: 'M4 6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5v11a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 17.5zM4 9.5h16M9 2.5v3M15 2.5v3',
    inicio: 'M4 11l8-7 8 7M6 10v9h12v-9',
    precios: 'M12 3v18M16.5 7.5c-.6-1.1-2.2-1.9-4.5-1.9-2.6 0-4.2 1.1-4.2 2.9 0 4.2 9 1.7 9 6 0 1.8-1.8 3-4.8 3-2.4 0-4.2-.9-4.9-2.3'
  };
  function ico(k) {
    return '<span class="egm-ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + I[k] + '"/></svg></span>';
  }
  var WA = 'https://api.whatsapp.com/send?phone=59169422335&text=' + encodeURIComponent('¡Hola, Estudio Graphica! Vengo de su página web, quiero trabajar con ustedes 📸');

  var links = [
    ['inicio', 'Inicio', '/'],
    ['plan', 'Plan mensual', '/#plan'],
    ['portafolio', 'Portafolio', '/#portafolio'],
    ['servicios', 'Servicios', '/#servicios'],
    ['proceso', 'Cómo trabajamos', '/#proceso'],
    ['preguntas', 'Preguntas frecuentes', '/#preguntas'],
    ['blog', 'Blog', '/blog/']
  ];

  var veil = document.createElement('div');
  veil.className = 'egm-veil';
  var sheet = document.createElement('div');
  sheet.className = 'egm-sheet';
  sheet.id = 'egMenu';
  sheet.setAttribute('role', 'dialog');
  sheet.setAttribute('aria-modal', 'true');
  sheet.setAttribute('aria-label', 'Menú');
  sheet.hidden = true;
  var html = '<span class="egm-handle" aria-hidden="true"></span>' +
    '<a class="egm-hero" href="/precios/"' + (activo('/precios/') ? ' aria-current="page"' : '') + '>' + ico('precios') +
    '<span class="egm-hero-t"><b>Ver precios y cotizar</b><small>Arma tu paquete y mira el precio al instante</small></span>' +
    '<svg class="egm-arrow" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a>' +
    '<nav class="egm-list" aria-label="Secciones">';
  links.forEach(function (l, i) {
    html += '<a class="egm-row" style="--i:' + i + '" href="' + l[2] + '"' + (activo(l[2]) ? ' aria-current="page"' : '') + '>' + ico(l[0]) + '<span>' + l[1] + '</span></a>';
  });
  html += '</nav>' +
    '<div class="egm-actions">' +
    '<a class="egm-cta" href="/#agendar">' + ico('agendar') + '<span>Agendar diagnóstico gratis</span></a>' +
    '<a class="egm-wa" href="' + WA + '" target="_blank" rel="noopener">Escribir por WhatsApp</a>' +
    '</div>' +
    '<button type="button" class="egm-close">Cerrar</button>';
  sheet.innerHTML = html;
  document.body.appendChild(veil);
  document.body.appendChild(sheet);

  var triggers = [];
  var abierto = false, ultimo = null;
  function abrir(on, desde) {
    if (on === abierto) return;
    abierto = on;
    if (on) {
      ultimo = desde || document.activeElement;
      sheet.hidden = false;
      void sheet.offsetWidth;
    }
    sheet.classList.toggle('on', on);
    veil.classList.toggle('on', on);
    document.documentElement.classList.toggle('egm-lock', on);
    triggers.forEach(function (t) { t.setAttribute('aria-expanded', on ? 'true' : 'false'); t.classList.toggle('is-open', on); });
    if (on) {
      var first = sheet.querySelector('.egm-hero');
      if (first) first.focus({ preventScroll: true });
    } else {
      setTimeout(function () { if (!abierto) sheet.hidden = true; }, 380);
      if (ultimo && ultimo.focus) ultimo.focus({ preventScroll: true });
    }
  }
  function crearBoton(clase, etiqueta, contenido) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = clase;
    b.setAttribute('aria-label', etiqueta);
    b.setAttribute('aria-expanded', 'false');
    b.setAttribute('aria-controls', 'egMenu');
    b.innerHTML = contenido;
    b.addEventListener('click', function () { abrir(!abierto, b); });
    triggers.push(b);
    return b;
  }

  var burgerHTML = '<span class="egm-bars" aria-hidden="true"><i></i><i></i><i></i></span>';
  var nav = document.querySelector('nav.nav');
  if (nav) nav.appendChild(crearBoton('egm-burger', 'Abrir el menú', burgerHTML));
  var dock = document.querySelector('.dock');
  if (dock) dock.insertBefore(crearBoton('egm-dockbtn', 'Abrir el menú', burgerHTML + '<span class="egm-dock-l">Menú</span>'), dock.firstChild);

  veil.addEventListener('click', function () { abrir(false); });
  sheet.querySelector('.egm-close').addEventListener('click', function () { abrir(false); });
  sheet.addEventListener('click', function (e) { if (e.target.closest('a')) abrir(false); });
  document.addEventListener('keydown', function (e) {
    if (!abierto) return;
    if (e.key === 'Escape') abrir(false);
    if (e.key === 'Tab') {
      var f = sheet.querySelectorAll('a[href],button');
      if (!f.length) return;
      var a = f[0], z = f[f.length - 1];
      if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
      else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
    }
  });
  // Deslizar hacia abajo sobre la hoja la cierra
  var y0 = null;
  sheet.addEventListener('touchstart', function (e) { y0 = e.touches[0].clientY; }, { passive: true });
  sheet.addEventListener('touchend', function (e) {
    if (y0 === null) return;
    var dy = e.changedTouches[0].clientY - y0; y0 = null;
    if (dy > 60 && sheet.scrollTop <= 0) abrir(false);
  }, { passive: true });
  // Si se agranda la ventana hasta escritorio, se cierra
  window.addEventListener('resize', function () { if (abierto && window.innerWidth > 760) abrir(false); });
})();
