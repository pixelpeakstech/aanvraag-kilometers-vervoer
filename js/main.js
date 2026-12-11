// Scrollstory: inschuif-animatie, voortgangsbalk en de scroll-gestuurde reiskaart.
// De inhoud van de reis staat in js/data.js.

(function () {
  var S = window.STORY;
  var NS = "http://www.w3.org/2000/svg";

  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function svg(name, attrs, parent) {
    var e = document.createElementNS(NS, name);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  // Minuten netjes weergeven: vanaf 60 minuten als uren en minuten (bv. "1 uur 10 min")
  function fmt(m) {
    m = Math.round(m);
    if (m < 60) return m + " min";
    var h = Math.floor(m / 60), r = m % 60;
    return h + " uur" + (r ? " " + r + " min" : "");
  }
  function fmtRange(a, b) {
    if (a === b) return fmt(a);
    var ha = Math.floor(a / 60), hb = Math.floor(b / 60);
    if (a >= 60 && ha === hb && a % 60 !== 0) return ha + " uur " + (a % 60) + "–" + (b % 60) + " min";
    return fmt(a) + " – " + fmt(b);
  }
  function range(l) { return fmtRange(l.min, l.max); }

  // ---------- 1. Reiskaart opbouwen ----------
  var map = document.getElementById("map");
  var sec = document.getElementById("reis");

  var legs = S.legs, stops = S.stops;
  var totalDur = 0, totalMin = 0, totalMax = 0, totalEnergy = 0;
  legs.forEach(function (l) {
    l.dur = (l.min + l.max) / 2;
    l.start = totalDur;
    totalDur += l.dur;
    totalMin += l.min; totalMax += l.max; totalEnergy += l.energy;
  });
  var totalLabel = fmtRange(totalMin, totalMax);

  if (map && sec) {
    svg("rect", { x: 0, y: 0, width: 600, height: 560, rx: 24, "class": "map__bg" }, map);

    // Rechtstreekse lijn voor het busje (eerste en laatste plaats)
    var a = stops[0], z = stops[stops.length - 1];
    var taxiPath = svg("path", { d: "M" + a.x + " " + a.y + " L" + z.x + " " + z.y, "class": "taxi-line" }, map);
    var taxiLen = taxiPath.getTotalLength();
    taxiPath.style.strokeDasharray = taxiLen;
    taxiPath.style.strokeDashoffset = taxiLen;
    var taxiLabel = svg("text", { x: (a.x + z.x) / 2 + 16, y: (a.y + z.y) / 2 - 10, "class": "taxi-label" }, map);
    taxiLabel.textContent = "busje";

    // Stappen als lijnen
    legs.forEach(function (l) {
      if (l.mode === "wait") return;
      var p0 = stops[l.from], p1 = stops[l.to];
      var mx = (p0.x + p1.x) / 2, my = (p0.y + p1.y) / 2;
      var dx = p1.x - p0.x, dy = p1.y - p0.y;
      var cx = mx - dy * (l.curve || 0), cy = my + dx * (l.curve || 0);
      var d = "M" + p0.x + " " + p0.y + " Q" + cx + " " + cy + " " + p1.x + " " + p1.y;
      svg("path", { d: d, "class": "leg-base" }, map);
      l.path = svg("path", { d: d, "class": "leg-fill leg-fill--" + l.mode }, map);
      l.len = l.path.getTotalLength();
      l.path.style.strokeDasharray = l.len;
      l.path.style.strokeDashoffset = l.len;

      // kleine streepjes voor de stops onderweg
      if (l.stops) {
        for (var i = 1; i <= l.stops; i++) {
          var pt = l.path.getPointAtLength(l.len * i / (l.stops + 1));
          svg("circle", { cx: pt.x, cy: pt.y, r: 3.5, "class": "tick" }, map);
        }
        var mid = l.path.getPointAtLength(l.len / 2);
        var before = l.path.getPointAtLength(l.len / 2 - 2), after = l.path.getPointAtLength(l.len / 2 + 2);
        var nx = -(after.y - before.y), ny = after.x - before.x, nl = Math.sqrt(nx * nx + ny * ny) || 1;
        var side = l.side || 1;
        var ox = nx / nl * side, oy = ny / nl * side;
        l.time = svg("text", {
          x: mid.x + ox * 22, y: mid.y + oy * 22 + 6,
          "class": "leg-time", "text-anchor": ox > 0.3 ? "start" : (ox < -0.3 ? "end" : "middle")
        }, map);
        l.time.textContent = range(l) + " · " + l.stops + " stops";
      }
    });

    // Plaatsen
    stops.forEach(function (s, i) {
      s.g = svg("g", { "class": "stop" }, map);
      svg("circle", { cx: s.x, cy: s.y, r: 8, "class": "stop__dot" }, s.g);
      var t = svg("text", {
        x: s.x + s.label.dx, y: s.y + s.label.dy, "text-anchor": s.label.anchor, "class": "stop__name"
      }, s.g);
      t.textContent = s.name;
    });

    // Wachten (halo + label bij de plaats van de wachttijd)
    legs.forEach(function (l) {
      if (l.mode !== "wait") return;
      var s = stops[l.at];
      l.ring = svg("circle", { cx: s.x, cy: s.y, r: 18, "class": "wait-ring" }, map);
      l.time = svg("text", { x: s.x, y: s.y + 52, "text-anchor": "middle", "class": "leg-time" }, map);
      l.time.textContent = range(l) + " wachten";
    });

    // De stip
    var halo = svg("circle", { r: 16, "class": "dot__halo" }, map);
    var dot = svg("circle", { r: 8, "class": "dot" }, map);

    // ---------- 2. Paneel ----------
    var clockEl = document.getElementById("clock");
    function setClock(str) { clockEl.innerHTML = str.replace(/(uur|min)/g, "<small>$1</small>"); }
    var titleEl = document.getElementById("legTitle");
    var textEl = document.getElementById("legText");
    var energyFill = document.getElementById("energyFill");
    var estTag = document.getElementById("estimateTag");
    var lastKey = "";

    function setText(key, title, text) {
      if (key === lastKey) return;
      lastKey = key;
      titleEl.textContent = title;
      textEl.textContent = text;
    }

    var JOURNEY_END = 0.85, TAXI_START = 0.88;

    function update() {
      var r = sec.getBoundingClientRect();
      var max = sec.offsetHeight - window.innerHeight;
      var p = max > 0 ? clamp(-r.top / max, 0, 1) : 0;
      var jp = clamp(p / JOURNEY_END, 0, 1);
      var tp = clamp((p - TAXI_START) / (1 - TAXI_START), 0, 1);
      var t = jp * totalDur;

      var current = legs[0], cost = 0, pos = { x: stops[0].x, y: stops[0].y };
      stops.forEach(function (s) { s.on = false; });
      stops[0].on = true;

      legs.forEach(function (l, i) {
        var frac = clamp((t - l.start) / l.dur, 0, 1);
        if (t >= l.start) current = l;
        cost += l.energy * frac;
        if (l.path) {
          l.path.style.strokeDashoffset = l.len * (1 - frac);
          if (frac >= 1) stops[l.to].on = true;
          if (l.time) l.time.classList.toggle("is-on", frac > 0);
          if (t >= l.start && (t < l.start + l.dur || i === legs.length - 1)) {
            pos = l.path.getPointAtLength(l.len * frac);
          }
        } else {
          // wachten
          var s = stops[l.at];
          if (t >= l.start && t < l.start + l.dur) pos = { x: s.x, y: s.y };
          l.ring.classList.toggle("is-on", t >= l.start && t < l.start + l.dur);
          l.time.classList.toggle("is-on", frac > 0);
        }
      });

      stops.forEach(function (s) { s.g.classList.toggle("is-on", s.on); });
      dot.setAttribute("cx", pos.x); dot.setAttribute("cy", pos.y);
      halo.setAttribute("cx", pos.x); halo.setAttribute("cy", pos.y);

      // Busje
      taxiPath.style.strokeDashoffset = taxiLen * (1 - tp);
      taxiLabel.classList.toggle("is-on", tp > 0.6);
      map.classList.toggle("map--taxi", tp > 0);

      // Klok, energie en tekst
      var remaining = 100 - cost, estimate = false;
      if (tp > 0) {
        setClock(fmt(S.taxi.minutes));
        estimate = !!S.taxi.estimate;
        remaining = 100 - S.taxi.energy;
        setText("taxi", S.taxi.title, S.taxi.text);
      } else if (jp >= 1) {
        setClock(totalLabel);
        setText("arrival", S.arrival.title, S.arrival.text);
      } else {
        setClock(fmt(t));
        setText("leg" + legs.indexOf(current), current.title, current.text);
      }
      energyFill.style.width = clamp(remaining, 0, 100) + "%";
      energyFill.classList.toggle("is-low", remaining < 40);
      estTag.hidden = !estimate;
    }

    var ticking = false;
    function onScroll() {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () { ticking = false; update(); });
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    update();
  }

  // ---------- 3. Overzicht na de kaart: heen en terug ----------
  var cmp = document.getElementById("compare");
  if (cmp) {
    var taxiT = S.taxi.minutes;
    var scale = Math.max(totalMax, taxiT) * 2;
    var modes = [
      { cls: "ov", name: "Openbaar vervoer", way: totalLabel,
        total: fmtRange(totalMin * 2, totalMax * 2), w: totalMax / scale * 100,
        e: totalEnergy, tag: "" },
      { cls: "taxi", name: "Busje", way: "ca. " + fmt(taxiT),
        total: "ca. " + fmt(taxiT * 2), w: taxiT / scale * 100,
        e: S.taxi.energy, tag: S.taxi.estimate ? "schatting" : "" }
    ];
    var energyTag = S.energyIsPlaceholder ? " <em>(indicatief)</em>" : "";

    modes.forEach(function (m) {
      var d = document.createElement("div");
      d.className = "cmp";
      d.innerHTML =
        '<div class="cmp__head"><h3>' + m.name + '</h3>' +
        (m.tag ? '<span class="tag">' + m.tag + '</span>' : '') + '</div>' +

        '<div class="cmp__line"><span class="cmp__label">Tijd, heen en terug</span>' +
        '<div class="bar bar--stack">' +
        '<i class="seg seg--' + m.cls + '" style="--w:' + m.w + '%"></i>' +
        '<i class="seg seg--' + m.cls + ' seg--back" style="--w:' + m.w + '%"></i></div>' +
        '<div class="cmp__split"><span>Heen <b>' + m.way + '</b></span><span>Terug <b>' + m.way + '</b></span></div>' +
        '<strong class="cmp__total">' + m.total + '</strong></div>' +

        '<div class="cmp__line"><span class="cmp__label">Energie verbruikt' + energyTag + '</span>' +
        '<div class="bar bar--stack">' +
        '<i class="seg seg--energy" style="--w:' + m.e + '%"></i>' +
        '<i class="seg seg--energy seg--back" style="--w:' + m.e + '%"></i></div>' +
        '<div class="cmp__split"><span>Heen <b>' + m.e + '%</b></span><span>Terug <b>' + m.e + '%</b></span></div>' +
        '<strong class="cmp__total">' + (m.e * 2) + '% van zijn energie</strong></div>';
      cmp.appendChild(d);
    });

    // Samenvatting: wat kost het extra?
    var extraMin = totalMin * 2 - taxiT * 2, extraMax = totalMax * 2 - taxiT * 2;
    var extraE = (totalEnergy - S.taxi.energy) * 2;
    var sum = document.createElement("div");
    sum.className = "summary";
    sum.innerHTML =
      '<p class="summary__lead">Samen, heen en terug, kost het openbaar vervoer extra:</p>' +
      '<div class="summary__grid">' +
      '<div><strong>+ ca. ' + fmt((extraMin + extraMax) / 2) + '</strong><span>reistijd' +
      (S.taxi.estimate ? ' <em>(schatting)</em>' : '') + '</span></div>' +
      '<div><strong>+ ' + extraE + '%</strong><span>van zijn energie' + energyTag + '</span></div>' +
      '</div>';
    cmp.appendChild(sum);

    if (S.energyIsPlaceholder) {
      var n = document.getElementById("energyNote");
      if (n) n.textContent = S.energyNote;
    }
  }

  // ---------- 4. Inschuiven bij scrollen ----------
  var items = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15 });
    items.forEach(function (el, i) {
      el.style.transitionDelay = (i % 3) * 80 + "ms";
      observer.observe(el);
    });
  } else {
    items.forEach(function (el) { el.classList.add("is-visible"); });
  }

  // ---------- 5. Voortgangsbalk ----------
  var bar = document.getElementById("progress");
  function updateProgress() {
    var max = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.transform = "scaleX(" + (max > 0 ? window.scrollY / max : 0) + ")";
  }
  window.addEventListener("scroll", updateProgress, { passive: true });
  updateProgress();
})();
