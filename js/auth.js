/* إدارة الجلسة والتحقق من صلاحيات الملف الشخصي */
window.SabilAuth = (function () {
  "use strict";
  const CFG = window.SabilConfig;
  const EXP_KEY = "sabil_assurance_session_expire_v1";
  const ATTEMPT_KEY = "sabil_assurance_login_attempts_v1";
  let memoryUser = null;

  function sessionHours() {
    const hours = Number(window.SabilSettings && window.SabilSettings.get("securite.sessionHeures", 12));
    return hours > 0 ? Math.min(hours, 168) : 12;
  }
  function saveSession(user) {
    memoryUser = user;
    try {
      window.localStorage.setItem(CFG.storage.session, JSON.stringify(user));
      window.localStorage.setItem(EXP_KEY, String(Date.now() + sessionHours() * 3600000));
    } catch (error) { /* ignore */ }
  }
  function clearSession() {
    memoryUser = null;
    try {
      window.localStorage.removeItem(CFG.storage.session);
      window.localStorage.removeItem(EXP_KEY);
    } catch (error) { /* ignore */ }
  }
  function getUser() {
    let expired = false;
    try {
      const until = Number(window.localStorage.getItem(EXP_KEY) || 0);
      expired = !!until && until < Date.now();
    } catch (error) { expired = false; }
    if (expired) { clearSession(); return null; }
    if (memoryUser) return memoryUser;
    try {
      const raw = window.localStorage.getItem(CFG.storage.session);
      if (raw) { memoryUser = JSON.parse(raw); return memoryUser; }
    } catch (error) { /* ignore */ }
    return null;
  }
  function attempts() {
    try { return JSON.parse(window.localStorage.getItem(ATTEMPT_KEY) || "{}") || {}; } catch (error) { return {}; }
  }
  function registerFailure() {
    const state = attempts();
    const limit = Number(window.SabilSettings && window.SabilSettings.get("securite.tentatives", 5)) || 5;
    state.count = (state.count || 0) + 1;
    if (state.count >= limit) {
      state.lockedUntil = Date.now() + 5 * 60000;
      state.count = 0;
    }
    try { window.localStorage.setItem(ATTEMPT_KEY, JSON.stringify(state)); } catch (error) { /* ignore */ }
  }
  function clearFailures() {
    try { window.localStorage.removeItem(ATTEMPT_KEY); } catch (error) { /* ignore */ }
  }
  function finishLogin(user) {
    user.initiales = window.SabilUI.initials(user.nom_complet);
    saveSession(user);
    if (window.SabilAudit && window.SabilAudit.record) {
      window.SabilAudit.record({
        action: "Connexion",
        entity: "Session",
        entity_id: user.id,
        label: "Connexion réussie",
        detail: "Espace " + (user.role || "utilisateur") + " · " + (user.email || "")
      });
    }
    setFlash("Bienvenue " + user.nom_complet.split(" ")[0] + ", votre espace est prêt.", "success");
    try { window.sessionStorage.removeItem("sabil_assurance_admin_origin_v1"); } catch (error) { /* ignore */ }
    return user;
  }
  function login(email, password) {
    const state = attempts();
    if (state.lockedUntil && state.lockedUntil > Date.now()) {
      const minutes = Math.max(1, Math.ceil((state.lockedUntil - Date.now()) / 60000));
      return { ok: false, message: "Trop de tentatives échouées. Réessayez dans " + minutes + " minute(s)." };
    }
    const result = window.SabilData.authenticate(email, password);
    if (result.ok) {
      clearFailures();
      if (result.user.preferences && result.user.preferences.twoFactor) {
        return {
          ok: true,
          requires2fa: true,
          userId: result.user.id,
          email: result.user.email,
          message: "Saisissez le code de sécurité à 6 chiffres de votre compte."
        };
      }
      finishLogin(result.user);
    } else {
      registerFailure();
    }
    return result;
  }
  function verify2fa(userId, code) {
    const state = attempts();
    if (state.lockedUntil && state.lockedUntil > Date.now()) {
      const minutes = Math.max(1, Math.ceil((state.lockedUntil - Date.now()) / 60000));
      return { ok: false, message: "Trop de tentatives échouées. Réessayez dans " + minutes + " minute(s)." };
    }
    const result = window.SabilData.verifyTwoFactor(userId, code);
    if (!result.ok) {
      registerFailure();
      return result;
    }
    clearFailures();
    finishLogin(result.user);
    return result;
  }
  function switchTo(user) {
    if (!user) return null;
    const current = getUser();
    if (current && current.role === "administrateur" && current.id !== user.id) {
      try { window.sessionStorage.setItem("sabil_assurance_admin_origin_v1", JSON.stringify(current)); } catch (error) { /* ignore */ }
    }
    user.initiales = window.SabilUI.initials(user.nom_complet);
    saveSession(user);
    if (window.SabilAudit && window.SabilAudit.record) {
      window.SabilAudit.record({
        action: "Changement de compte",
        entity: "Session",
        entity_id: user.id,
        label: "Bascule administrateur",
        detail: "Connexion en tant que " + user.nom_complet + " · " + (user.role || "")
      });
    }
    return user;
  }
  function adminOrigin() {
    try {
      const raw = window.sessionStorage.getItem("sabil_assurance_admin_origin_v1");
      if (!raw) return null;
      const user = JSON.parse(raw);
      return user && user.role === "administrateur" ? user : null;
    } catch (error) { return null; }
  }
  function restoreAdmin() {
    const admin = adminOrigin();
    if (!admin) return null;
    try { window.sessionStorage.removeItem("sabil_assurance_admin_origin_v1"); } catch (error) { /* ignore */ }
    saveSession(admin);
    return admin;
  }
  function updateSession(user) {
    if (!user) return null;
    user.initiales = window.SabilUI.initials(user.nom_complet);
    saveSession(user);
    return user;
  }
  function logout() {
    const current = getUser();
    if (current && window.SabilAudit && window.SabilAudit.record) {
      window.SabilAudit.record({
        action: "Déconnexion",
        entity: "Session",
        entity_id: current.id,
        label: "Déconnexion",
        detail: "Espace " + (current.role || "utilisateur") + " · " + (current.email || "")
      });
    }
    clearSession();
    try { window.sessionStorage.removeItem("sabil_assurance_admin_origin_v1"); } catch (error) { /* ignore */ }
    try { window.sessionStorage.setItem(CFG.storage.flash, JSON.stringify({ message: "Vous avez été déconnecté. À bientôt.", type: "info" })); } catch (error) { /* ignore */ }
    window.location.replace("login.html");
  }
  function setFlash(message, type) {
    try { window.sessionStorage.setItem(CFG.storage.flash, JSON.stringify({ message: message, type: type || "info" })); } catch (error) { /* ignore */ }
  }
  function takeFlash() {
    try {
      const raw = window.sessionStorage.getItem(CFG.storage.flash);
      if (!raw) return null;
      window.sessionStorage.removeItem(CFG.storage.flash);
      return JSON.parse(raw);
    } catch (error) { return null; }
  }
  function currentPage() {
    const file = window.location.pathname.split("/").pop() || "dashboard.html";
    const page = CFG.pages.find(function (p) { return p.href === file; });
    return page ? page.id : null;
  }
  function requireAuth() {
    const user = getUser();
    if (!user) {
      window.location.replace("login.html");
      return null;
    }
    return user;
  }
  function isAllowed(pageId) {
    const user = getUser();
    return !!user && window.SabilAccess.can(user.role, pageId);
  }
  function requireAccess(pageId) {
    const user = requireAuth();
    if (!user) return null;
    if (!window.SabilAccess.can(user.role, pageId)) {
      setFlash("Accès non autorisé : votre profil ne permet pas d'ouvrir la page « " + (CFG.getPage(pageId) ? CFG.getPage(pageId).label : pageId) + " ».", "error");
      window.location.replace(CFG.roleHome);
      return null;
    }
    return user;
  }
  function isClient() { const user = getUser(); return !!user && user.role === "client"; }
  function getClientId() { const user = getUser(); return user && user.role === "client" ? user.client_id : null; }

  return {
    login: login,
    verify2fa: verify2fa,
    switchTo: switchTo,
    adminOrigin: adminOrigin,
    restoreAdmin: restoreAdmin,
    logout: logout,
    getUser: getUser,
    updateSession: updateSession,
    requireAuth: requireAuth,
    requireAccess: requireAccess,
    isAllowed: isAllowed,
    currentPage: currentPage,
    getClientId: getClientId,
    isClient: isClient,
    setFlash: setFlash,
    takeFlash: takeFlash
  };
})();