/* ==========================================================================
   Estilo «vivo» (solo webs con META["estilo"] = "vivo", hoy 3.º ESO).
   Añade estímulos visuales al progreso que ya guarda script.js:
   barras en las tarjetas, medallas por unidad, un nivel en la portada y un
   aviso con confeti al completar una unidad. No guarda nada nuevo salvo qué
   medallas se han visto ya (para animar solo las nuevas). Sin dependencias.
   ========================================================================== */
(function () {
  "use strict";
  if (!document.body.classList.contains("vivo")) return;

  function leer(k, def) {
    try { var v = localStorage.getItem(k); return v === null ? def : v; } catch (e) { return def; }
  }
  function guardar(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function pct(id) { return parseInt(leer("tyd:ud" + id + ":pct", "0"), 10) || 0; }
  var quieto = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- portada: barras de las tarjetas ---------- */
  document.querySelectorAll("[data-avance-ud]").forEach(function (el) {
    var p = pct(el.getAttribute("data-avance-ud"));
    var barra = el.querySelector(".t-barra span");
    var txt = el.querySelector(".t-pct");
    if (barra) setTimeout(function () { barra.style.width = p + "%"; }, 80);
    if (txt) txt.textContent = p >= 100 ? "¡Completada!" : (p > 0 ? p + " %" : "Sin empezar");
    if (p >= 100) el.classList.add("hecho");
  });

  /* ---------- portada: medallero ---------- */
  var vistas = (leer("tyd:vivo:medallas", "") || "").split(",");
  var ganadas = [];
  document.querySelectorAll("[data-medalla]").forEach(function (li) {
    var id = li.getAttribute("data-medalla");
    var p = pct(id);
    li.style.setProperty("--p", p);
    var sr = li.querySelector(".solo-lector");
    if (p >= 100) {
      li.classList.add("ganada");
      ganadas.push(id);
      if (vistas.indexOf(id) === -1 && !quieto) li.classList.add("nueva");
      if (sr) sr.textContent = " completada";
    } else if (sr) {
      sr.textContent = p > 0 ? " al " + p + " %" : " sin empezar";
    }
  });
  if (document.querySelector("[data-medalla]")) guardar("tyd:vivo:medallas", ganadas.join(","));

  /* ---------- portada: nivel según el avance medio ---------- */
  var global = document.querySelector("[data-progreso-global]");
  if (global) {
    var txt = global.querySelector("[data-progreso-txt]");
    var m = 0, n = parseInt(global.getAttribute("data-n-uds"), 10) || 0;
    var slug = global.getAttribute("data-progreso-global") || "";
    for (var i = 1; i <= n; i++) m += pct(slug + i);
    m = n ? Math.round(m / n) : 0;
    var niveles = [[0, "Nivel 0 · Despegue", "Empieza por la UD1: cada ejercicio que entregues suma aquí."],
                   [1, "Nivel 1 · Arrancando motores", ""],
                   [25, "Nivel 2 · En marcha", ""],
                   [50, "Nivel 3 · Más de la mitad", ""],
                   [75, "Nivel 4 · Recta final", ""],
                   [100, "Nivel 5 · Curso completado", "¡Enhorabuena! Todo el curso marcado."]];
    var nv = niveles[0];
    niveles.forEach(function (x) { if (m >= x[0]) nv = x; });
    if (txt) {
      var et = document.createElement("span");
      et.className = "nivel";
      et.textContent = nv[1];
      txt.parentNode.insertBefore(et, txt);
      if (nv[2]) txt.textContent = nv[2];
      if (ganadas.length) txt.textContent += " · " + ganadas.length +
        (ganadas.length === 1 ? " unidad completada" : " unidades completadas");
    }
  }

  /* ---------- unidad: aviso y confeti al completarla ---------- */
  var cont = document.querySelector("[data-progreso-ud]");
  if (cont) {
    var casillas = Array.prototype.slice.call(document.querySelectorAll("input[data-tarea]"));
    if (!casillas.length) return;
    var logro = document.createElement("div");
    logro.className = "logro";
    logro.setAttribute("role", "status");
    var ico = document.querySelector(".ud-deco .ico-tema");
    logro.innerHTML = (ico ? ico.outerHTML : "") +
      "<span>¡Unidad completada!<small>Has marcado todos los ejercicios. Recuerda que la entrega real es la que cuenta.</small></span>";
    var aviso = cont.querySelector(".aviso");
    cont.insertBefore(logro, aviso);

    var completa = function () { return casillas.every(function (c) { return c.checked; }); };
    var antes = completa();
    if (antes) logro.classList.add("si");

    var confeti = function () {
      if (quieto) return;
      var est = getComputedStyle(document.body);
      var cols = [est.getPropertyValue("--t"), est.getPropertyValue("--t2"), "#F5B700", "#22A06B", "#E5484D", "#3E63DD"];
      for (var k = 0; k < 70; k++) {
        var c = document.createElement("span");
        c.className = "confeti";
        c.style.left = Math.random() * 100 + "vw";
        c.style.background = cols[k % cols.length];
        c.style.animationDelay = Math.random() * 0.5 + "s";
        c.style.animationDuration = 1.4 + Math.random() * 1.2 + "s";
        document.body.appendChild(c);
        setTimeout(function (x) { return function () { x.remove(); }; }(c), 3300);
      }
    };
    casillas.forEach(function (c) {
      c.addEventListener("change", function () {
        var ahora = completa();
        logro.classList.toggle("si", ahora);
        if (ahora && !antes) confeti();
        antes = ahora;
      });
    });
    var reset = cont.querySelector("[data-reset]");
    if (reset) reset.addEventListener("click", function () {
      setTimeout(function () { antes = completa(); logro.classList.toggle("si", antes); }, 0);
    });
  }
})();
