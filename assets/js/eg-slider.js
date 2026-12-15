/* Selectores de cantidad (celular): escala de marcas, estado de arrastre y vibración suave en cada valor.
   El input range sigue siendo la fuente del valor; este archivo solo añade la parte táctil y visual. */
(function () {
  var touch = window.matchMedia('(pointer:coarse)').matches;
  var puedeVibrar = typeof navigator.vibrate === 'function';
  var ultimo = 0, sw = null;
  // iPhone no tiene navigator.vibrate; iOS 18 vibra al activar un interruptor nativo, así que se usa ese.
  function iosTick() {
    try {
      if (!sw) {
        sw = document.createElement('label');
        sw.setAttribute('aria-hidden', 'true');
        sw.style.cssText = 'position:fixed;left:-99px;top:0;width:1px;height:1px;opacity:0;pointer-events:none';
        sw.innerHTML = '<input type="checkbox" switch tabindex="-1">';
        document.body.appendChild(sw);
      }
      sw.click();
    } catch (e) {}
  }
  function vibrar(fuerte) {
    if (!touch) return;
    var t = Date.now();
    if (t - ultimo < 24) return;
    ultimo = t;
    if (puedeVibrar) { try { navigator.vibrate(fuerte ? 18 : 8); } catch (e) {} }
    else iosTick();
  }

  var todos = [];
  function armar(input) {
    var rail = input.closest('.sl-rail');
    if (!rail || rail.__ok) return;
    rail.__ok = true;
    var min = +input.min, max = +input.max, cada = (max - min) > 20 ? 5 : 2;
    var ticks = document.createElement('div');
    ticks.className = 'sl-ticks';
    ticks.setAttribute('aria-hidden', 'true');
    var html = '';
    for (var v = min; v <= max; v++) html += '<i' + (v % cada === 0 ? ' class="big"' : '') + '></i>';
    ticks.innerHTML = html;
    rail.appendChild(ticks);
    var marcas = ticks.children, previo = +input.value;
    var recomendado = input.id === 'fotosSlider' ? 15 : null;
    function pintar() {
      var i = (+input.value) - min;
      for (var k = 0; k < marcas.length; k++) marcas[k].classList.toggle('f', k <= i);
    }
    input.addEventListener('input', function () {
      var v = +input.value;
      if (v !== previo) {
        previo = v;
        vibrar(v === min || v === max || v === recomendado);
      }
      pintar();
    });
    ['pointerdown', 'touchstart'].forEach(function (e) { input.addEventListener(e, function () { rail.classList.add('drag'); }, { passive: true }); });
    ['pointerup', 'pointercancel', 'touchend', 'touchcancel', 'blur'].forEach(function (e) { input.addEventListener(e, function () { rail.classList.remove('drag'); }, { passive: true }); });
    todos.push(function () { previo = +input.value; pintar(); });
    pintar();
  }
  function sync() { todos.forEach(function (f) { f(); }); }
  function init() {
    document.querySelectorAll('.pg-precios .sl-rail input[type=range],#precios .sl-rail input[type=range]').forEach(armar);
    // la cantidad se copia por código al cambiar de pestaña: EGUI.syncRanges se llama entonces
    if (window.EGUI && EGUI.syncRanges && !EGUI.__slPatch) {
      EGUI.__slPatch = true;
      var o = EGUI.syncRanges;
      EGUI.syncRanges = function () { o(); sync(); };
    }
    window.addEventListener('load', sync);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
