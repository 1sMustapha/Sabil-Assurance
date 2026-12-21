/* الصفحة التعريفية: الثيم والظهور التدريجي */
document.addEventListener("DOMContentLoaded", function () {
  if (window.SabilSettings) window.SabilSettings.init();
  if (window.SabilTheme) {
    window.SabilTheme.bind();
    window.SabilTheme.sync();
  }
  if (window.SabilUI) {
    window.SabilUI.bindDialogs();
    document.querySelectorAll("[data-open-dialog]").forEach(function (button) {
      button.addEventListener("click", function () {
        window.SabilUI.openDialog(button.getAttribute("data-open-dialog"));
      });
    });
  }

  var year = document.querySelector("[data-current-year]");
  if (year) year.textContent = String(new Date().getFullYear());

  var nodes = Array.prototype.slice.call(document.querySelectorAll(".reveal"));
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!nodes.length || reduce || !("IntersectionObserver" in window)) {
    nodes.forEach(function (node) { node.classList.add("is-visible"); });
    return;
  }

  document.documentElement.classList.add("js-reveal");
  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-visible");
      observer.unobserve(entry.target);
    });
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
  nodes.forEach(function (node) { observer.observe(node); });
});
