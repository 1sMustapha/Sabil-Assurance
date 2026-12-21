/* Page Préférences d'affichage : thème et couleur enregistrés sur le compte */
document.addEventListener("DOMContentLoaded", function () {
  var UI = window.SabilUI;
  var Auth = window.SabilAuth;
  var Theme = window.SabilTheme;
  if (!window.SabilLayout || !window.SabilLayout.boot("preferences")) return;

  var user = Auth.getUser();
  if (!user) return;

  document.querySelectorAll("[data-icon]").forEach(function (el) {
    el.innerHTML = UI.icon(el.getAttribute("data-icon"));
  });

  if (!Theme) return;
  Theme.applyUser(user);

  var themeChoices = document.querySelectorAll("[data-theme-choice]");

  function syncThemeChoices() {
    var mode = Theme.current();
    themeChoices.forEach(function (button) {
      var selected = button.getAttribute("data-theme-choice") === mode;
      button.classList.toggle("is-selected", selected);
      button.setAttribute("aria-pressed", selected ? "true" : "false");
    });
  }

  themeChoices.forEach(function (button) {
    button.addEventListener("click", function () {
      var mode = button.getAttribute("data-theme-choice");
      Theme.apply(mode, true);
      syncThemeChoices();
      UI.toast(mode === "dark" ? "Thème sombre activé et enregistré." : "Thème clair activé et enregistré.", "success");
    });
  });

  syncThemeChoices();

  var reset = document.getElementById("preferences-reset");
  if (reset) {
    reset.addEventListener("click", function () {
      Theme.apply("light", true);
      Theme.applyAccent("blue", true);
      syncThemeChoices();
      UI.toast("Apparence réinitialisée : thème clair et bleu d'action.", "success");
    });
  }
});
