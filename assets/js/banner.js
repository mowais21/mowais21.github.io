// Animated contour banner: slow drift, plus a bulge around the cursor.
(function () {
  "use strict";

  var svg = document.querySelector("svg.banner");
  if (!svg) return;

  var cfg = {
    drift: 0.25, // wave speed (radians per second)
    strength: 22, // largest distance a line moves away from the cursor (SVG units)
    radius: 110, // size of the area around the cursor (SVG units)
    ease: 0.08, // how fast the bulge follows the cursor (0..1 per frame)
  };

  var W = 800, STEP = 4, N = 14;
  var lines = Array.prototype.slice.call(svg.querySelectorAll("polyline"));
  if (lines.length !== N) return;

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)");

  // Mouse position in SVG units, eased toward the real position.
  var target = { x: 0, y: 0, on: 0 };
  var cur = { x: 0, y: 0, on: 0 };

  function waveY(k, x, t) {
    return (
      30 + k * 11 +
      14 * Math.sin(x / 90 + k * 0.35 + t) +
      8 * Math.sin(x / 37 - k * 0.6 - t * 1.6)
    );
  }

  // Lens bulge: points near the cursor move away from it in proportion to
  // their distance (dy), faded by a Gaussian. The push is zero at the
  // cursor's height and grows smoothly, so lines never jump or cross.
  // The largest push, at dy = sigma, equals `strength`.
  function draw(t) {
    var sigma = cfg.radius / 2;
    var inv2s2 = 1 / (2 * sigma * sigma);
    var A = Math.min(1.5, cfg.strength / (sigma * 0.6065)) * cur.on;
    for (var k = 0; k < N; k++) {
      var pts = [];
      for (var x = 0; x <= W; x += STEP) {
        var y = waveY(k, x, t);
        if (A > 0.001) {
          var dx = x - cur.x, dy = y - cur.y;
          y += dy * A * Math.exp(-(dx * dx + dy * dy) * inv2s2);
        }
        pts.push(x + "," + y.toFixed(1));
      }
      lines[k].setAttribute("points", pts.join(" "));
    }
  }

  function toSvg(e) {
    var p = svg.createSVGPoint();
    p.x = e.clientX;
    p.y = e.clientY;
    return p.matrixTransform(svg.getScreenCTM().inverse());
  }

  svg.addEventListener("pointermove", function (e) {
    if (e.pointerType !== "mouse") return; // hover only makes sense for a mouse
    var p = toSvg(e);
    target.x = p.x;
    target.y = p.y;
    if (!target.on) { cur.x = p.x; cur.y = p.y; }
    target.on = 1;
  });
  svg.addEventListener("pointerleave", function () { target.on = 0; });

  // Run only when the banner is on screen and the tab is visible.
  var visible = true, raf = 0, phase = 0, last = 0;

  function frame(now) {
    raf = 0;
    var dt = last ? Math.min((now - last) / 1000, 0.1) : 0;
    last = now;
    phase += dt * cfg.drift;
    var a = cfg.ease;
    cur.x += (target.x - cur.x) * a * 2;
    cur.y += (target.y - cur.y) * a * 2;
    cur.on += (target.on - cur.on) * a;
    draw(phase);
    start();
  }

  function start() {
    if (!raf && visible && !document.hidden && !reduce.matches) {
      raf = requestAnimationFrame(frame);
    }
  }
  function stop() {
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
    last = 0;
  }

  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (es) {
      visible = es[0].isIntersecting;
      visible ? start() : stop();
    }).observe(svg);
  }
  document.addEventListener("visibilitychange", function () {
    document.hidden ? stop() : start();
  });
  reduce.addEventListener("change", function () {
    if (reduce.matches) { stop(); draw(0); } else { start(); }
  });

  draw(0);
  start();
})();
