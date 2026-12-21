/* صفحة الدخول: التحقق، إظهار كلمة المرور، والنوافذ المساعدة */
document.addEventListener("DOMContentLoaded", function () {
  const UI = window.SabilUI;
  const form = document.getElementById("login-form");
  const submit = document.getElementById("login-submit");
  const password = document.getElementById("mot_de_passe");
  const toggle = document.getElementById("toggle-password");
  const twoFactorField = document.getElementById("login-2fa-field");
  const twoFactorCode = document.getElementById("login-2fa");
  const twoFactorBack = document.getElementById("login-2fa-back");
  let pending2fa = null;

  if (window.SabilSettings) window.SabilSettings.init();
  UI.bindDialogs();
  if (window.SabilTheme) window.SabilTheme.bind();
  if (window.SabilAuth.getUser()) { window.location.replace("dashboard.html"); return; }

  const flash = window.SabilAuth.takeFlash();
  if (flash) UI.toast(flash.message, flash.type);

  document.querySelectorAll("[data-open-dialog]").forEach(function (button) {
    button.addEventListener("click", function () { UI.openDialog(button.getAttribute("data-open-dialog")); });
  });

  /* فتح نافذة إنشاء الحساب مباشرة عند الوصول من الصفحة التعريفية */
  if (new URLSearchParams(window.location.search).get("register") === "1" && (!window.SabilSettings || window.SabilSettings.get("modules.inscription", true))) {
    var cleanUrl = new URL(window.location.href);
    cleanUrl.searchParams.delete("register");
    window.history.replaceState(null, "", cleanUrl.pathname + cleanUrl.search + cleanUrl.hash);
    window.setTimeout(function () {
      UI.openDialog("register-dialog");
      var firstField = document.getElementById("register-prenom");
      if (firstField) firstField.focus();
    }, 120);
  }

  if (toggle && password) {
    toggle.addEventListener("click", function () {
      const showing = password.type === "text";
      password.type = showing ? "password" : "text";
      toggle.textContent = showing ? "Afficher" : "Masquer";
      toggle.setAttribute("aria-pressed", showing ? "false" : "true");
      toggle.setAttribute("aria-label", showing ? "Afficher le mot de passe" : "Masquer le mot de passe");
      password.focus();
    });
  }

  function resetTwoFactor() {
    pending2fa = null;
    if (twoFactorField) twoFactorField.hidden = true;
    if (twoFactorCode) {
      twoFactorCode.required = false;
      twoFactorCode.value = "";
      twoFactorCode.removeAttribute("aria-invalid");
    }
    const emailField = document.getElementById("email");
    if (emailField) emailField.readOnly = false;
    if (password) password.readOnly = false;
  }

  if (twoFactorBack) {
    twoFactorBack.addEventListener("click", function () {
      resetTwoFactor();
      UI.formMessage(form, "");
      const emailField = document.getElementById("email");
      if (emailField) emailField.focus();
    });
  }

  if (form) {
    UI.bindForm(form);
    form.addEventListener("input", function () { UI.formMessage(form, ""); });
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      UI.formMessage(form, "");
      if (!UI.validate(form)) return;
      const email = document.getElementById("email").value.trim();
      const label = submit.querySelector(".btn-skew__label");
      const original = label.textContent;
      submit.disabled = true;
      label.textContent = pending2fa ? "Vérification…" : "Connexion en cours…";
      try {
        if (pending2fa) {
          const code = String(twoFactorCode.value || "").replace(/\D/g, "");
          if (!/^\d{6}$/.test(code)) {
            UI.formMessage(form, "Le code de sécurité doit contenir exactement 6 chiffres.");
            twoFactorCode.focus();
            return;
          }
          const verified = window.SabilAuth.verify2fa(pending2fa, code);
          if (!verified.ok) {
            UI.formMessage(form, verified.message);
            UI.setFieldError(twoFactorCode, "Code incorrect.");
            twoFactorCode.value = "";
            twoFactorCode.focus();
            return;
          }
          label.textContent = "Ouverture de l'espace…";
          window.setTimeout(function () { window.location.replace("dashboard.html"); }, 220);
          return;
        }
        const result = window.SabilAuth.login(email, password.value);
        if (!result.ok) {
          UI.formMessage(form, result.message);
          UI.setFieldError(document.getElementById("email"), "Vérifiez votre adresse e-mail.");
          UI.setFieldError(password, "Vérifiez votre mot de passe.");
          password.value = "";
          password.focus();
          return;
        }
        if (result.requires2fa) {
          pending2fa = result.userId;
          if (twoFactorField) twoFactorField.hidden = false;
          if (twoFactorCode) {
            twoFactorCode.required = true;
            twoFactorCode.value = "";
          }
          document.getElementById("email").readOnly = true;
          password.readOnly = true;
          UI.formMessage(form, "");
          UI.toast(result.message, "info");
          label.textContent = "Vérifier le code";
          if (twoFactorCode) twoFactorCode.focus();
          return;
        }
        label.textContent = "Ouverture de l'espace…";
        window.setTimeout(function () { window.location.replace("dashboard.html"); }, 220);
      } catch (error) {
        UI.formMessage(form, "Une erreur inattendue est survenue. Veuillez réessayer.");
      } finally {
        window.setTimeout(function () {
          submit.disabled = false;
          if (pending2fa) label.textContent = "Vérifier le code";
          else label.textContent = original;
        }, 900);
      }
    });
  }

  const forgot = document.getElementById("forgot-form");
  if (forgot) {
    UI.bindForm(forgot);
    forgot.addEventListener("submit", function (event) {
      event.preventDefault();
      if (!UI.validate(forgot)) return;
      UI.closeDialog("forgot-dialog");
      forgot.reset();
      UI.clearValidation(forgot);
      UI.toast("Votre demande de réinitialisation a été enregistrée. Un administrateur vous contactera.", "success");
    });
  }

  const register = document.getElementById("register-form");
  if (register) {
    UI.bindForm(register);
    register.addEventListener("submit", function (event) {
      event.preventDefault();
      if (window.SabilSettings && !window.SabilSettings.get("modules.inscription", true)) {
        UI.formMessage(register, "Les demandes de compte sont temporairement fermées. Contactez votre agence.");
        return;
      }
      if (!UI.validate(register)) return;
      const pwd = document.getElementById("register-password");
      const confirmation = document.getElementById("register-confirm");
      if (pwd.value.length < 8) {
        UI.setFieldError(pwd, "Le mot de passe doit contenir au moins 8 caractères.");
        pwd.focus();
        return;
      }
      if (pwd.value !== confirmation.value) {
        UI.setFieldError(confirmation, "Les mots de passe ne correspondent pas.");
        confirmation.focus();
        return;
      }
      const payload = {};
      new FormData(register).forEach(function (value, key) { payload[key] = String(value).trim(); });
      delete payload.confirmation;
      try {
        const request = window.SabilData.createDemandeInscription(payload);
        UI.closeDialog("register-dialog");
        register.reset();
        UI.clearValidation(register);
        UI.toast("Demande " + request.id + " enregistrée. Elle est en attente de validation par l'administration.", "success");
      } catch (error) {
        UI.formMessage(register, error.message || "Impossible d'envoyer votre demande. Réessayez.");
      }
    });
  }
});