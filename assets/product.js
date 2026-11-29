/* OcoteWorks · ficha de producto
   Galería, selector de acabado y botón Comprar → panel honesto de lista del primer lote (Formspree, sin cobro). */
(function () {
  // Eventos para GoatCounter (si está bloqueado, no pasa nada).
  var ev = function (path, title) {
    try { window.goatcounter.count({ path: path, title: title || path, event: true }); } catch (e) {}
  };
  var code = (document.querySelector("#pd-dlg form") || { dataset: {} }).dataset.code || "producto";
  var slug = code.toLowerCase();
  var key = function () { var r = document.querySelector('.pd-var input[name="variant"]:checked'); return r ? r.dataset.key : "base"; };
  var seenVariant = {};

  // Galerías (una por acabado): las miniaturas cambian la imagen principal; la miniatura 3D abre el visor.
  var gals = document.querySelectorAll(".pd-gallery");
  var color = function () { var r = document.querySelector('.pd-var input[name="variant"]:checked'); return r ? r.dataset.color : null; };
  var viewer = null, libLoading = null, in3D = false;
  var loadLib = function (src) {
    if (window.customElements && customElements.get("model-viewer")) return Promise.resolve();
    if (!libLoading) libLoading = new Promise(function (ok, ko) {
      var s = document.createElement("script"); s.type = "module"; s.src = src;
      s.onerror = ko; document.head.appendChild(s);
      customElements.whenDefined("model-viewer").then(ok);
    });
    return libLoading;
  };
  var paint = function () {
    if (!viewer || !viewer.model) return;
    var c = color(); if (!c) return;
    (viewer.model.getMaterialByName("rack") || viewer.model.materials[0]).pbrMetallicRoughness.setBaseColorFactor(c);
    viewer.exposure = c.toLowerCase() === "#17171a" ? 1.1 : 0.85;  // el blanco se quema con la misma luz
  };
  var buildViewer = function (t) {
    var d = t.dataset, mv = document.createElement("model-viewer");
    var attrs = { src: d["3d"], alt: d.alt, "camera-controls": "", "touch-action": "pan-y", ar: "", "ar-modes": "webxr scene-viewer quick-look",
      "ar-scale": "fixed", "camera-orbit": "35deg 68deg 0.68m", "min-camera-orbit": "auto 0deg 0.35m", "max-camera-orbit": "auto 172deg 1.3m",
      "field-of-view": "28deg", "tone-mapping": "neutral", exposure: "1.1", "shadow-intensity": "0.9", "shadow-softness": "0.8",
      "environment-image": "neutral", "interaction-prompt": "none" };
    Object.keys(attrs).forEach(function (k) { mv.setAttribute(k, attrs[k]); });
    mv.innerHTML = '<button slot="ar-button" class="pd-ar" type="button">' + d.ar + '</button>' +
      '<div slot="progress-bar" class="pd-3d-load"></div>';
    // Vernier de espera: la quijada se abre con el progreso real de descarga del modelo.
    var vv = window.owVernier ? window.owVernier(d.load, true) : null, ld = mv.querySelector(".pd-3d-load");
    if (vv) ld.appendChild(vv.el); else ld.textContent = d.load;
    mv.addEventListener("progress", function (e) { if (vv && e.detail) vv.set(Math.min(0.94, e.detail.totalProgress)); });
    // Puntos de información: número sobre el modelo + barra inferior con el texto.
    var hs = []; try { hs = JSON.parse(d.hs || "[]"); } catch (e) {}
    hs.forEach(function (h, i) {
      var b = document.createElement("button");
      b.type = "button"; b.className = "pd-hs"; b.slot = "hotspot-" + h.k;
      b.setAttribute("data-position", h.p); b.setAttribute("data-normal", h.n);
      b.setAttribute("data-visibility-attribute", "visible");
      b.setAttribute("aria-label", h.t + ". " + h.d);
      var secret = h.k === "sign";
      if (secret) { b.className = "pd-hs pd-hs-sign"; b.textContent = "M."; b.tabIndex = -1; } else b.textContent = String(i + 1);
      b.addEventListener("click", function (e) { e.stopPropagation(); showInfo(i); if (secret) ev("secreto-firma-" + slug, "Encontró la firma · " + code); });
      mv.appendChild(b);
    });
    var active = -1;
    var showInfo = function (i) {
      var bar = mv.parentNode && mv.parentNode.querySelector(".pd-3d-info");
      if (!bar) return;
      active = (active === i) ? -1 : i;
      mv.querySelectorAll(".pd-hs").forEach(function (b, j) { b.classList.toggle("on", j === active); });
      if (active < 0) { bar.hidden = true; return; }
      var h = hs[active];
      bar.innerHTML = "<b>" + (h.k === "sign" ? "✦" : String(active + 1).padStart(2, "0")) + "</b><span><strong></strong> <em></em></span>";
      bar.querySelector("strong").textContent = h.t; bar.querySelector("em").textContent = h.d;
      bar.hidden = false;
    };
    mv.addEventListener("load", function () {
      if (vv) vv.done(); paint();
      setTimeout(function () { mv.querySelector(".pd-3d-load").hidden = true; }, vv ? 420 : 0);
    });
    // Vista "En la moto" (prueba): cambia el modelo por el rack montado en la moto en clay; sin puntos ni AR.
    if (d.moto) {
      var base = { src: d["3d"], target: "auto auto auto", orbit: attrs["camera-orbit"], min: attrs["min-camera-orbit"], max: attrs["max-camera-orbit"] };
      var moto = { src: d.moto, target: "0.45m 0.80m 0m", orbit: "58deg 66deg 3m", min: "auto 0deg 0.5m", max: "auto 172deg 6m" };
      var tb = document.createElement("button");
      tb.type = "button"; tb.className = "pd-moto-btn";
      tb.setAttribute("aria-pressed", "false"); tb.textContent = d.motoOn;
      var setMode = function (on) {
        var m = on ? moto : base, load = mv.querySelector(".pd-3d-load");
        mv.classList.toggle("pd-on-moto", on);
        tb.setAttribute("aria-pressed", on ? "true" : "false"); tb.textContent = on ? d.motoOff : d.motoOn;
        if (on) mv.removeAttribute("ar"); else mv.setAttribute("ar", "");
        active = -1; mv.querySelectorAll(".pd-hs").forEach(function (b) { b.classList.remove("on"); });
        var bar = mv.parentNode && mv.parentNode.querySelector(".pd-3d-info"); if (bar) bar.hidden = true;
        if (vv) { vv.reset(); vv.label(on ? d.motoLoad : d.load); } else load.textContent = on ? d.motoLoad : d.load;
        load.hidden = false;
        mv.setAttribute("min-camera-orbit", m.min); mv.setAttribute("max-camera-orbit", m.max);
        mv.setAttribute("camera-target", m.target); mv.setAttribute("camera-orbit", m.orbit);
        mv.src = m.src;
      };
      tb.addEventListener("click", function (e) {
        e.stopPropagation();
        var on = tb.getAttribute("aria-pressed") !== "true";
        if (on) ev("3d-moto-" + slug, "Ve el rack en la moto · " + code);
        setMode(on);
      });
      mv.addEventListener("load", function () { mv.jumpCameraToGoal && mv.jumpCameraToGoal(); });
      mv.appendChild(tb);
    }
    mv.addEventListener("error", function () { mv.querySelector(".pd-3d-load").textContent = d.err; });
    return mv;
  };
  var show3D = function (gal, on) {
    var stage = gal.querySelector(".pd-3d"), pic = gal.querySelector(".pd-main"), t3 = gal.querySelector("[data-3d]");
    if (!stage) return;
    if (on) {
      if (!viewer) viewer = buildViewer(t3);
      if (viewer.parentNode !== stage) {
        stage.innerHTML = ""; stage.appendChild(viewer);
        stage.insertAdjacentHTML("beforeend", '<p class="pd-3d-hint">' + t3.dataset.hint + '</p><p class="pd-3d-info" hidden></p>');
      }
      loadLib(t3.dataset.lib).catch(function () { viewer.querySelector(".pd-3d-load").textContent = t3.dataset.err; });
      paint();
    }
    stage.hidden = !on; pic.hidden = on;
    gal.querySelectorAll(".pd-thumb").forEach(function (x) { x.removeAttribute("aria-current"); });
  };
  gals.forEach(function (gal) {
    var srcs = gal.dataset.srcs.split("|"), main = gal.querySelector(".pd-main"), thumbs = gal.querySelectorAll(".pd-thumb");
    thumbs.forEach(function (t) {
      t.addEventListener("click", function () {
        if (t.hasAttribute("data-3d")) {
          if (!in3D) ev("3d-" + slug, "Abre 3D · " + code);
          in3D = true; show3D(gal, true); t.setAttribute("aria-current", "true"); return;
        }
        in3D = false; show3D(gal, false);
        var i = +t.dataset.i, img = main.querySelector("img"), src = main.querySelector("source");
        var timg = t.querySelector("img");
        src.srcset = srcs[i] + ".webp"; img.removeAttribute("srcset"); src.removeAttribute("sizes");
        img.src = srcs[i] + ".jpg"; img.alt = timg.alt;
        img.width = timg.width; img.height = timg.height;
        main.classList.toggle("tall", +timg.getAttribute("height") > +timg.getAttribute("width"));
        t.setAttribute("aria-current", "true");
      });
    });
  });
  var showGallery = function (i) {
    var hit = document.querySelector('.pd-gallery[data-variant="' + i + '"]') ? String(i) : "0";
    gals.forEach(function (g) {
      g.hidden = g.dataset.variant !== hit;
      if (!g.hidden && in3D) { show3D(g, true); g.querySelector("[data-3d]").setAttribute("aria-current", "true"); }
    });
    paint();
  };

  // Banda de plano: al entrar en pantalla se traza el dibujo, las cotas y los números cuentan.
  var bp = document.querySelector(".pd-bp");
  if (bp) {
    var still = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    var count = function (el, delay) {
      var to = parseFloat(el.dataset.to), dec = (el.dataset.to.split(".")[1] || "").length, t0 = null, dur = 900;
      el.textContent = (0).toFixed(dec);
      setTimeout(function () {
        var step = function (t) {
          if (t0 === null) t0 = t;
          var k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
          el.textContent = (to * e).toFixed(dec);
          if (k < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      }, delay);
    };
    var go = function () {
      bp.classList.add("on");
      if (still) return;
      bp.querySelectorAll(".bp-fig").forEach(function (f) {
        var d = parseFloat(getComputedStyle(f).getPropertyValue("--d")) * 1000 || 0;
        f.querySelectorAll(".bp-n").forEach(function (n) { count(n, d + 1600); });
      });
      bp.querySelectorAll(".bp-c").forEach(function (n, i) { count(n, 400 + i * 120); });
    };
    if (still || !("IntersectionObserver" in window)) bp.classList.add("on");
    else {
      bp.querySelectorAll(".bp-n,.bp-c").forEach(function (n) { n.textContent = (0).toFixed((n.dataset.to.split(".")[1] || "").length); });
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) { io.disconnect(); go(); } });
      }, { threshold: .3 });
      io.observe(bp);
    }
  }

  // Acabado elegido → se refleja en el panel y en el formulario.
  var dlg = document.getElementById("pd-dlg"), form = dlg && dlg.querySelector("form");
  var setVariant = function (v, i) {
    showGallery(i);
    var k = document.querySelectorAll('.pd-var input[name="variant"]')[i].dataset.key;
    if (i && !seenVariant[k]) { seenVariant[k] = 1; ev("acabado-" + slug + "-" + k, "Ve acabado · " + code + " · " + v); }
    if (!form) return;
    form.variant.value = v; form._subject.value = "Interés · " + form.dataset.code + " · " + v;
    dlg.querySelector("[data-variant-out]").textContent = v;
  };
  document.querySelectorAll('.pd-var input[name="variant"]').forEach(function (r, i) {
    r.addEventListener("change", function () { if (r.checked) setVariant(r.value, i); });
  });

  // Comprar → panel.
  var open = document.querySelector("[data-open]");
  if (open && dlg) {
    open.addEventListener("click", function () {
      ev("comprar-" + slug + "-" + key(), "Comprar · " + code + " · " + form.variant.value);
      if (dlg.showModal) dlg.showModal(); else dlg.setAttribute("open", "");
      setTimeout(function () { form.email.focus(); }, 50);
    });
    dlg.querySelectorAll("[data-close]").forEach(function (b) { b.addEventListener("click", function () { dlg.close(); }); });
    dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); });
  }

  // Envío a Formspree (sin montos: el filtro anti-spam los retiene).
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var msg = form.querySelector(".pd-msg"), btn = form.querySelector('button[type="submit"]');
      if (form._gotcha.value) return;
      if (!form.email.checkValidity()) { form.email.reportValidity(); return; }
      btn.disabled = true; msg.textContent = ""; msg.classList.remove("err");
      var vv = window.owSending ? window.owSending(msg) : null;
      fetch(form.action, { method: "POST", headers: { Accept: "application/json" }, body: new FormData(form) })
        .then(function (r) {
          if (!r.ok) throw 0;
          ev("lista-" + slug + "-" + key(), "Se anota · " + code + " · " + form.variant.value + " · " + form.quantity.value);
          var fin = function () {
            form.classList.add("done");
            msg.textContent = form.dataset.ok.replace("{code}", form.dataset.code).replace("{variant}", form.variant.value);
          };
          if (vv) { vv.done(); setTimeout(fin, 450); } else fin();
        })
        .catch(function () { if (vv) vv.stop(); btn.disabled = false; msg.textContent = form.dataset.err; msg.classList.add("err"); });
    });
  }
})();
