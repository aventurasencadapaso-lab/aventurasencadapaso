/* Analytics de Aventuras en Cada Paso
 * ===================================
 *
 * EL ID DE MEDICION VA SOLO AQUI, en la linea de abajo que dice ID. En
 * ningun otro sitio de la web. Antes estaba copiado dentro del HTML y en
 * todas las copias ponia G-XXXXXXXXXX, el hueco del ejemplo, asi que
 * Analytics no ha medido nada desde que se monto la web.
 *
 * COMO PONER EL TUYO:
 *   En Analytics: Administrar -> Flujos de datos -> el flujo de la web.
 *   Arriba a la derecha sale "ID de medicion", con la forma G-XXXXXXXXXX
 *   pero con numeros y letras de verdad. Copialo entre las comillas de
 *   abajo, sube este archivo y sube sw.js. Nada mas.
 *
 * MIENTRAS ESTE VACIO NO PASA NADA: no se pide nada a Google, no se pone
 * ninguna cookie y la web va exactamente igual. Es a proposito, para que
 * se pueda subir hoy sin dejar una peticion inutil en cada pagina.
 *
 * CONSENTIMIENTO. Esto no se carga hasta que la persona lo acepta, porque
 * una cookie de analitica necesita permiso previo. Y hay que apanarselo
 * con DOS banners distintos, que es lo que tiene la web ahora mismo:
 *
 *   - el de las 121 fichas de miradores, buceo, surf y bici guarda las
 *     preferencias por categorias, en JSON:
 *         {"funcionales":true,"analiticas":true}
 *     Ahi se respeta "analiticas" tal cual: si dice false, no se carga.
 *
 *   - el del resto de la web guarda solo una palabra: 'accepted' o
 *     'rejected'. Ese banner no distingue categorias, asi que 'accepted'
 *     se toma como que acepta tambien la analitica, que es lo que dice su
 *     propio texto.
 *
 * Los dos usan la misma llave 'cookie_consent' con contenidos distintos,
 * y eso es un fallo que viene de antes (esta apuntado en PENDIENTE.txt).
 * Este archivo no lo arregla: solo se entiende con los dos para no tocar
 * la logica de consentimiento de las 404 paginas de pasada.
 */
(function () {
  'use strict';

  var ID = 'G-XEHPD4GZQ9';          // flujo "Aventuras en Cada Paso Web"
  var LLAVE = 'cookie_consent';

  // Sin un ID con la forma correcta no se hace absolutamente nada.
  if (!/^G-[A-Z0-9]{6,}$/.test(ID)) return;

  function carga() {
    if (window.__analyticsCargado) return;
    window.__analyticsCargado = true;

    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID;
    document.head.appendChild(s);

    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', ID, { anonymize_ip: true });
  }

  /* true = ha dicho que si, false = ha dicho que no, null = no ha contestado */
  function permiso() {
    var v;
    try {
      v = localStorage.getItem(LLAVE);
    } catch (e) {
      return false;   // sin localStorage no se puede comprobar: no medimos
    }
    if (v === null || v === '') return null;
    if (v === 'accepted') return true;
    if (v === 'rejected') return false;
    try {
      var p = JSON.parse(v);
      if (p && typeof p === 'object') return p.analiticas === true;
    } catch (e) { /* no era JSON */ }
    return false;     // algo guardado que no entendemos: por si acaso, no
  }

  function arranca() {
    var r = permiso();
    if (r === true) { carga(); return; }
    if (r === false) { return; }

    // Todavia no ha contestado: esperamos a los botones de los dos banners.
    ['cookie-accept', 'cookie-accept-all'].forEach(function (id) {
      var b = document.getElementById(id);
      if (b) b.addEventListener('click', carga);
    });
    // "Guardar preferencias" del banner por categorias: solo si marca analiticas
    var guardar = document.getElementById('cookie-save-prefs');
    if (guardar) {
      guardar.addEventListener('click', function () {
        var chk = document.getElementById('cat-analiticas');
        if (chk && chk.checked) carga();
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', arranca);
  } else {
    arranca();
  }
})();
