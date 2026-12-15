/* Dial horizontal para los selectores de cantidad (celular).
   Cada marca es una unidad. El número queda fijo al centro y la regla se desliza debajo, con tope en cada marca.
   El input range original sigue siendo la fuente del valor: el dial lo lee y lo escribe. */
(function () {
  var STEP = 10; // px por unidad
  function build(track) {
    var input = track.querySelector('input[type=range]');
    if (!input || track.querySelector('.dial')) return;
    var min = +input.min, max = +input.max, n = max - min;
    var cada = n > 20 ? 5 : 2;
    var dial = document.createElement('div');
    dial.className = 'dial';
    dial.setAttribute('role', 'presentation');
    var sc = document.createElement('div');
    sc.className = 'dial-scroll';
    var html = '<i class="dial-sp"></i>';
    for (var v = min; v <= max; v++) {
      var big = v % cada === 0;
      html += '<i class="dial-t' + (big ? ' big' : '') + '"' + (big ? ' data-n="' + v + '"' : '') + '></i>';
    }
    html += '<i class="dial-sp"></i>';
    sc.innerHTML = html;
    dial.appendChild(sc);
    input.parentNode.insertBefore(dial, input.nextSibling);
    var ticks = sc.querySelectorAll('.dial-t');
    var prog = false, progT = 0, activo = -1;

    function marca(i) {
      if (activo === i) return;
      if (ticks[activo]) ticks[activo].classList.remove('on');
      activo = i;
      if (ticks[i]) ticks[i].classList.add('on');
    }
    function aValor() { return Math.min(Math.max(Math.round(sc.scrollLeft / STEP), 0), n); }
    function aDial(instante) {
      var i = Math.min(Math.max((+input.value) - min, 0), n);
      marca(i);
      if (Math.abs(sc.scrollLeft - i * STEP) < 1) return;
      prog = true;
      clearTimeout(progT);
      sc.scrollTo({ left: i * STEP, behavior: instante ? 'auto' : 'smooth' });
      progT = setTimeout(function () { prog = false; }, instante ? 80 : 500);
    }
    sc.addEventListener('scroll', function () {
      if (prog) return;
      var i = aValor();
      marca(i);
      if (+input.value !== min + i) {
        input.value = min + i;
        if (navigator.vibrate) { try { navigator.vibrate(4); } catch (e) {} }
        input.dispatchEvent(new Event('input', { bubbles: true }));
      }
    }, { passive: true });
    // Sin topes forzados: el dedo lanza la regla y patina con su inercia. Al frenar, se asienta suave en la marca más cercana.
    var reposo = 0;
    function asentar() {
      if (prog) return;
      var i = aValor();
      if (Math.abs(sc.scrollLeft - i * STEP) < 0.5) return;
      prog = true; clearTimeout(progT);
      sc.scrollTo({ left: i * STEP, behavior: 'smooth' });
      progT = setTimeout(function () { prog = false; }, 320);
    }
    sc.addEventListener('scroll', function () { if (prog) return; clearTimeout(reposo); reposo = setTimeout(asentar, 140); }, { passive: true });
    sc.addEventListener('touchstart', function () { clearTimeout(reposo); }, { passive: true });
    input.addEventListener('input', function () { if (!prog) aDial(false); });
    // Al mostrarse un panel que estaba oculto, o al girar el teléfono, se reposiciona
    if (window.ResizeObserver) new ResizeObserver(function () { if (sc.clientWidth) aDial(true); }).observe(sc);
    window.addEventListener('load', function () { aDial(true); });
    aDial(true);
  }
  function init() { document.querySelectorAll('.pg-precios .slider-track').forEach(build); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
