/* إعدادات التطبيق: الصلاحيات، المسارات، التسميات */
window.SabilConfig = {
  appName: "Sabil Assurance",
  version: "1.0",
  storage: {
    db: "sabil_assurance_db_v1",
    session: "sabil_assurance_session_v1",
    flash: "sabil_assurance_flash_v1"
  },
  roles: {
    administrateur: { label: "Administrateur", short: "Admin" },
    agent: { label: "Agent / Conseiller", short: "Agent" },
    gestionnaire: { label: "Gestionnaire sinistres", short: "Sinistres" },
    client: { label: "Client", short: "Client" }
  },
  pages: [
    { id: "dashboard", label: "Tableau de bord", href: "dashboard.html", section: "PLATEFORME", icon: "dashboard" },
    { id: "clients", label: "Clients", href: "clients.html", section: "PLATEFORME", icon: "clients" },
    { id: "vehicules", label: "Véhicules", href: "vehicules.html", section: "PLATEFORME", icon: "vehicules" },
    { id: "mes-vehicules", label: "Mes voitures", href: "mes-vehicules.html", section: "PLATEFORME", icon: "vehicules" },
    { id: "devis", label: "Devis", href: "devis.html", section: "PLATEFORME", icon: "devis" },
    { id: "polices", label: "Polices", clientLabel: "Mes contrats", href: "polices.html", section: "PLATEFORME", icon: "polices" },
    { id: "paiements", label: "Paiements", href: "paiements.html", section: "PLATEFORME", icon: "paiements" },
    { id: "sinistres", label: "Sinistres", clientLabel: "Mes sinistres", href: "sinistres.html", section: "PLATEFORME", icon: "sinistres" },
    { id: "utilisateurs", label: "Utilisateurs", href: "utilisateurs.html", section: "PARAMÈTRES", icon: "utilisateurs" },
    { id: "profil", label: "Modifier mon profil", href: "profil.html", section: "COMPTE", icon: "user", hiddenFromNav: true },
    { id: "securite", label: "Sécurité du compte", href: "securite.html", section: "COMPTE", icon: "lock", hiddenFromNav: true },
    { id: "preferences", label: "Préférences d'affichage", href: "preferences.html", section: "COMPTE", icon: "sun", hiddenFromNav: true },
    { id: "super-admin", label: "Super admin", href: "super-admin.html", section: "PARAMÈTRES", icon: "key", hiddenFromNav: true }
  ],
  access: {
    administrateur: ["dashboard", "clients", "vehicules", "devis", "polices", "paiements", "sinistres", "utilisateurs", "profil", "securite", "preferences", "super-admin"],
    agent: ["dashboard", "clients", "vehicules", "devis", "polices", "paiements", "profil", "securite", "preferences"],
    gestionnaire: ["dashboard", "sinistres", "profil", "securite", "preferences"],
    client: ["dashboard", "mes-vehicules", "polices", "sinistres", "profil", "securite", "preferences"]
  },
  canAccess(role, pageId) {
    if (role === "administrateur") return pageId !== "mes-vehicules";
    if (pageId === "dashboard" || pageId === "profil" || pageId === "securite" || pageId === "preferences") return true;
    if (role === "client" && pageId === "mes-vehicules") return true;
    const override = window.SabilSettings && window.SabilSettings.accessFor ? window.SabilSettings.accessFor(role) : null;
    if (override) return override.includes(pageId);
    return (this.access[role] || []).includes(pageId);
  },
  getPage(pageId) {
    return this.pages.find((page) => page.id === pageId) || null;
  },
  getRoleLabel(role) {
    return (this.roles[role] && this.roles[role].label) || "Profil";
  },
  allowedPages(role) {
    return this.pages.filter((page) => this.canAccess(role, page.id));
  },
  roleHome: "dashboard.html"
};


/* ===== الوضع الداكن / الفاتح وهوية الألوان ===== */
window.SabilTheme = (function () {
  const KEY = "sabil_assurance_theme_v2";
  const root = document.documentElement;
  const ACCENTS = {
    blue: { label: "Bleu d'action", swatch: "#0066cc" }
  };
  function normalizeAccent(value) { return ACCENTS[value] ? value : "blue"; }
  function sessionUser() {
    try {
      const raw = window.localStorage.getItem("sabil_assurance_session_v1");
      return raw ? JSON.parse(raw) : null;
    } catch (error) { return null; }
  }
  function saved() {
    try {
      const value = window.localStorage.getItem(KEY);
      return value === "dark" || value === "light" ? value : null;
    } catch (error) { return null; }
  }
  function savedAccent() {
    const user = sessionUser();
    return user && user.preferences ? normalizeAccent(user.preferences.accent) : "blue";
  }
  function syncButtons(mode) {
    document.querySelectorAll("[data-theme-toggle]").forEach(function (button) {
      const isDark = mode === "dark";
      button.setAttribute("aria-pressed", isDark ? "true" : "false");
      button.setAttribute("aria-label", isDark ? "Activer le mode clair" : "Activer le mode sombre");
      button.setAttribute("title", isDark ? "Mode clair" : "Mode sombre");
    });
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", mode === "dark" ? "#000000" : "#f5f5f7");
  }
  function syncAccent(accent) {
    document.querySelectorAll("[data-accent-choice]").forEach(function (button) {
      const selected = button.getAttribute("data-accent-choice") === accent;
      button.classList.toggle("is-selected", selected);
      button.setAttribute("aria-pressed", selected ? "true" : "false");
    });
  }
  function remember(patch) {
    const user = sessionUser();
    if (!user || !window.SabilData || !window.SabilData.updatePreferences) return;
    try {
      const payload = Object.assign({}, patch);
      payload.theme = payload.theme || current();
      payload.accent = payload.accent || currentAccent();
      const updated = window.SabilData.updatePreferences(user.id, payload);
      if (window.SabilAuth && window.SabilAuth.updateSession) window.SabilAuth.updateSession(updated);
    } catch (error) { /* le thème reste appliqué localement */ }
  }
  function apply(mode, persist) {
    const next = mode === "dark" ? "dark" : "light";
    root.setAttribute("data-theme", next);
    root.style.colorScheme = next;
    if (persist) {
      try { window.localStorage.setItem(KEY, next); } catch (error) { /* ignore */ }
      remember({ theme: next });
    }
    syncButtons(next);
    return next;
  }
  function applyAccent(accent, persist) {
    const next = normalizeAccent(accent);
    root.setAttribute("data-accent", next);
    if (persist) remember({ accent: next });
    syncAccent(next);
    return next;
  }
  function applyUser(user) {
    const prefs = (user && user.preferences) || {};
    apply(prefs.theme || saved() || current(), false);
    applyAccent(prefs.accent || savedAccent(), false);
  }
  function current() {
    return root.getAttribute("data-theme") === "dark" ? "dark" : "light";
  }
  function currentAccent() { return normalizeAccent(root.getAttribute("data-accent")); }
  function toggle() {
    return apply(current() === "dark" ? "light" : "dark", true);
  }
  function bind() {
    if (bind.done) return;
    bind.done = true;
    document.addEventListener("click", function (event) {
      const button = event.target.closest("[data-theme-toggle]");
      if (!button) return;
      event.preventDefault();
      toggle();
    });
    document.addEventListener("click", function (event) {
      const choice = event.target.closest("[data-accent-choice]");
      if (!choice) return;
      event.preventDefault();
      const accent = applyAccent(choice.getAttribute("data-accent-choice"), true);
      const label = ACCENTS[accent] ? ACCENTS[accent].label : accent;
      if (window.SabilUI && window.SabilUI.toast) window.SabilUI.toast("Couleur « " + label + " » appliquée à votre compte.", "success");
    });
    syncButtons(current());
    syncAccent(currentAccent());
  }
  try { window.localStorage.removeItem("sabil_assurance_theme_v1"); } catch (error) { /* ignore */ }
  const initialUser = sessionUser();
  const initialPrefs = (initialUser && initialUser.preferences) || {};
  function systemPref() {
    try { return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"; } catch (error) { return "light"; }
  }
  apply(initialPrefs.theme || saved() || systemPref(), false);
  applyAccent(initialPrefs.accent || "blue", false);
  return {
    apply: apply,
    toggle: toggle,
    current: current,
    currentAccent: currentAccent,
    applyAccent: applyAccent,
    applyUser: applyUser,
    accents: ACCENTS,
    bind: bind,
    sync: function () { syncButtons(current()); syncAccent(currentAccent()); }
  };
})();
/* أدوات صغيرة مشتركة للتحقق من الصلاحيات */
window.SabilAccess = {
  can(role, pageId) {
    return window.SabilConfig.canAccess(role, pageId);
  },
  isStaff(role) {
    return ["administrateur", "agent", "gestionnaire"].includes(role);
  },
  isAdmin(role) {
    return role === "administrateur";
  }
};