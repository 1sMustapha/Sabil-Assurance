/* حقن الشريط العلوي والقائمة الجانبية في كل صفحة داخلية */
window.SabilLayout = (function () {
  "use strict";
  const CFG = window.SabilConfig;
  const UI = window.SabilUI;
  let booted = false;
  let currentUser = null;
  const RAIL_KEY = "sabil_assurance_sidebar_rail";

  function isRail() {
    try { return window.localStorage.getItem(RAIL_KEY) === "1"; } catch (error) { return false; }
  }
  function applyRail(collapsed) {
    document.body.classList.toggle("sidebar-collapsed", collapsed);
    const button = document.querySelector(".sidebar-toggle");
    if (button) {
      const label = collapsed ? "Développer le menu latéral" : "Réduire le menu latéral";
      button.setAttribute("aria-expanded", collapsed ? "false" : "true");
      button.setAttribute("aria-label", label);
      button.setAttribute("title", label);
    }
    try { window.localStorage.setItem(RAIL_KEY, collapsed ? "1" : "0"); } catch (error) { /* ignore */ }
  }

  function labelFor(page, role) {
    return role === "client" && page.clientLabel ? page.clientLabel : page.label;
  }
  function avatarHTML(user, extraClass) {
    const initials = UI.esc(user.initiales || UI.initials(user.nom_complet));
    return "<span class='avatar " + (extraClass || "") + "' aria-hidden='true'>" +
      (user.avatar ? "<img src='" + UI.esc(user.avatar) + "' alt=''>" : initials) +
    "</span>";
  }
  function topbarHTML(user, pageId) {
    const page = CFG.getPage(pageId);
    const pageLabel = page ? labelFor(page, user.role) : "Espace personnel";
    return "<div class='app-header__inner'>" +
      "<div class='app-header__brand'>" +
        "<button type='button' class='topbar-circle mobile-menu-button' data-action='open-sidebar' aria-label='Ouvrir le menu de navigation' aria-controls='app-sidebar' aria-expanded='false'>" + UI.icon("menu") + "</button>" +
        "<a class='brand app-header__logo' href='dashboard.html' aria-label='Sabil Assurance — Tableau de bord'>" + UI.brandLogo() + "</a>" +
        "<span class='topbar-page'>" + UI.esc(pageLabel) + "</span>" +
      "</div>" +
      "<div class='topbar-actions'>" +
        "<div class='topbar-tools'>" +
          "<a class='topbar-circle topbar-home' href='index.html' title='Page d’accueil' aria-label='Retour à la page d’accueil du site'>" + UI.icon("home") + "</a>" +
          "<button type='button' class='topbar-circle theme-toggle' data-theme-toggle aria-pressed='false' aria-label='Activer le mode sombre' title='Mode sombre'><span class='theme-icon theme-icon--moon'>" + UI.icon("moon") + "</span><span class='theme-icon theme-icon--sun'>" + UI.icon("sun") + "</span></button>" +
        "</div>" +
        "<div class='user-wrap'>" +
          "<button type='button' class='user-button' id='user-menu-button' aria-haspopup='menu' aria-expanded='false' aria-controls='user-menu' title='" + UI.esc(user.nom_complet + " — " + CFG.getRoleLabel(user.role)) + "' aria-label='" + UI.esc("Ouvrir le menu de " + user.nom_complet) + "'>" +
            avatarHTML(user) +
            "<span class='user-copy'><span class='user-name'>" + UI.esc(user.nom_complet) + "</span><span class='user-role'>" + UI.esc(CFG.getRoleLabel(user.role)) + "</span></span>" +
          "</button>" +
          "<div class='user-menu' id='user-menu' role='menu' aria-labelledby='user-menu-button' hidden>" +
            "<a class='user-menu__profile' role='menuitem' href='profil.html' aria-label='Voir mon profil'>" +
              avatarHTML(user) +
              "<span class='user-menu__identity'><span class='user-menu__name'>" + UI.esc(user.nom_complet) + "</span><span class='user-menu__role'>" + UI.esc(CFG.getRoleLabel(user.role)) + "</span><span class='user-menu__email'>" + UI.esc(user.email || "Espace sécurisé") + "</span></span>" +
              "<span class='user-menu__chevron'>" + UI.icon("chevron") + "</span>" +
            "</a>" +
            "<div class='user-menu__links'>" +
              "<a class='menu-item' role='menuitem' href='profil.html'>" + UI.icon("edit") + " Modifier mon profil</a>" +
              (user.role === "client" ? "<a class='menu-item' role='menuitem' href='mes-vehicules.html'>" + UI.icon("vehicules") + " Mes voitures</a>" : "") +
              "<a class='menu-item' role='menuitem' href='securite.html'>" + UI.icon("lock") + " Sécurité du compte</a>" +
              "<a class='menu-item' role='menuitem' href='preferences.html'>" + UI.icon("sun") + " Préférences d'affichage</a>" +
              (user.role === "administrateur" ? "<div class='user-menu__separator'></div><a class='menu-item' role='menuitem' href='super-admin.html'>" + UI.icon("key") + " Super admin</a><button type='button' class='menu-item' role='menuitem' data-action='switch-account'>" + UI.icon("switch") + " Changer de compte</button>" : "") +
              (user.role !== "administrateur" && window.SabilAuth.adminOrigin() ? "<div class='user-menu__separator'></div><button type='button' class='menu-item' role='menuitem' data-action='restore-admin'>" + UI.icon("key") + " Revenir au compte admin</button>" : "") +
            "</div>" +
            "<div class='user-menu__foot'>" +
              "<button type='button' class='menu-item' role='menuitem' data-action='open-help'>" + UI.icon("help") + " Aide et assistance</button>" +
              "<div class='user-menu__separator'></div>" +
              "<button type='button' class='menu-item menu-item--danger' role='menuitem' data-action='logout'>" + UI.icon("logout") + " Déconnexion</button>" +
            "</div>" +
          "</div>" +
        "</div>" +
      "</div>" +
    "</div>";
  }

  function sidebarHTML(user, pageId) {
    const pages = CFG.allowedPages(user.role).filter(function (page) { return !page.hiddenFromNav; });
    const platform = pages.filter(function (page) { return page.section !== "PARAMÈTRES"; });
    const admin = pages.filter(function (page) { return page.section === "PARAMÈTRES"; });
    function link(page) {
      const active = pageId === page.id;
      const text = labelFor(page, user.role);
      return "<a class='nav-link" + (active ? " is-active" : "") + "' href='" + page.href + "' title='" + UI.esc(text) + "'" + (active ? " aria-current='page'" : "") + ">" + UI.icon(page.icon) + "<span>" + UI.esc(text) + "</span></a>";
    }
    function accountLink(id, href, icon, label) {
      const active = pageId === id;
      return "<a class='nav-link" + (active ? " is-active" : "") + "' href='" + href + "' title='" + UI.esc(label) + "'" + (active ? " aria-current='page'" : "") + ">" + UI.icon(icon) + "<span>" + label + "</span></a>";
    }
    const cta = user.role === "client" || user.role === "gestionnaire"
      ? { href: "sinistres.html?action=nouveau", label: user.role === "client" ? "Déclarer un sinistre" : "Nouveau sinistre", icon: "sinistres" }
      : { href: "devis.html?action=nouveau", label: "Nouveau devis", icon: "devis" };
    const S = window.SabilSettings;
    const tel = S ? S.get("contact.telephone", "06 00 00 00 00") : "06 00 00 00 00";
    const telLink = String(S ? S.get("contact.telephone_lien", "0600000000") : "0600000000").replace(/[^0-9+]/g, "");
    return "<div class='sidebar-brand'>" +
      "<a class='brand' href='dashboard.html' aria-label='Sabil Assurance — Tableau de bord'>" + UI.brandLogo() + "</a>" +
      "<button type='button' class='icon-button sidebar-toggle' data-action='toggle-sidebar' aria-label='Réduire le menu latéral' aria-expanded='true' aria-controls='app-sidebar' title='Réduire le menu latéral'>" + UI.icon("menu") + "</button>" +
      "<button type='button' class='icon-button sidebar-close' data-action='close-sidebar' aria-label='Fermer le menu de navigation'>" + UI.icon("close", "h-4 w-4") + "</button>" +
    "</div>" +
    "<a class='sidebar-cta' href='" + cta.href + "' title='" + UI.esc(cta.label) + "'>" + UI.icon(cta.icon) + "<span>" + UI.esc(cta.label) + "</span></a>" +
    "<nav class='sidebar-nav' aria-label='Navigation principale'>" +
      "<p class='sidebar-heading'>Plateforme</p>" + platform.map(link).join("") +
      (admin.length ? "<p class='sidebar-heading'>Administration</p>" + admin.map(link).join("") : "") +
      "<div class='sidebar-divider'></div>" +
      "<p class='sidebar-heading'>Compte</p>" +
      accountLink("profil", "profil.html", "user", "Mon profil") +
      accountLink("securite", "securite.html", "lock", "Sécurité du compte") +
      accountLink("preferences", "preferences.html", "sun", "Préférences d'affichage") +
    "</nav>" +
    "<div class='sidebar-foot'>" +
      "<div class='sidebar-help'><p class='sidebar-help-label'>Assistance agence</p><p class='sidebar-help-text'>Agence de Berrechid<br><a href='tel:" + telLink + "'>" + UI.esc(tel) + "</a></p></div>" +
    "</div>";
  }

  function helpDialogHTML() {
    const S = window.SabilSettings;
    const site = S ? S.get("site.nom", "Sabil Assurance") : "Sabil Assurance";
    const tel = S ? S.get("contact.telephone", "06 00 00 00 00") : "06 00 00 00 00";
    const telLink = String(S ? S.get("contact.telephone_lien", "0600000000") : "0600000000").replace(/[^0-9+]/g, "");
    const mail = S ? S.get("contact.email", "contact@sabil.ma") : "contact@sabil.ma";
    const adresse = S ? S.get("contact.adresse", "Bd Hassan II, 26000 Berrechid") : "Bd Hassan II, 26000 Berrechid";
    const horaires = S ? S.get("contact.horaires", "Du lundi au vendredi, de 9h à 18h") : "Du lundi au vendredi, de 9h à 18h";
    return "<dialog class='app-dialog' id='help-dialog' data-size='sm' aria-labelledby='help-dialog-title'>" +
      "<div class='dialog-card'>" +
      "<header class='dialog-header'><div><p class='dialog-kicker'>" + UI.esc(site) + " · Agence de Berrechid</p><h2 class='dialog-title' id='help-dialog-title'>Aide et assistance</h2></div><button type='button' class='dialog-close' data-close-dialog aria-label='Fermer la fenêtre'>" + UI.icon("close") + "</button></header>" +
      "<div class='dialog-body'>" +
      "<p class='text-[13px] leading-6 text-gris'>Notre équipe vous accompagne " + UI.esc(horaires.toLowerCase()) + ", pour toute question sur vos devis, polices, paiements ou sinistres.</p>" +
      "<div class='mt-4 grid gap-2'>" +
        "<div class='rounded-lg border border-bordure bg-creme p-4'><p class='font-mono text-[9px] uppercase tracking-[.12em] text-gris'>Assistance téléphonique</p><a class='mt-1 block text-[14px] font-semibold' href='tel:" + telLink + "'>" + UI.esc(tel) + "</a></div>" +
        "<div class='rounded-lg border border-bordure bg-creme p-4'><p class='font-mono text-[9px] uppercase tracking-[.12em] text-gris'>Adresse e-mail</p><a class='mt-1 block text-[13px] font-semibold' href='mailto:" + UI.esc(mail) + "'>" + UI.esc(mail) + "</a></div>" +
        "<div class='rounded-lg border border-bordure bg-creme p-4'><p class='font-mono text-[9px] uppercase tracking-[.12em] text-gris'>Agence</p><p class='mt-1 text-[12.5px] font-medium leading-5'>" + UI.esc(adresse) + "</p></div>" +
      "</div>" +
      "<p class='mt-4 text-[11px] leading-5 text-gris'>Pour un sinistre, gardez votre numéro SIN et le nom du gestionnaire assigné à portée de main.</p>" +
      "</div>" +
      "<footer class='dialog-footer'><button type='button' class='btn-outline' data-close-dialog>Fermer</button></footer>" +
      "</div></dialog>";
  }

  function switchDialogHTML() {
    return "<dialog class='app-dialog' id='switch-account-dialog' data-size='md' aria-labelledby='switch-account-title'>" +
      "<div class='dialog-card'>" +
        "<header class='dialog-header'><div><p class='dialog-kicker'>Administration</p><h2 class='dialog-title' id='switch-account-title'>Changer de compte</h2></div><button type='button' class='dialog-close' data-close-dialog aria-label='Fermer la fenêtre'>" + UI.icon("close") + "</button></header>" +
        "<div class='dialog-body'>" +
          "<p class='text-[13px] leading-6 text-gris'>Ouvrez l'espace d'un utilisateur actif pour vérifier son expérience ou l'assister. Vous pourrez revenir à votre compte administrateur depuis le menu du profil.</p>" +
          "<div class='switch-account-search'><span>" + UI.icon("search") + "</span><input class='form-control' type='search' id='switch-account-search' placeholder='Rechercher un nom, un e-mail ou un rôle…' aria-label='Rechercher un compte'></div>" +
          "<div class='switch-account-list' id='switch-account-list' role='list'></div>" +
        "</div>" +
        "<footer class='dialog-footer'><button type='button' class='btn-outline' data-close-dialog>Annuler</button></footer>" +
      "</div></dialog>";
  }

  function renderSwitchAccounts(query) {
    const list = document.getElementById("switch-account-list");
    if (!list || !window.SabilData) return;
    const current = window.SabilAuth.getUser();
    const term = String(query || "").trim().toLowerCase();
    const users = window.SabilData.getUtilisateurs().filter(function (item) {
      if (!current || item.id === current.id || item.statut !== "Actif") return false;
      return !term || [item.nom_complet, item.email, CFG.getRoleLabel(item.role)].join(" ").toLowerCase().indexOf(term) >= 0;
    });
    if (!users.length) {
      list.innerHTML = "<div class='empty-state'><span class='empty-state__icon'>" + UI.icon("utilisateurs") + "</span><h3>Aucun compte trouvé</h3><p>Essayez un autre nom ou une autre adresse e-mail.</p></div>";
      return;
    }
    list.innerHTML = users.map(function (item) {
      return "<button type='button' class='switch-account-item' role='listitem' data-switch-user='" + UI.esc(item.id) + "'>" +
        avatarHTML(item, "switch-account-avatar") +
        "<span class='switch-account-identity'><span class='switch-account-name'>" + UI.esc(item.nom_complet) + "</span><span class='switch-account-mail'>" + UI.esc(item.email || "") + "</span></span>" +
        "<span class='switch-account-role'>" + UI.esc(CFG.getRoleLabel(item.role)) + "</span>" +
        UI.icon("arrowRight") +
      "</button>";
    }).join("");
  }

  function frDate(value) {
    if (!value) return "—";
    const m = String(value).match(/^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})/);
    return m ? m[3] + "/" + m[2] + "/" + m[1] + " à " + m[4] + ":" + m[5] : value;
  }

  function setSidebar(open) {
    const sidebar = document.getElementById("app-sidebar");
    const backdrop = document.getElementById("sidebar-backdrop");
    const trigger = document.querySelector("[data-action='open-sidebar']");
    if (!sidebar) return;
    sidebar.classList.toggle("is-open", open);
    if (backdrop) backdrop.classList.toggle("is-open", open);
    if (trigger) trigger.setAttribute("aria-expanded", open ? "true" : "false");
    document.body.classList.toggle("sidebar-open", open);
    if (open) {
      const closeButton = sidebar.querySelector("[data-action='close-sidebar']");
      if (closeButton) window.setTimeout(function () { closeButton.focus(); }, 80);
    } else {
      if (trigger) trigger.focus();
    }
  }
  function closeMenu() {
    const menu = document.getElementById("user-menu");
    const button = document.getElementById("user-menu-button");
    if (menu) menu.hidden = true;
    if (button) button.setAttribute("aria-expanded", "false");
  }
  function toggleMenu(focusFirst) {
    const menu = document.getElementById("user-menu");
    const button = document.getElementById("user-menu-button");
    if (!menu || !button) return;
    const willOpen = menu.hidden;
    menu.hidden = !willOpen;
    button.setAttribute("aria-expanded", willOpen ? "true" : "false");
    if (willOpen && focusFirst) {
      const first = menu.querySelector(".menu-item") || menu.querySelector("button");
      if (first) first.focus();
    }
  }

  function bindSwitchDialog() {
    const dialog = document.getElementById("switch-account-dialog");
    if (!dialog || dialog.dataset.bound) return;
    dialog.dataset.bound = "1";
    const search = document.getElementById("switch-account-search");
    if (search) search.addEventListener("input", function () { renderSwitchAccounts(search.value); });
    dialog.addEventListener("click", function (event) {
      const target = event.target.closest("[data-switch-user]");
      if (!target) return;
      const item = window.SabilData.getUtilisateurs().find(function (u) { return u.id === target.getAttribute("data-switch-user"); });
      if (!item) return;
      window.SabilAuth.switchTo(item);
      window.SabilAuth.setFlash("Session ouverte en tant que " + item.nom_complet + ". Utilisez « Revenir au compte admin » pour retrouver votre session.", "info");
      window.location.replace(CFG.roleHome);
    });
  }

  function bindEvents() {
    document.addEventListener("click", function (event) {
      const trigger = event.target.closest("[data-action]");
      if (trigger) {
        const action = trigger.getAttribute("data-action");
        if (action === "open-sidebar") { event.preventDefault(); setSidebar(true); return; }
        if (action === "close-sidebar") { event.preventDefault(); setSidebar(false); return; }
        if (action === "toggle-sidebar") {
          event.preventDefault();
          if (window.innerWidth >= 1024) applyRail(!document.body.classList.contains("sidebar-collapsed"));
          return;
        }
        if (action === "open-help") { event.preventDefault(); closeMenu(); UI.openDialog("help-dialog"); return; }
        if (action === "switch-account") { event.preventDefault(); closeMenu(); renderSwitchAccounts(""); UI.openDialog("switch-account-dialog"); return; }
        if (action === "restore-admin") {
          event.preventDefault(); closeMenu();
          const admin = window.SabilAuth.restoreAdmin();
          if (admin) {
            window.SabilAuth.setFlash("Vous avez repris votre compte administrateur.", "success");
            window.location.replace(CFG.roleHome);
          }
          return;
        }
        if (action === "logout") { event.preventDefault(); window.SabilAuth.logout(); return; }
      }
      if (event.target.closest("#user-menu-button")) { event.preventDefault(); toggleMenu(event.detail === 0); return; }
      if (!event.target.closest(".user-wrap")) closeMenu();
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") {
        closeMenu();
        if (window.innerWidth < 1024 && document.getElementById("app-sidebar") && document.getElementById("app-sidebar").classList.contains("is-open")) setSidebar(false);
      }
    });
    window.addEventListener("resize", function () {
      if (window.innerWidth >= 1024) {
        closeMenu();
        const sidebar = document.getElementById("app-sidebar");
        const backdrop = document.getElementById("sidebar-backdrop");
        if (sidebar) sidebar.classList.remove("is-open");
        if (backdrop) backdrop.classList.remove("is-open");
        const trigger = document.querySelector("[data-action='open-sidebar']");
        if (trigger) trigger.setAttribute("aria-expanded", "false");
        document.body.classList.remove("sidebar-open");
      }
    });
    const navigation = document.querySelector("#app-sidebar nav");
    if (navigation) navigation.addEventListener("click", function (event) { if (event.target.closest("a.nav-link")) setSidebar(false); });
  }

  function decorateFooter(user) {
    const footer = document.querySelector(".page-footer");
    if (!footer || footer.dataset.decorated) return;
    const nav = document.createElement("div");
    nav.className = "page-footer__links";
    nav.innerHTML = "<button type='button' data-action='open-help'>" + UI.icon("help") + "Aide et assistance</button>" +
      "<a href='profil.html'>" + UI.icon("user") + "Mon profil</a>" +
      (user.role === "administrateur" ? "<a href='super-admin.html'>" + UI.icon("key") + "Super admin</a>" : "");
    const last = footer.lastElementChild;
    if (last) footer.insertBefore(nav, last);
    else footer.appendChild(nav);
    footer.dataset.decorated = "1";
  }

  function boot(pageId) {
    if (booted) return true;
    const user = window.SabilAuth.requireAccess(pageId);
    if (!user) return false;
    if (window.SabilSettings) window.SabilSettings.init();
    currentUser = user;
    const header = document.getElementById("app-header");
    const sidebar = document.getElementById("app-sidebar");
    if (!header || !sidebar) return false;
    document.body.dataset.page = pageId;
    header.innerHTML = topbarHTML(user, pageId);
    sidebar.innerHTML = sidebarHTML(user, pageId);
    applyRail(isRail());
    let backdrop = document.getElementById("sidebar-backdrop");
    if (!backdrop) {
      backdrop = document.createElement("button");
      backdrop.type = "button";
      backdrop.id = "sidebar-backdrop";
      backdrop.className = "sidebar-backdrop";
      backdrop.setAttribute("aria-label", "Fermer le menu de navigation");
      backdrop.addEventListener("click", function () { setSidebar(false); });
      document.body.appendChild(backdrop);
    }
    if (!document.getElementById("help-dialog")) document.body.insertAdjacentHTML("beforeend", helpDialogHTML());
    if (user.role === "administrateur" && !document.getElementById("switch-account-dialog")) document.body.insertAdjacentHTML("beforeend", switchDialogHTML());
    UI.bindDialogs();
    if (window.SabilTheme) { window.SabilTheme.bind(); window.SabilTheme.applyUser(user); }
    bindEvents();
    bindSwitchDialog();
    booted = true;
    decorateFooter(user);
    const flash = window.SabilAuth.takeFlash();
    if (flash) window.setTimeout(function () { UI.toast(flash.message, flash.type); }, 300);
    return true;
  }

  return {
    boot: boot,
    closeSidebar: function () { setSidebar(false); },
    getUser: function () { return currentUser; }
  };
})();
