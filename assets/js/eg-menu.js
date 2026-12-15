/* Menú de celular de la landing. Mismo lenguaje que la barra superior: cristal claro, enlaces de texto, un solo botón amarillo.
   Solo se ve hasta 760 px (arriba de eso la barra ya trae sus enlaces). */
(function () {
  if (window.__egMenu) return;
  var nav = document.querySelector('nav.nav');
  if (!nav) return;
  window.__egMenu = true;

  var css = document.createElement('link');
  css.rel = 'stylesheet';
  css.href = '/assets/css/eg-menu.css';
  document.head.appendChild(css);

  var enlaces = [
    ['Plan', '#plan'],
    ['Portafolio', '#portafolio'],
    ['Servicios', '#servicios'],
    ['Precios', '/precios/'],
    ['Preguntas', '#preguntas'],
    ['Blog', '/blog/']
  ];
  var veil = document.createElement('div');
  veil.className = 'egm-veil';
  var panel = document.createElement('div');
  panel.className = 'egm-panel';
  panel.id = 'egMenu';
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-label', 'Menú');
  panel.hidden = true;
  var html = '<nav class="egm-list" aria-label="Secciones">';
  enlaces.forEach(function (l, i) { html += '<a style="--i:' + i + '" href="' + l[1] + '">' + l[0] + '</a>'; });
  html += '</nav><a class="btn btn--sm btn--block egm-btn" href="/precios/">Ver precios y cotizar <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a>';
  panel.innerHTML = html;
  document.body.appendChild(veil);
  document.body.appendChild(panel);

  var burger = document.createElement('button');
  burger.type = 'button';
  burger.className = 'egm-burger';
  burger.setAttribute('aria-label', 'Abrir el menú');
  burger.setAttribute('aria-expanded', 'false');
  burger.setAttribute('aria-controls', 'egMenu');
  burger.innerHTML = '<span class="egm-bars" aria-hidden="true"><i></i><i></i></span>';
  nav.appendChild(burger);

  var abierto = false, cierre = 0;
  function abrir(on) {
    if (on === abierto) return;
    abierto = on;
    clearTimeout(cierre);
    if (on) {
      panel.style.setProperty('--egm-top', Math.round(nav.getBoundingClientRect().bottom + 8) + 'px');
      panel.hidden = false;
      void panel.offsetWidth;
    } else {
      cierre = setTimeout(function () { if (!abierto) panel.hidden = true; }, 320);
    }
    panel.classList.toggle('on', on);
    veil.classList.toggle('on', on);
    burger.classList.toggle('is-open', on);
    burger.setAttribute('aria-expanded', on ? 'true' : 'false');
    burger.setAttribute('aria-label', on ? 'Cerrar el menú' : 'Abrir el menú');
    document.documentElement.classList.toggle('egm-lock', on);
  }
  burger.addEventListener('click', function () { abrir(!abierto); });
  veil.addEventListener('click', function () { abrir(false); });
  panel.addEventListener('click', function (e) { if (e.target.closest('a')) abrir(false); });
  document.addEventListener('keydown', function (e) { if (abierto && e.key === 'Escape') { abrir(false); burger.focus(); } });
  window.addEventListener('resize', function () { if (abierto && window.innerWidth > 760) abrir(false); });
  // Con el menú abierto, un deslizamiento fuera del panel lo cierra en vez de mover la página
  veil.addEventListener('touchmove', function (e) { e.preventDefault(); abrir(false); }, { passive: false });
})();
