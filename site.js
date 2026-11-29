/* =========================================================
   流光下载器 · 宣传页交互
   Vanilla JS only. No tracking, no external requests.
   ========================================================= */
(function () {
  "use strict";

  var doc = document;
  var reduceMotion = false;
  try {
    reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch (_) {}

  /* ---------- Tech background ---------- */

  function initCanvas() {
    var canvas = doc.getElementById("tech-canvas");
    if (!canvas || !canvas.getContext) return;

    var ctx = canvas.getContext("2d");
    var width = 0;
    var height = 0;
    var dpr = 1;
    var particles = [];
    var rafId = 0;
    var running = true;
    var mouse = { x: -9999, y: -9999, active: false };
    var palette = [
      "93, 218, 255",
      "113, 145, 255",
      "183, 140, 255",
      "130, 220, 255"
    ];

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      canvas.style.width = width + "px";
      canvas.style.height = height + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      var target = Math.round((width * height) / 26000);
      target = Math.max(26, Math.min(width < 700 ? 34 : 82, target));
      if (particles.length > target) particles.length = target;
      while (particles.length < target) {
        particles.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.24,
          vy: (Math.random() - 0.5) * 0.24,
          r: Math.random() * 1.35 + 0.45,
          a: Math.random() * 0.34 + 0.1,
          color: palette[Math.floor(Math.random() * palette.length)]
        });
      }
    }

    function paint(advance) {
      ctx.clearRect(0, 0, width, height);
      var i;
      for (i = 0; i < particles.length; i++) {
        var p = particles[i];
        if (advance) {
          p.x += p.vx;
          p.y += p.vy;
          if (p.x < -20) p.x = width + 20;
          if (p.x > width + 20) p.x = -20;
          if (p.y < -20) p.y = height + 20;
          if (p.y > height + 20) p.y = -20;
        }
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(" + p.color + "," + p.a + ")";
        ctx.fill();
      }

      for (i = 0; i < particles.length; i++) {
        var a = particles[i];
        for (var j = i + 1; j < particles.length; j++) {
          var b = particles[j];
          var dx = a.x - b.x;
          var dy = a.y - b.y;
          var dist2 = dx * dx + dy * dy;
          if (dist2 < 115 * 115) {
            var opacity = (1 - Math.sqrt(dist2) / 115) * 0.055;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.strokeStyle = "rgba(115, 190, 255," + opacity + ")";
            ctx.lineWidth = 0.65;
            ctx.stroke();
          }
        }
      }

      if (mouse.active) {
        for (i = 0; i < particles.length; i++) {
          var q = particles[i];
          var mdx = q.x - mouse.x;
          var mdy = q.y - mouse.y;
          var md = Math.sqrt(mdx * mdx + mdy * mdy);
          if (md < 170) {
            ctx.beginPath();
            ctx.moveTo(q.x, q.y);
            ctx.lineTo(mouse.x, mouse.y);
            ctx.strokeStyle = "rgba(116, 225, 255," + ((1 - md / 170) * 0.08) + ")";
            ctx.lineWidth = 0.6;
            ctx.stroke();
          }
        }
      }
    }

    function frame() {
      if (!running) return;
      paint(true);
      rafId = window.requestAnimationFrame(frame);
    }

    function onPointer(event) {
      mouse.x = event.clientX;
      mouse.y = event.clientY;
      mouse.active = true;
    }

    function onLeave() {
      mouse.active = false;
    }

    function start() {
      if (rafId) window.cancelAnimationFrame(rafId);
      if (reduceMotion) {
        paint(false);
        return;
      }
      running = true;
      frame();
    }

    resize();
    if (reduceMotion) {
      paint(false);
    } else {
      start();
    }

    var resizeTimer = 0;
    window.addEventListener("resize", function () {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(function () {
        resize();
        if (reduceMotion) paint(false);
      }, 120);
    }, { passive: true });

    window.addEventListener("pointermove", onPointer, { passive: true });
    doc.addEventListener("mouseleave", onLeave);

    doc.addEventListener("visibilitychange", function () {
      if (reduceMotion) return;
      if (doc.hidden) {
        running = false;
        if (rafId) window.cancelAnimationFrame(rafId);
        rafId = 0;
      } else {
        start();
      }
    });
  }

  /* ---------- Header state ---------- */

  function initHeader() {
    var header = doc.querySelector(".site-header");
    if (!header) return;
    function update() {
      if (window.scrollY > 12) header.classList.add("is-scrolled");
      else header.classList.remove("is-scrolled");
    }
    update();
    window.addEventListener("scroll", update, { passive: true });
  }

  /* ---------- Reveal on scroll ---------- */

  function initReveal() {
    if (reduceMotion || !("IntersectionObserver" in window)) return;
    var nodes = doc.querySelectorAll(
      ".hero-visual, .hero-strip, .race-panel, .stat-card, .feature-card, .download-card, .download-copy, .faq-list"
    );
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: "0px 0px -40px 0px" });

    Array.prototype.forEach.call(nodes, function (node, index) {
      node.classList.add("will-reveal");
      node.style.transitionDelay = Math.min(index % 4, 3) * 45 + "ms";
      observer.observe(node);
    });
  }

  /* ---------- Speed race ---------- */

  function initRace() {
    var panel = doc.getElementById("racePanel");
    var button = doc.getElementById("startRace");
    var result = doc.getElementById("raceResult");
    if (!panel || !button || !result) return;

    var slowBar = panel.querySelector('[data-bar="slow"]');
    var fastBar = panel.querySelector('[data-bar="fast"]');
    var slowPct = panel.querySelector('[data-pct="slow"]');
    var fastPct = panel.querySelector('[data-pct="fast"]');
    var running = false;
    var raf = 0;
    var startAt = 0;
    var FAST_MS = reduceMotion ? 1 : 2300;
    var SLOW_MS = reduceMotion ? 1 : 11500;
    var SLOW_STOP = 20;

    function setPct(slow, fast) {
      slowBar.style.width = slow + "%";
      fastBar.style.width = fast + "%";
      slowPct.textContent = Math.round(slow) + "%";
      fastPct.textContent = Math.round(fast) + "%";
    }

    function finish() {
      running = false;
      panel.classList.remove("is-running");
      button.disabled = false;
      button.innerHTML =
        '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12a8 8 0 1 1 2.4 5.7"/><path d="M4 18v-5h5"/></svg><span>重新对比</span>';
      result.classList.add("is-done");
      result.innerHTML = "同样的 <strong>2GB</strong> 文件，流光已经下载完，限速网盘还停在 <strong>" +
        SLOW_STOP + "%</strong>。时间差，就是每天被慢慢吃掉的那一点。";
    }

    function tick(now) {
      if (!running) return;
      var elapsed = Math.max(0, now - startAt);
      var fast = Math.min(100, (elapsed / FAST_MS) * 100);
      var slow = Math.min(SLOW_STOP, (elapsed / SLOW_MS) * 100);
      setPct(slow, fast);
      if (fast >= 100) {
        setPct(SLOW_STOP, 100);
        finish();
        return;
      }
      raf = window.requestAnimationFrame(tick);
    }

    function start() {
      if (running) return;
      if (raf) window.cancelAnimationFrame(raf);
      running = true;
      panel.classList.add("is-running");
      result.classList.remove("is-done");
      result.textContent = "计时中……同一份 2GB 文件，两条下载时间线正在拉开。";
      button.disabled = true;
      button.innerHTML =
        '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v10.5m0 0 4.2-4.2M12 13.5l-4.2-4.2M5 20h14"/></svg><span>正在对比…</span>';
      setPct(0, 0);
      startAt = (window.performance && performance.now) ? performance.now() : Date.now();
      if (reduceMotion) {
        window.setTimeout(function () {
          setPct(SLOW_STOP, 100);
          finish();
        }, 80);
      } else {
        raf = window.requestAnimationFrame(tick);
      }
    }

    button.addEventListener("click", start);
    // Show the eventual gap immediately, then let a click replay the race.
    setPct(18, 100);
    result.textContent = "同一份 2GB 文件，时间差大概是这样。点“开始速度对比”重播两条时间线。";
  }

  /* ---------- Copy SHA-256 ---------- */

  function showToast(text) {
    var toast = doc.getElementById("toast");
    if (!toast) return;
    toast.textContent = text;
    toast.classList.add("is-visible");
    window.clearTimeout(showToast.timer);
    showToast.timer = window.setTimeout(function () {
      toast.classList.remove("is-visible");
    }, 2400);
  }

  function fallbackCopy(text) {
    var area = doc.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.left = "-9999px";
    doc.body.appendChild(area);
    area.select();
    var ok = false;
    try {
      ok = doc.execCommand("copy");
    } catch (_) {}
    doc.body.removeChild(area);
    return ok;
  }

  function initCopy() {
    var button = doc.getElementById("copyHash");
    if (!button) return;
    button.addEventListener("click", function () {
      var text = button.getAttribute("data-copy") || "";
      var done = function (ok) {
        if (ok) {
          button.textContent = "已复制";
          showToast("SHA-256 已复制到剪贴板");
          window.setTimeout(function () { button.textContent = "复制"; }, 1800);
        } else {
          showToast("复制失败，请手动选择下方校验值");
          button.textContent = "复制";
        }
      };
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(function () { done(true); }).catch(function () {
          done(fallbackCopy(text));
        });
      } else {
        done(fallbackCopy(text));
      }
    });
  }

  /* ---------- Button pointer shimmer ---------- */

  function initButtonShine() {
    if (reduceMotion) return;
    Array.prototype.forEach.call(doc.querySelectorAll(".btn"), function (button) {
      button.addEventListener("pointermove", function (event) {
        var rect = button.getBoundingClientRect();
        var x = ((event.clientX - rect.left) / rect.width) * 100;
        var y = ((event.clientY - rect.top) / rect.height) * 100;
        button.style.setProperty("--mx", x + "%");
        button.style.setProperty("--my", y + "%");
      }, { passive: true });
      button.addEventListener("pointerenter", function (event) {
        if (!event.pointerType || event.pointerType === "mouse" || event.pointerType === "pen") {
          button.classList.add("is-hovering");
          // Inline transform is a compatibility belt for embedded Chromium
          // shells that do not always recompute class-based hover styles.
          button.style.transform = "translateY(-4px)";
          button.style.boxShadow = "inset 0 1px 0 rgba(255,255,255,.55), 0 18px 38px rgba(65,144,255,.28), 0 0 34px rgba(155,119,255,.14)";
        }
      });
      button.addEventListener("pointerleave", function () {
        button.classList.remove("is-hovering");
        button.style.transform = "";
        button.style.boxShadow = "";
      });
      button.addEventListener("blur", function () {
        button.classList.remove("is-hovering");
      });
    });
  }

  function initYear() {
    var year = doc.getElementById("year");
    if (year) year.textContent = String(new Date().getFullYear());
  }

  function init() {
    initCanvas();
    initHeader();
    initReveal();
    initRace();
    initCopy();
    initButtonShine();
    initYear();
  }

  if (doc.readyState === "loading") {
    doc.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
