/* OcoteWorks · movimiento sutil
   1. Cabecera compacta al bajar.
   2. Las secciones aparecen al entrar en pantalla (solo lo que está debajo del primer pantallazo).
   Respeta "reducir movimiento" y no toca el cotizador. */
(function () {
  // Para los curiosos que abren la consola: el logo en texto y una nota del taller.
  var OW_ASCII = "  ___   ___ ___ _____ ___\n / _ \\ / __/ _ \\_   _| __|\n| (_) | (_| (_) || | | _|\n \\___/ \\___\\___/ |_| |___|\n    __      _____  ___ _  _____\n    \\ \\    / / _ \\| _ \\ |/ / __|\n     \\ \\/\\/ / (_) |   / ' <\\__ \\\n      \\_/\\_/ \\___/|_|_\\_|\\_\\___/", OW_NOTE = {"es": "¿Revisando el código? Nosotros también revisamos cada tornillo.\nDiseñado y hecho a mano en Monterrey, México · 25° 41′ N, 100° 19′ O\nSi te gusta construir cosas, escríbenos: hola@ocoteworks.com", "en": "Reading the code? We check every bolt too.\nDesigned and handmade in Monterrey, Mexico · 25° 41′ N, 100° 19′ W\nIf you like building things, say hi: hola@ocoteworks.com"};
  try {
    var es = document.documentElement.lang === "es";
    console.log("%c" + OW_ASCII, "font:12px/1.15 ui-monospace,Menlo,monospace;color:#edb544;background:#17171a;padding:14px 18px;border-radius:6px");
    console.log("%c" + (es ? OW_NOTE.es : OW_NOTE.en), "font:13px/1.6 ui-monospace,Menlo,monospace;color:#17171a;background:#f4ead7;padding:10px 14px;border-left:4px solid #edb544");
  } catch (e) {}
  // Navegación instantánea en navegadores sin Speculation Rules (Safari, Firefox):
  // al pasar el cursor ~80 ms o tocar un enlace interno, se pide la página para que quede en caché.
  var hasSpec = window.HTMLScriptElement && HTMLScriptElement.supports && HTMLScriptElement.supports("speculationrules");
  var conn = navigator.connection;
  if (!hasSpec && window.fetch && !(conn && conn.saveData)) {
    var done = {}, timer;
    var target = function (e) {
      var a = e.target.closest && e.target.closest("a[href]");
      if (!a || a.target === "_blank" || a.hasAttribute("download") || a.origin !== location.origin) return null;
      if (/\.pdf$|^\/assets\//.test(a.pathname) || (a.pathname === location.pathname && a.hash)) return null;
      return a.pathname;
    };
    var warm = function (u) { if (done[u]) return; done[u] = 1; fetch(u, { credentials: "same-origin", priority: "low" }).catch(function () {}); };
    document.addEventListener("mouseover", function (e) { var u = target(e); if (!u) return; clearTimeout(timer); timer = setTimeout(function () { warm(u); }, 80); }, { passive: true });
    document.addEventListener("mouseout", function () { clearTimeout(timer); }, { passive: true });
    document.addEventListener("touchstart", function (e) { var u = target(e); if (u) warm(u); }, { passive: true });
  }
  // ── Secretos ─────────────────────────────────────────────
  var lang = document.documentElement.lang === "es" ? "es" : "en";
  var secretEv = function (k) { try { window.goatcounter.count({ path: "secreto-" + k, title: "Secreto · " + k, event: true }); } catch (e) {} };
  var still = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  // El ocote prende: 5 clics al logo (pie en cualquier página; cabecera en la portada).
  var toast = function (html, x, y) {
    var t = document.createElement("div"); t.className = "ow-toast"; t.innerHTML = html;
    document.body.appendChild(t);
    var w = t.offsetWidth, h = t.offsetHeight;
    t.style.left = Math.max(12, Math.min(innerWidth - w - 12, x - w / 2)) + "px";
    t.style.top = Math.max(12, Math.min(innerHeight - h - 12, y)) + "px";
    setTimeout(function () { t.style.opacity = "0"; setTimeout(function () { t.remove(); }, 450); }, 3600);
  };
  var ignite = function (el) {
    var r = el.getBoundingClientRect(), cols = ["#edb544", "#e48233", "#f4ead7", "#e48233"];
    if (!still && document.body.animate) {
      for (var i = 0; i < 34; i++) {
        var e = document.createElement("i"); e.className = "ow-ember";
        var c = cols[i % cols.length], s = 3 + Math.random() * 5;
        e.style.cssText = "left:" + (r.left + Math.random() * r.width) + "px;top:" + (r.top + r.height * (.4 + Math.random() * .6)) + "px;width:" + s + "px;height:" + s + "px;background:" + c + ";box-shadow:0 0 " + (s * 2) + "px " + c;
        document.body.appendChild(e);
        var dx = (Math.random() - .5) * 120, dy = 90 + Math.random() * 180;
        var a = e.animate([{ transform: "translate(0,0) scale(1)", opacity: 1 }, { transform: "translate(" + dx + "px," + (-dy) + "px) scale(.2)", opacity: 0 }],
          { duration: 1100 + Math.random() * 1300, delay: Math.random() * 350, easing: "cubic-bezier(.2,.6,.3,1)", fill: "both" });
        a.onfinish = (function (n) { return function () { n.remove(); }; })(e);
      }
      el.animate([{ filter: "drop-shadow(0 0 0 rgba(228,130,51,0))" }, { filter: "drop-shadow(0 0 14px rgba(228,130,51,.9))" }, { filter: "drop-shadow(0 0 0 rgba(228,130,51,0))" }], { duration: 1600, easing: "ease-out" });
    }
    toast(lang === "es" ? "<span class=\"ow-note\">Chill, chill… ya está prendiendo.</span><br><small><b>Ocote:</b> la astilla de pino que prende el fuego.</small>"
                        : "<span class=\"ow-note\">Chill, chill… it’s catching fire.</span><br><small><b>Ocote:</b> the pine splinter that starts the fire.</small>",
          r.left + r.width / 2, r.top < innerHeight / 2 ? r.bottom + 12 : r.top - 70);
    secretEv("ocote");
  };
  var clicks = 0, last = 0;
  var onLogo = function (el) {
    var now = Date.now(); clicks = now - last < 1200 ? clicks + 1 : 1; last = now;
    if (clicks >= 2) { clicks = 0; ignite(el); }
  };
  var fLogo = document.querySelector(".f-brand picture");
  if (fLogo) { fLogo.style.cursor = "pointer"; fLogo.addEventListener("click", function () { onLogo(fLogo); }); }
  var hLogo = document.querySelector(".top .brand");
  if (hLogo && hLogo.pathname === location.pathname) {
    hLogo.addEventListener("click", function (e) { e.preventDefault(); window.scrollTo({ top: 0, behavior: still ? "auto" : "smooth" }); onLogo(hLogo.querySelector("img") || hLogo); });
  }

  // Un beso: 5 toques a la foto de Manuel en "Quién lo hace": corazones y una nota de Clau, su novia. (Luego, su video guiñando.)
  var face = document.querySelector("[data-kiss]");
  if (face) {
    var kc = 0, kl = 0;
    face.addEventListener("click", function () {
      var now = Date.now(); kc = now - kl < 1200 ? kc + 1 : 1; kl = now;
      if (kc < 2) return; kc = 0;
      var vid = face.querySelector("video[data-kiss-video]");
      if (vid) {  // cuando exista el video: la foto cobra vida y vuelve a la foto
        face.classList.add("kissing"); vid.currentTime = 0;
        var pr = vid.play(); if (pr && pr.catch) pr.catch(function () {});
        vid.onended = function () { face.classList.remove("kissing"); };
      }
      var r = face.getBoundingClientRect(), cols = ["#edb544", "#e48233", "#f4ead7"];
      if (!still && document.body.animate) {
        for (var i = 0; i < 16; i++) {
          var hrt = document.createElement("i"); hrt.className = "ow-heart"; hrt.textContent = "♥";
          hrt.style.cssText = "left:" + (r.left + r.width * (.25 + Math.random() * .5)) + "px;top:" + (r.top + r.height * (.35 + Math.random() * .2)) + "px;color:" + cols[i % 3] + ";font-size:" + (14 + Math.random() * 18) + "px";
          document.body.appendChild(hrt);
          var a = hrt.animate([{ transform: "translate(0,0) scale(.6)", opacity: 0 }, { opacity: 1, offset: .15 }, { transform: "translate(" + ((Math.random() - .5) * 140) + "px," + (-(120 + Math.random() * 160)) + "px) scale(1.1) rotate(" + ((Math.random() - .5) * 40) + "deg)", opacity: 0 }],
            { duration: 1500 + Math.random() * 1000, delay: Math.random() * 400, easing: "cubic-bezier(.2,.6,.3,1)", fill: "both" });
          a.onfinish = (function (n) { return function () { n.remove(); }; })(hrt);
        }
      }
      toast("<span class=\"ow-note\">He’s taken.</span><br><b>Atte. Clau</b> ♥", r.left + r.width / 2, r.top + r.height * .55);
      secretEv("beso");
    });
  }

  // Sobre mí: 5 toques a la foto del taller → chispas del esmeril; 5 más → la foto se voltea con una nota atrás.
  var ws = document.querySelector("[data-sparks]");
  if (ws) {
    var sc = 0, sl = 0, rounds = 0;
    var sparks = function () {
      if (still) return;
      var img = ws.querySelector("img"), r = img.getBoundingClientRect(), o = ws.dataset.sparks.split(" ");
      var ox = r.left + r.width * o[0] / 100, oy = r.top + r.height * o[1] / 100;
      var cv = document.createElement("canvas"), dpr = Math.min(2, window.devicePixelRatio || 1);
      cv.className = "ow-sparks"; cv.width = innerWidth * dpr; cv.height = innerHeight * dpr;
      document.body.appendChild(cv);
      var cx = cv.getContext("2d"); cx.scale(dpr, dpr); cx.lineCap = "round";
      var ps = [], t0 = performance.now();
      for (var i = 0; i < 230; i++) {
        var ang = Math.PI * (0.72 + Math.random() * 0.7), sp = 4 + Math.random() * 11;   // sale hacia la izquierda y abajo, como en la foto
        ps.push({ x: ox, y: oy, vx: Math.cos(ang) * sp, vy: -Math.sin(ang) * sp * .6 + (Math.random() - .35) * 3.5, life: 55 + Math.random() * 85, age: -Math.random() * 26, w: 1.2 + Math.random() * 2 });
      }
      var frame = function () {
        cx.clearRect(0, 0, innerWidth, innerHeight);
        var el = performance.now() - t0;
        if (el < 700) {   // destello en el punto del esmeril
          var gr = 10 + 26 * Math.random(), ga = (1 - el / 700) * .9;
          var g = cx.createRadialGradient(ox, oy, 0, ox, oy, gr * 2.2);
          g.addColorStop(0, "rgba(255,250,220," + ga + ")"); g.addColorStop(.35, "rgba(255,190,80," + ga * .7 + ")"); g.addColorStop(1, "rgba(255,120,30,0)");
          cx.fillStyle = g; cx.beginPath(); cx.arc(ox, oy, gr * 2.2, 0, 7); cx.fill();
        }
        var alive = 0;
        ps.forEach(function (p) {
          p.age++; if (p.age < 0 || p.age > p.life) return; alive++;
          var px = p.x, py = p.y;
          p.vy += .3; p.vx *= .986; p.x += p.vx; p.y += p.vy;
          if (p.y > innerHeight - 4 && p.vy > 0) { p.vy *= -.35; p.vx *= .6; }
          var k = 1 - p.age / p.life;
          var a = Math.min(1, k * 1.4), x0 = px - p.vx * .9, y0 = py - p.vy * .9;
          // cuerpo naranja ocote (se ve sobre el fondo claro) y centro caliente
          cx.strokeStyle = "rgba(" + (205 + 30 * k | 0) + "," + (78 + 70 * k | 0) + "," + (22 + 20 * k | 0) + "," + a + ")";
          cx.lineWidth = p.w + .8; cx.beginPath(); cx.moveTo(x0, y0); cx.lineTo(p.x, p.y); cx.stroke();
          cx.strokeStyle = "rgba(255," + (205 + 45 * k | 0) + "," + (110 + 120 * k | 0) + "," + a * k + ")";
          cx.lineWidth = Math.max(.6, p.w * .45); cx.beginPath(); cx.moveTo(x0, y0); cx.lineTo(p.x, p.y); cx.stroke();
        });
        if ((alive || el < 700) && el < 5000) requestAnimationFrame(frame); else cv.remove();
      };
      requestAnimationFrame(frame);
    };
    ws.addEventListener("click", function () {
      if (ws.classList.contains("flipped")) { ws.classList.remove("flipped"); return; }   // un toque la regresa
      var now = Date.now(); sc = now - sl < 1200 ? sc + 1 : 1; sl = now;
      if (sc < 2) return; sc = 0; rounds++;
      if (rounds % 2 === 1) { sparks(); secretEv("chispas"); }
      else { ws.classList.add("flipped"); secretEv("nota-taller"); }
    });
  }

  // Equipa tu moto: pestañas por moto; cada punto muestra la tarjeta de su pieza.
  document.querySelectorAll(".cat-kit").forEach(function (kit) {
    var tabs = kit.querySelectorAll(".km-tab"), panels = kit.querySelectorAll(".km-panel");
    var ey = kit.querySelector(".km-ey"), sh = kit.querySelector(".km-short"), te = kit.querySelector(".km-tested");
    var bar = kit.querySelector(".km-tabs");
    var edge = function () { bar.classList.toggle("at-end", bar.scrollLeft + bar.clientWidth >= bar.scrollWidth - 4); };
    bar.addEventListener("scroll", edge, { passive: true }); edge();
    // flechas del teclado entre motos (patrón de pestañas)
    bar.addEventListener("keydown", function (e) {
      var l = [].slice.call(tabs), i = l.indexOf(document.activeElement);
      if (i < 0 || (e.key !== "ArrowRight" && e.key !== "ArrowLeft")) return;
      e.preventDefault(); var n = l[(i + (e.key === "ArrowRight" ? 1 : l.length - 1)) % l.length]; n.focus(); n.click();
    });
    tabs.forEach(function (t) {
      t.addEventListener("click", function () {
        t.scrollIntoView({ behavior: still ? "auto" : "smooth", block: "nearest", inline: "center" });
        var k = t.dataset.bike, p;
        tabs.forEach(function (x) { var on = x === t; x.classList.toggle("is-on", on); x.setAttribute("aria-selected", on ? "true" : "false"); });
        panels.forEach(function (x) { x.hidden = x.dataset.bike !== k; if (!x.hidden) p = x; });
        if (p) { ey.textContent = p.dataset.name; sh.textContent = p.dataset.short; te.textContent = p.dataset.tested; }
        if (window.goatcounter && window.goatcounter.count) window.goatcounter.count({ path: "kit-moto-" + k, title: "Equipa tu moto", event: true });
      });
    });
    panels.forEach(function (panel) {
      var pts = panel.querySelectorAll(".km-pt"), cards = panel.querySelectorAll(".km-card[data-k]");
      pts.forEach(function (b) {
        b.addEventListener("click", function () {
          var k = b.dataset.k;
          pts.forEach(function (x) { var on = x.dataset.k === k; x.classList.toggle("is-on", on); x.setAttribute("aria-pressed", on ? "true" : "false"); });
          cards.forEach(function (c) { var on = c.dataset.k === k; c.hidden = !on; c.classList.toggle("is-on", on); });
          if (window.goatcounter && window.goatcounter.count) window.goatcounter.count({ path: "kit-" + panel.dataset.bike + "-" + (b.getAttribute("aria-label") || "").split(" ")[0].toLowerCase(), title: "Equipa tu moto", event: true });
          if (window.matchMedia("(max-width:900px)").matches) { var c = panel.querySelector(".km-card.is-on"); if (c && c.getBoundingClientRect().top > innerHeight - 120) c.scrollIntoView({ behavior: still ? "auto" : "smooth", block: "nearest" }); }
        });
      });
    });
  });

  // Cerro de la Silla en el pie: el sol cruza sobre la Silla con la hora de Monterrey; de noche, luna.
  var silla = document.querySelector(".f-silla");
  if (silla) {
    var sky = silla.querySelector(".f-sky");
    var placeSky = function () {
      var hm = new Intl.DateTimeFormat("en-GB", {timeZone: "America/Monterrey", hour: "2-digit", minute: "2-digit", hour12: false}).format(new Date()).split(":");
      var h = (+hm[0]) + (+hm[1]) / 60, day = h >= 6.75 && h < 18.75;
      var t = day ? (h - 6.75) / 12 : ((h + 24 - 18.75) % 24) / 12;
      var x = 90 + 265 * t, y = 205 - 56 * Math.sin(Math.PI * t);
      silla.classList.toggle("night", !day);
      sky.setAttribute("transform", "translate(" + x.toFixed(1) + " " + y.toFixed(1) + ")");
    };
    placeSky(); setInterval(placeSky, 300000);
  }

  // Código Konami: vuelve a encender el tubo con un programa secreto.
  var seq = [38, 38, 40, 40, 37, 39, 37, 39, 66, 65], pos = 0;
  document.addEventListener("keydown", function (e) {
    var k = e.keyCode || 0;
    pos = (k === seq[pos]) ? pos + 1 : (k === seq[0] ? 1 : 0);
    if (pos === seq.length) {
      pos = 0; secretEv("konami");
      try { sessionStorage.setItem("ow-secret", "1"); } catch (er) {}
      setTimeout(function () { location.reload(); }, 150);
    }
  });

  // Reloj de la franja del taller (hora de Monterrey)
  var clock = document.querySelector(".st-clock");
  if (clock && window.Intl) {
    var fmt = new Intl.DateTimeFormat("es-MX", { timeZone: clock.dataset.tz, hour: "2-digit", minute: "2-digit", hour12: false });
    var tick = function () { var t = fmt.format(new Date()); clock.textContent = t === "07:00" ? "T7:00" : t; clock.setAttribute("datetime", t); };  // a las 7:00, por la Ténéré 700
    tick(); setInterval(tick, 15000);
  }
  // Video de portada: se carga después de la página; no en "reducir movimiento" ni con ahorro de datos.
  var hv = document.querySelector(".foto-video");
  var rmq = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var save = navigator.connection && navigator.connection.saveData;
  if (hv && !rmq && !save) {
    var startHero = function () {
      hv.src = window.matchMedia("(max-width:700px)").matches ? hv.dataset.sm : hv.dataset.lg;
      hv.addEventListener("playing", function () { hv.classList.add("on"); }, { once: true });
      // Si el teléfono bloquea la reproducción automática (p. ej. iPhone en modo de bajo consumo), arranca con el primer toque.
      var retry = function () { var q = hv.play(); if (q && q.catch) q.catch(function () {}); };
      var pr = hv.play();
      if (pr && pr.catch) pr.catch(function () {
        ["touchend", "click", "keydown"].forEach(function (t) { document.addEventListener(t, retry, { once: true, passive: true }); });
      });
      if ("IntersectionObserver" in window) {
        new IntersectionObserver(function (en) {
          en.forEach(function (e) { if (e.isIntersecting) { var q = hv.play(); if (q && q.catch) q.catch(function () {}); } else hv.pause(); });
        }).observe(hv);
      }
    };
    if (document.readyState === "complete") startHero(); else window.addEventListener("load", startHero, { once: true });
  }
  // Cortometraje: botón propio de reproducir.
  document.querySelectorAll(".h-film-box").forEach(function (box) {
    var v = box.querySelector("video"), b = box.querySelector(".h-film-play");
    if (!v || !b) return;
    v.removeAttribute("controls");
    b.addEventListener("click", function () { var q = v.play(); if (q && q.catch) q.catch(function () {}); });
    v.addEventListener("play", function () { box.classList.add("playing"); v.setAttribute("controls", ""); });
  });

  var top = document.querySelector(".top");
  if (top) {
    var on = false, ticking = false;
    var check = function () {
      ticking = false;
      var now = window.scrollY > 24;
      if (now !== on) { on = now; top.classList.toggle("compact", on); }
    };
    window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(check); } }, { passive: true });
    check();
  }

  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce || !("IntersectionObserver" in window) || document.body.classList.contains("q-page")) return;

  // Grupos que entran en cascada (cada hijo con un pequeño retraso).
  var GROUPS = [".trio", ".pasos", ".h-paths-grid", ".a-photos", ".a-work-grid", ".a-tools-grid", ".a-timeline",
                ".a-levels", ".s-start-grid", ".a-stats", ".lg-toc ol", ".cat-grid", ".pd-hl-grid", ".pd-specs dl", ".j-grid"];
  var fold = window.innerHeight * 0.92, items = [];
  var below = function (el) { return el.offsetHeight > 4 && el.getBoundingClientRect().top > fold; };

  GROUPS.forEach(function (sel) {
    document.querySelectorAll("main " + sel).forEach(function (g) {
      Array.prototype.forEach.call(g.children, function (c, i) {
        if (!below(c)) return;
        c.classList.add("rv"); c.style.transitionDelay = Math.min(i, 5) * 70 + "ms"; items.push(c);
      });
    });
  });
  // Bloques sueltos: hijos directos de cada sección que no contienen un grupo ya marcado.
  document.querySelectorAll("main section > .wrap > *, main .lg-main > *, main .foto, main .j-body > figure").forEach(function (el) {
    if (el.classList.contains("rv") || el.querySelector(".rv") || el.closest(".rv") || !below(el)) return;
    el.classList.add("rv"); items.push(el);
  });

  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      e.target.classList.add("in"); io.unobserve(e.target);
      setTimeout(function () { e.target.style.transitionDelay = ""; }, 900);
    });
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
  items.forEach(function (el) { io.observe(el); });
})();

/* Vernier de espera (29 nov 2026): la quijada se abre conforme avanza la carga.
   owVernier(texto, grande) → { el, set(0..1), auto(), done(texto), stop() }.
   Se usa en el visor 3D (progreso real de model-viewer) y en los formularios (progreso simulado hasta que responde Formspree). */
window.owVernier = function (label, big) {
  var NS = "http://www.w3.org/2000/svg", MAX = 40, PX = 3.5;
  var el = document.createElement("span");
  el.className = "owv" + (big ? " owv-big" : "");
  el.setAttribute("role", "progressbar"); el.setAttribute("aria-valuemin", "0"); el.setAttribute("aria-valuemax", "100");
  if (label) el.setAttribute("aria-label", label);
  var ticks = "";
  for (var x = 18, i = 0; x <= 192; x += 3.5, i++) ticks += '<line x1="' + x.toFixed(1) + '" x2="' + x.toFixed(1) + '" y1="14" y2="' + (i % 10 === 0 ? 21 : i % 5 === 0 ? 19 : 17) + '"/>';
  var vt = "";
  for (var j = 0; j <= 10; j++) { var vx = 21 + j * 3.15; vt += '<line x1="' + vx.toFixed(1) + '" x2="' + vx.toFixed(1) + '" y1="30" y2="' + (j % 5 === 0 ? 24 : 26.5) + '"/>'; }
  el.innerHTML =
    '<svg viewBox="0 0 200 62" aria-hidden="true" focusable="false">' +
    '<g class="owv-ln"><path d="M4 2H14V14H4Z"/><rect x="4" y="14" width="192" height="12"/><path d="M4 26H18V52L11 60L4 52Z"/><g class="owv-tk">' + ticks + '</g></g>' +
    '<g class="owv-sl"><g class="owv-ln"><path d="M18 26H30V54L24 60L18 53Z"/><path d="M18 2H22V10H18Z"/><rect x="18" y="10" width="38" height="20" class="owv-body"/><circle cx="40" cy="36" r="4"/><g class="owv-tk">' + vt + '</g></g>' +
    '<path class="owv-ref" d="M18 2V60"/></g></svg>' +
    '<span class="owv-txt"><b class="owv-mm">00.00 mm</b>' + (label ? '<span class="owv-lb"></span>' : "") + "</span>";
  if (label) el.querySelector(".owv-lb").textContent = label;
  var sl = el.querySelector(".owv-sl"), mmEl = el.querySelector(".owv-mm"), cur = 0, timer = null;
  var set = function (p) {
    p = Math.max(cur, Math.min(1, p || 0)); cur = p;
    var mm = p * MAX;
    sl.style.transform = "translateX(" + (mm * PX).toFixed(1) + "px)";
    mmEl.textContent = (mm < 10 ? "0" : "") + mm.toFixed(2) + " mm";
    el.setAttribute("aria-valuenow", Math.round(p * 100));
  };
  var stop = function () { if (timer) { clearInterval(timer); timer = null; } };
  return {
    el: el, set: set, stop: stop,
    label: function (t) { var lb = el.querySelector(".owv-lb"); if (lb) lb.textContent = t; },
    reset: function () { stop(); cur = 0; set(0); el.classList.remove("owv-done"); },
    // sin progreso real: avanza a jalones y se acerca a 90 % sin llegar
    auto: function () { stop(); timer = setInterval(function () { set(cur + (0.9 - cur) * (0.08 + Math.random() * 0.12)); }, 140); },
    done: function (t) { stop(); set(1); el.classList.add("owv-done"); if (t) mmEl.textContent = t; }
  };
};

/* Formularios: pone un vernier chico en el mensaje mientras Formspree responde. */
window.owSending = function (msg, quiet) {
  if (!window.owVernier || !msg) return null;
  var es = (document.documentElement.lang || "").indexOf("es") === 0;
  var v = window.owVernier(quiet ? "" : (es ? "Enviando…" : "Sending…"));
  msg.textContent = ""; msg.appendChild(v.el); v.auto();
  return v;
};

/* Puertas del taller (29 nov 2026): al abrir "Workshop" se cierran dos puertas corredizas con el logo opaco
   y el vernier mide mientras carga taller.ocoteworks.com (allá se vuelven a abrir).
   En pausa desde el 1 dic 2026: la entrada al Workshop es la fresa (en el Worker) y las puertas son de salida
   ("Back to ocoteworks.com"). Este código solo corre si un enlace lleva data-ow-doors; hoy ninguno. */
(function () {
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("a[data-ow-doors]");
    if (!a || reduce || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    var es = (document.documentElement.lang || "").indexOf("es") === 0, url = a.href;
    var logo = '<img src="/assets/logo-marfil.svg" alt="" width="560" height="397">';
    var d = document.createElement("div");
    d.className = "owd is-open"; d.setAttribute("aria-hidden", "true");
    d.innerHTML = '<div class="owd-rail"></div>' +
      '<div class="owd-door owd-l"><span class="owd-tag">OcoteWorks · Workshop</span><div class="owd-logo">' + logo + '</div></div>' +
      '<div class="owd-door owd-r"><span class="owd-tag">Monterrey · MX</span><div class="owd-logo">' + logo + '</div></div>' +
      '<div class="owd-mid"></div>';
    document.body.appendChild(d); document.documentElement.classList.add("owd-lock");
    void d.offsetWidth; d.classList.remove("is-open");
    setTimeout(function () {
      d.classList.add("thud");
      if (window.owVernier) { var v = window.owVernier(es ? "Abriendo el taller" : "Opening the workshop", true); d.querySelector(".owd-mid").appendChild(v.el); v.auto(); }
      d.classList.add("show-mid");
    }, 820);
    setTimeout(function () { location.href = url; }, 1300);
  });
  window.addEventListener("pageshow", function (e) {
    if (!e.persisted) return;
    document.querySelectorAll(".owd").forEach(function (n) { n.remove(); });
    document.documentElement.classList.remove("owd-lock");
  });
})();
