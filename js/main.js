// Scrollstory: laat elementen met class "reveal" inschuiven en toont de voortgangsbalk.
// Je hoeft hier normaal niets aan te passen.

(function () {
  // 1. Inschuiven bij scrollen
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
      // kleine vertraging voor elementen die tegelijk in beeld komen
      el.style.transitionDelay = (i % 3) * 80 + "ms";
      observer.observe(el);
    });
  } else {
    items.forEach(function (el) { el.classList.add("is-visible"); });
  }

  // 2. Voortgangsbalk
  var bar = document.getElementById("progress");
  function updateProgress() {
    var max = document.documentElement.scrollHeight - window.innerHeight;
    var ratio = max > 0 ? window.scrollY / max : 0;
    bar.style.transform = "scaleX(" + ratio + ")";
  }
  window.addEventListener("scroll", updateProgress, { passive: true });
  updateProgress();
})();
