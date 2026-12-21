/* Page Sécurité du compte : e-mail, mot de passe et double authentification */
document.addEventListener("DOMContentLoaded", function () {
  var UI = window.SabilUI;
  var Auth = window.SabilAuth;
  var Data = window.SabilData;
  var CFG = window.SabilConfig;
  if (!window.SabilLayout || !window.SabilLayout.boot("securite")) return;

  var user = Auth.getUser();
  if (!user) return;

  document.querySelectorAll("[data-icon]").forEach(function (el) {
    el.innerHTML = UI.icon(el.getAttribute("data-icon"));
  });

  var minLength = Number(window.SabilSettings ? window.SabilSettings.get("securite.motDePasseMin", 8) : 8) || 8;
  var minHint = document.getElementById("password-min-hint");
  if (minHint) minHint.textContent = minLength + " caractères min.";

  var emailForm = document.getElementById("email-form");
  var emailInput = document.getElementById("security-email-input");
  var emailPassword = document.getElementById("email-password");
  var emailSummary = document.getElementById("security-email");
  var lastAccess = document.getElementById("security-last-access");
  var twofaSummary = document.getElementById("security-2fa-summary");
  var twofaState = document.getElementById("twofa-state");
  var twofaStateIcon = document.getElementById("twofa-state-icon");
  var twofaStateTitle = document.getElementById("twofa-state-title");
  var twofaStateHint = document.getElementById("twofa-state-hint");
  var twofaAction = document.getElementById("twofa-action");
  var twofaDialog = document.getElementById("twofa-dialog");
  var twofaForm = document.getElementById("twofa-form");
  var twofaTitle = document.getElementById("twofa-dialog-title");
  var twofaCopy = document.getElementById("twofa-dialog-copy");
  var twofaCodeFields = document.getElementById("twofa-code-fields");
  var twofaCode = document.getElementById("twofa-code");
  var twofaConfirm = document.getElementById("twofa-confirm");
  var twofaPassword = document.getElementById("twofa-password");
  var twofaSubmitLabel = document.querySelector("#twofa-submit .btn-skew__label");
  var twofaMode = "enable";

  function dateFr(value) {
    if (!value) return "—";
    var parts = String(value).slice(0, 10).split("-");
    return parts.length === 3 ? parts[2] + "/" + parts[1] + "/" + parts[0] : String(value);
  }
  function hasTwoFactor() { return !!(user.preferences && user.preferences.twoFactor); }

  function renderSummary() {
    if (emailSummary) emailSummary.textContent = user.email || "—";
    if (lastAccess) lastAccess.textContent = dateFr(user.dernier_acces);
    if (twofaSummary) twofaSummary.textContent = hasTwoFactor() ? "Activée" : "Désactivée";
    if (emailInput) emailInput.value = user.email || "";
  }

  function renderTwoFactor() {
    var enabled = hasTwoFactor();
    if (twofaState) twofaState.classList.toggle("is-on", enabled);
    if (twofaStateIcon) twofaStateIcon.innerHTML = UI.icon(enabled ? "lock" : "key");
    if (twofaStateTitle) twofaStateTitle.textContent = enabled ? "Double authentification activée" : "Double authentification désactivée";
    if (twofaStateHint) twofaStateHint.textContent = enabled
      ? "Un code à 6 chiffres est demandé à chaque connexion, en plus du mot de passe."
      : "Ajoutez un code de sécurité à 6 chiffres pour protéger l'accès à votre compte.";
    if (twofaAction) twofaAction.textContent = enabled ? "Désactiver" : "Activer";
    if (twofaSummary) twofaSummary.textContent = enabled ? "Activée" : "Désactivée";
  }

  renderSummary();
  renderTwoFactor();

  if (emailForm) {
    UI.bindForm(emailForm);
    emailForm.addEventListener("input", function () { UI.formMessage(emailForm, ""); });
    emailForm.addEventListener("submit", function (event) {
      event.preventDefault();
      UI.formMessage(emailForm, "");
      if (!UI.validate(emailForm)) return;
      var nextEmail = String(emailInput.value || "").trim().toLowerCase();
      if (!Data.verifyPassword(user.id, emailPassword.value)) {
        UI.formMessage(emailForm, "Le mot de passe actuel est incorrect.");
        UI.setFieldError(emailPassword, "Vérifiez votre mot de passe.");
        emailPassword.focus();
        return;
      }
      try {
        var updated = Data.updateProfil(user.id, {
          nom_complet: user.nom_complet,
          email: nextEmail,
          telephone: user.telephone,
          agence: user.agence
        });
        user = Auth.updateSession(updated);
        renderSummary();
        emailPassword.value = "";
        UI.clearValidation(emailForm);
        UI.toast("Adresse e-mail mise à jour.", "success");
      } catch (error) {
        UI.formMessage(emailForm, error.message || "Le changement d'adresse e-mail a échoué.");
      }
    });
  }

  var passwordForm = document.getElementById("password-form");
  if (passwordForm) {
    UI.bindForm(passwordForm);
    var actuel = document.getElementById("mdp-actuel");
    var nouveau = document.getElementById("mdp-nouveau");
    var confirmation = document.getElementById("mdp-confirmation");
    passwordForm.addEventListener("input", function () { UI.formMessage(passwordForm, ""); });
    passwordForm.addEventListener("submit", function (event) {
      event.preventDefault();
      UI.formMessage(passwordForm, "");
      if (!UI.validate(passwordForm)) return;
      if (nouveau.value.length < minLength) {
        UI.formMessage(passwordForm, "Le nouveau mot de passe doit contenir au moins " + minLength + " caractères.");
        nouveau.focus();
        return;
      }
      if (nouveau.value !== confirmation.value) {
        UI.formMessage(passwordForm, "La confirmation ne correspond pas au nouveau mot de passe.");
        confirmation.focus();
        return;
      }
      try {
        Data.changerMotDePasse(user.id, actuel.value, nouveau.value);
        passwordForm.reset();
        UI.clearValidation(passwordForm);
        UI.toast("Votre mot de passe a été modifié.", "success");
      } catch (error) {
        UI.formMessage(passwordForm, error.message || "Le changement de mot de passe a échoué.");
      }
    });
  }

  function openTwoFactorDialog(mode) {
    twofaMode = mode;
    twofaForm.reset();
    UI.clearValidation(twofaForm);
    UI.formMessage(twofaForm, "");
    var enable = mode === "enable";
    if (twofaTitle) twofaTitle.textContent = enable ? "Activer la double authentification" : "Désactiver la double authentification";
    if (twofaCopy) twofaCopy.textContent = enable
      ? "Choisissez un code de sécurité à 6 chiffres. Il vous sera demandé en plus de votre mot de passe."
      : "Pour désactiver la protection, confirmez avec votre mot de passe actuel.";
    if (twofaCodeFields) twofaCodeFields.hidden = !enable;
    if (twofaCode) twofaCode.required = enable;
    if (twofaConfirm) twofaConfirm.required = enable;
    if (twofaSubmitLabel) twofaSubmitLabel.textContent = enable ? "Activer la 2FA" : "Désactiver la 2FA";
    UI.openDialog(twofaDialog);
    window.setTimeout(function () {
      if (enable && twofaCode) twofaCode.focus();
      else if (twofaPassword) twofaPassword.focus();
    }, 60);
  }

  if (twofaAction) {
    twofaAction.addEventListener("click", function () {
      openTwoFactorDialog(hasTwoFactor() ? "disable" : "enable");
    });
  }

  if (twofaForm) {
    UI.bindForm(twofaForm);
    twofaForm.addEventListener("input", function () { UI.formMessage(twofaForm, ""); });
    twofaForm.addEventListener("submit", function (event) {
      event.preventDefault();
      UI.formMessage(twofaForm, "");
      if (!UI.validate(twofaForm)) return;
      if (!Data.verifyPassword(user.id, twofaPassword.value)) {
        UI.formMessage(twofaForm, "Le mot de passe actuel est incorrect.");
        UI.setFieldError(twofaPassword, "Vérifiez votre mot de passe.");
        twofaPassword.focus();
        return;
      }
      var code = "";
      if (twofaMode === "enable") {
        code = String(twofaCode.value || "").replace(/\D/g, "");
        var confirmation = String(twofaConfirm.value || "").replace(/\D/g, "");
        if (!/^\d{6}$/.test(code)) {
          UI.formMessage(twofaForm, "Le code de sécurité doit contenir exactement 6 chiffres.");
          twofaCode.focus();
          return;
        }
        if (code !== confirmation) {
          UI.formMessage(twofaForm, "La confirmation du code ne correspond pas.");
          twofaConfirm.focus();
          return;
        }
      }
      try {
        var updated = Data.setTwoFactor(user.id, twofaMode === "enable" ? code : null);
        user = Auth.updateSession(updated);
        UI.closeDialog(twofaDialog);
        renderTwoFactor();
        UI.toast(twofaMode === "enable" ? "Double authentification activée." : "Double authentification désactivée.", "success");
      } catch (error) {
        UI.formMessage(twofaForm, error.message || "La modification de la double authentification a échoué.");
      }
    });
  }
});
