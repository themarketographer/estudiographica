/* Menú del flujo: hamburguesa con los pasos 1, 2 y 3 (o 4 si pasó por el diagnóstico), progreso real,
   botones Anterior y Siguiente, e íconos que se dibujan. Depende de funnel-ux.js (EGFlowSteps). */
(function () {
  'use strict';
  if (window.__egFlow) return;
  window.__egFlow = true;
  var nav = null, abrir = function () {};

  function ls(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }
  var LABEL = { diagnostico: 'Diagnóstico', reserva: 'Paquete y reserva', contrato: 'Contrato', pago: 'Pago' };
  var ICON_GO = '<svg class="egf-go" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  var ICON_OK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';

  function estado() {
    var path = (window.EGFlowSteps && EGFlowSteps.getPath()) || 'directo';
    var keys = window.EGFlowSteps ? EGFlowSteps.stepsForPath(path) : ['reserva', 'contrato', 'pago'];
    var p = location.pathname.replace(/\/+$/, '');
    var q = new URLSearchParams(location.search);
    var paquete = ls('eg_paquete_v1') || {};
    var firmado = ls('eg_contrato_firmado');
    var tipo = q.get('tipo') || (/gracias-(sesion|plan|jornada)/.exec(p) || [])[1] || (firmado && firmado.tipo) || paquete.tipo || 'sesion';
    var actual;
    if (/\/empezar|\/gracias-reunion/.test(p)) actual = keys.indexOf('diagnostico') > -1 ? 'diagnostico' : 'reserva';
    else if (/\/contrato/.test(p)) actual = 'contrato';
    else if (/\/gracias-/.test(p)) actual = firmado ? 'pago' : 'contrato';
    else actual = 'reserva';
    var idx = Math.max(0, keys.indexOf(actual));
    var hayPaquete = !!(paquete && paquete.precio);
    var hrefs = {
      diagnostico: '/empezar/',
      reserva: tipo === 'jornada' ? '/jornada/' : '/precios/',
      contrato: '/contrato/?tipo=' + tipo,
      pago: '/gracias-' + tipo + '/'
    };
    var abiertos = {
      diagnostico: true,
      reserva: true,
      contrato: !!(hayPaquete || firmado || idx >= keys.indexOf('contrato')),
      pago: !!firmado
    };
    var pasos = keys.map(function (k, i) {
      var st = i < idx ? 'done' : i === idx ? 'current' : 'pending';
      var ok = abiertos[k] || i <= idx;
      var nota = st === 'done' ? 'Hecho' : st === 'current' ? 'Estás aquí' : ok ? 'Siguiente' :
        (k === 'contrato' ? 'Primero arma tu paquete' : k === 'pago' ? 'Primero firma el contrato' : 'Pendiente');
      return { key: k, n: i + 1, st: st, ok: ok, href: hrefs[k], nota: nota, label: LABEL[k] };
    });
    return { pasos: pasos, idx: idx, total: keys.length };
  }

  // ----- Progreso en una línea (reemplaza la fila grande de pasos) -----
  var render0 = window.EGFlowSteps && EGFlowSteps.render;
  function lineaProgreso(cont) {
    if (typeof cont === 'string') cont = document.getElementById(cont);
    if (!cont) return null;
    var e = estado();
    cont.innerHTML = '<button type="button" class="egf-prog" aria-haspopup="dialog" aria-label="Ver mis pasos"><span class="egf-segs" aria-hidden="true">' +
      e.pasos.map(function (p) { return '<i class="' + p.st + '"></i>'; }).join('') + '</span><span>Paso <b>' + (e.idx + 1) + ' de ' + e.total + '</b> · ' + e.pasos[e.idx].label + '</span></button>';
    cont.removeAttribute('role');
    cont.setAttribute('aria-label', 'Paso ' + (e.idx + 1) + ' de ' + e.total + ': ' + e.pasos[e.idx].label);
    var b = cont.querySelector('.egf-prog');
    if (b) b.addEventListener('click', function () { abrir(true); });
    return { index: e.idx + 1, total: e.total };
  }
  if (render0) {
    EGFlowSteps.render = function (cont, key, opts) { render0(cont, key, opts); return lineaProgreso(cont); };
  }

  function montar() {
  nav = document.querySelector('nav.nav--page');
  if (!nav) return;
  // ----- Menú -----
  var veil = document.createElement('div'); veil.className = 'egf-veil';
  var panel = document.createElement('div'); panel.className = 'egf-panel'; panel.id = 'egfMenu';
  panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-label', 'Mis pasos'); panel.hidden = true;
  document.body.appendChild(veil); document.body.appendChild(panel);

  var burger = document.createElement('button');
  burger.type = 'button'; burger.className = 'egf-burger';
  burger.setAttribute('aria-label', 'Abrir mis pasos'); burger.setAttribute('aria-expanded', 'false'); burger.setAttribute('aria-controls', 'egfMenu');
  burger.innerHTML = '<span class="egf-bars" aria-hidden="true"><i></i><i></i></span>';
  nav.appendChild(burger);

  function pintar() {
    var e = estado();
    var h = '<p class="egf-h">Tu progreso</p><ol class="egf-steps">';
    e.pasos.forEach(function (p, i) {
      var dot = p.st === 'done' ? ICON_OK : p.n;
      var cls = 'egf-step ' + p.st + (p.ok ? '' : ' lock');
      var cuerpo = '<span class="egf-dot' + (p.st === 'done' ? ' egf-draw' : '') + '">' + dot + '</span><span class="egf-t"><b>' + p.label + '</b><small>' + p.nota + '</small></span>';
      if (p.st === 'current') h += '<li class="' + cls + '" style="--i:' + i + '"><span class="egf-row" aria-current="step">' + cuerpo + '</span></li>';
      else if (p.ok) h += '<li class="' + cls + '" style="--i:' + i + '"><a href="' + p.href + '">' + cuerpo + ICON_GO + '</a></li>';
      else h += '<li class="' + cls + '" style="--i:' + i + '"><span class="egf-row" aria-disabled="true">' + cuerpo + '</span></li>';
    });
    h += '</ol>';
    var ant = e.pasos[e.idx - 1], sig = e.pasos[e.idx + 1];
    h += '<div class="egf-nav">' +
      '<a class="btn btn--sm btn--ghost" ' + (ant ? 'href="' + ant.href + '"' : 'aria-disabled="true"') + '>Anterior</a>' +
      '<a class="btn btn--sm" ' + (sig && sig.ok ? 'href="' + sig.href + '"' : 'aria-disabled="true"') + '>Siguiente</a></div>' +
      '<a class="egf-home" href="/">Volver al inicio</a>';
    panel.innerHTML = h;
    marcarDibujo(panel);
  }

  var abierto = false, cierre = 0;
  abrir = function (on) {
    if (on === abierto) return;
    abierto = on; clearTimeout(cierre);
    if (on) {
      pintar();
      panel.style.setProperty('--egf-top', Math.round(nav.getBoundingClientRect().bottom + 8) + 'px');
      panel.hidden = false; void panel.offsetWidth;
    } else {
      cierre = setTimeout(function () { if (!abierto) panel.hidden = true; }, 320);
    }
    panel.classList.toggle('on', on); veil.classList.toggle('on', on);
    burger.classList.toggle('is-open', on);
    burger.setAttribute('aria-expanded', on ? 'true' : 'false');
    burger.setAttribute('aria-label', on ? 'Cerrar mis pasos' : 'Abrir mis pasos');
    document.documentElement.classList.toggle('egf-lock', on);
  };
  burger.addEventListener('click', function () { abrir(!abierto); });
  veil.addEventListener('click', function () { abrir(false); });
  veil.addEventListener('touchmove', function (ev) { ev.preventDefault(); abrir(false); }, { passive: false });
  document.addEventListener('keydown', function (ev) { if (abierto && ev.key === 'Escape') { abrir(false); burger.focus(); } });

  // ----- Íconos que se dibujan -----
  function marcarDibujo(root) {
    root.querySelectorAll('.egf-draw').forEach(function (g) {
      var k = 0;
      g.querySelectorAll('path,circle,rect,line,polyline,ellipse').forEach(function (s) {
        s.setAttribute('pathLength', '1'); s.style.setProperty('--k', k++);
      });
    });
  }
  function animarIconos() {
    var sel = '.pg-gracias .gx-disc>svg,.pg-gracias .gx-tick svg,.pg-gracias .benefits .check svg,.pg-gracias .checklist .check svg,.pg-gracias .eg-contrato-badge svg,.pg-precios .inc-list svg,.pg-precios #egSheetList svg';
    document.querySelectorAll(sel).forEach(function (s) {
      if (s.classList.contains('egf-draw')) return;
      s.classList.add('egf-draw');
      var li = s.closest('li'); var i = li ? Array.prototype.indexOf.call(li.parentNode.children, li) : 0;
      s.style.setProperty('--d', (0.25 + i * 0.12) + 's');
    });
    marcarDibujo(document);
  }
  animarIconos();
  // las listas de beneficios se vuelven a pintar al cambiar el paquete
  var mo = new MutationObserver(function () { animarIconos(); });
  ['benefitsList', 'egSheetList'].forEach(function (id) { var el = document.getElementById(id); if (el) mo.observe(el, { childList: true }); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', montar); else montar();
})();
