/* Espace super administrateur : paramètres avancés du site */
document.addEventListener("DOMContentLoaded", function () {
  var UI = window.SabilUI;
  var S = window.SabilSettings;
  var Data = window.SabilData;
  var Auth = window.SabilAuth;
  var CFG = window.SabilConfig;
  if (!window.SabilLayout || !window.SabilLayout.boot("super-admin")) return;

  var user = Auth.getUser();
  if (!user || user.role !== "administrateur") {
    Auth.setFlash("Cet espace est réservé au super administrateur.", "danger");
    window.location.replace("dashboard.html");
    return;
  }

  var ACCENT_LABELS = {
    "#0066cc": "Bleu d'action"
  };
  var pendingLogo;

  /* Navigation interne */
  var navButtons = Array.prototype.slice.call(document.querySelectorAll(".settings-nav__item"));
  navButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      var target = button.getAttribute("data-section");
      navButtons.forEach(function (item) {
        var active = item === button;
        item.classList.toggle("is-active", active);
        if (active) item.setAttribute("aria-current", "true");
        else item.removeAttribute("aria-current");
      });
      document.querySelectorAll(".settings-panel").forEach(function (panel) {
        var active = panel.id === "panel-" + target;
        panel.classList.toggle("is-active", active);
        panel.hidden = !active;
      });
      var panel = document.getElementById("panel-" + target);
      if (panel) panel.scrollIntoView({ behavior: "smooth", block: "start" });
      if (target === "journal") renderAudit();
    });
  });

  function fillForms() {
    var site = S.get("site", {});
    var contact = S.get("contact", {});
    var modules = S.get("modules", {});
    var securite = S.get("securite", {});
    var apparence = S.get("apparence", {});

    document.getElementById("site-nom").value = site.nom || "";
    document.getElementById("site-slogan").value = site.slogan || "";
    document.getElementById("site-rc").value = site.rc || "";
    document.getElementById("site-if").value = site.if_ || "";
    document.getElementById("site-ice").value = site.ice || "";
    document.getElementById("logo-preview").src = site.logo || "assets/logo-sabil.png";

    document.getElementById("contact-tel").value = contact.telephone || "";
    document.getElementById("contact-tel-lien").value = contact.telephone_lien || "";
    document.getElementById("contact-email").value = contact.email || "";
    document.getElementById("contact-ville").value = contact.ville || "";
    document.getElementById("contact-adresse").value = contact.adresse || "";
    document.getElementById("contact-horaires").value = contact.horaires || "";

    document.getElementById("apparence-theme").value = apparence.themeDefaut === "sombre" ? "sombre" : "clair";
    document.getElementById("accent-custom").value = apparence.accent || "#0066cc";
    renderAccents(apparence.accent || "#0066cc");

    document.getElementById("module-inscription").checked = modules.inscription !== false;
    document.getElementById("module-maintenance").checked = !!modules.maintenance;
    document.getElementById("module-maintenance-texte").value = modules.maintenanceTexte || "";
    document.getElementById("module-annonce").value = modules.annonce || "";

    document.getElementById("securite-min").value = securite.motDePasseMin || 8;
    document.getElementById("securite-heures").value = securite.sessionHeures || 12;
    document.getElementById("securite-tentatives").value = securite.tentatives || 5;

    renderPermissions();
    renderAudit();
  }

  /* Identité */
  var logoFile = document.getElementById("logo-file");
  logoFile.addEventListener("change", function () {
    var file = logoFile.files && logoFile.files[0];
    if (!file) return;
    if (file.size > 180 * 1024) {
      UI.toast("Le fichier dépasse 180 Ko. Choisissez une image plus légère.", "danger");
      logoFile.value = "";
      return;
    }
    var reader = new FileReader();
    reader.onload = function () {
      pendingLogo = String(reader.result || "");
      document.getElementById("logo-preview").src = pendingLogo;
      UI.toast("Logo prêt à être enregistré.", "success");
    };
    reader.readAsDataURL(file);
  });
  document.getElementById("logo-reset").addEventListener("click", function () {
    pendingLogo = "";
    document.getElementById("logo-preview").src = "assets/logo-sabil.png";
    logoFile.value = "";
    UI.toast("Le logo d'origine sera rétabli à l'enregistrement.", "success");
  });

  document.getElementById("form-identite").addEventListener("submit", function (event) {
    event.preventDefault();
    var form = event.currentTarget;
    if (!UI.validate(form)) return;
    var site = {
      nom: document.getElementById("site-nom").value.trim() || "Sabil Assurance",
      slogan: document.getElementById("site-slogan").value.trim(),
      rc: document.getElementById("site-rc").value.trim(),
      if_: document.getElementById("site-if").value.trim(),
      ice: document.getElementById("site-ice").value.trim()
    };
    if (pendingLogo !== undefined) site.logo = pendingLogo;
    S.save({ site: site }, "Identité du site mise à jour");
    pendingLogo = undefined;
    fillForms();
    UI.toast("Identité du site enregistrée.", "success");
  });

  /* Coordonnées */
  document.getElementById("form-contact").addEventListener("submit", function (event) {
    event.preventDefault();
    var form = event.currentTarget;
    if (!UI.validate(form)) return;
    S.save({
      contact: {
        telephone: document.getElementById("contact-tel").value.trim(),
        telephone_lien: document.getElementById("contact-tel-lien").value.trim(),
        email: document.getElementById("contact-email").value.trim(),
        ville: document.getElementById("contact-ville").value.trim(),
        adresse: document.getElementById("contact-adresse").value.trim(),
        horaires: document.getElementById("contact-horaires").value.trim()
      }
    }, "Coordonnées de l'agence mises à jour");
    fillForms();
    UI.toast("Coordonnées enregistrées et appliquées.", "success");
  });

  /* Apparence */
  function renderAccents(current) {
    var row = document.getElementById("accent-row");
    row.innerHTML = S.ACCENTS.map(function (hex) {
      return "<button type='button' class='swatch' data-accent='" + hex + "' aria-pressed='" + (hex === current ? "true" : "false") + "'><i style='--swatch:" + hex + "'></i>" + (ACCENT_LABELS[hex] || hex) + "</button>";
    }).join("");
  }
  document.getElementById("accent-row").addEventListener("click", function (event) {
    var button = event.target.closest("[data-accent]");
    if (!button) return;
    var hex = button.getAttribute("data-accent");
    document.querySelectorAll("#accent-row .swatch").forEach(function (item) {
      item.setAttribute("aria-pressed", item === button ? "true" : "false");
    });
    document.getElementById("accent-custom").value = hex;
  });
  document.getElementById("accent-custom").addEventListener("input", function (event) {
    document.querySelectorAll("#accent-row .swatch").forEach(function (item) {
      item.setAttribute("aria-pressed", item.getAttribute("data-accent") === event.target.value ? "true" : "false");
    });
  });
  document.getElementById("form-apparence").addEventListener("submit", function (event) {
    event.preventDefault();
    var accent = document.getElementById("accent-custom").value || "#0066cc";
    S.save({
      apparence: {
        accent: accent,
        themeDefaut: document.getElementById("apparence-theme").value
      }
    }, "Apparence mise à jour");
    UI.toast("Apparence enregistrée.", "success");
  });

  /* Modules */
  document.getElementById("form-modules").addEventListener("submit", function (event) {
    event.preventDefault();
    S.save({
      modules: {
        inscription: document.getElementById("module-inscription").checked,
        maintenance: document.getElementById("module-maintenance").checked,
        maintenanceTexte: document.getElementById("module-maintenance-texte").value.trim(),
        annonce: document.getElementById("module-annonce").value.trim()
      }
    }, "Modules et annonces mis à jour");
    UI.toast("Modules enregistrés.", "success");
  });

  /* Sécurité */
  document.getElementById("form-securite").addEventListener("submit", function (event) {
    event.preventDefault();
    var form = event.currentTarget;
    if (!UI.validate(form)) return;
    S.save({
      securite: {
        motDePasseMin: Number(document.getElementById("securite-min").value),
        sessionHeures: Number(document.getElementById("securite-heures").value),
        tentatives: Number(document.getElementById("securite-tentatives").value)
      }
    }, "Politique de sécurité mise à jour");
    fillForms();
    UI.toast("Politique de sécurité enregistrée.", "success");
  });

  /* Permissions */
  var ROLES = ["agent", "gestionnaire", "client"];
  var PERM_PAGES = CFG.pages.filter(function (page) { return page.id !== "profil" && page.id !== "super-admin"; });

  function renderPermissions() {
    var body = document.getElementById("perm-body");
    body.innerHTML = PERM_PAGES.map(function (page) {
      var cells = ROLES.map(function (role) {
        var override = S.accessFor(role);
        var granted = override ? override.indexOf(page.id) !== -1 : (CFG.access[role] || []).indexOf(page.id) !== -1;
        var locked = page.id === "dashboard";
        return "<td><input type='checkbox' data-role='" + role + "' data-page='" + page.id + "'" + (granted || locked ? " checked" : "") + (locked ? " disabled" : "") + " aria-label='" + page.label + " pour " + role + "'></td>";
      }).join("");
      return "<tr><td>" + UI.esc(page.label) + "</td>" + cells + "<td><input type='checkbox' checked disabled aria-label='Accès administrateur'></td></tr>";
    }).join("");
  }

  document.getElementById("perm-save").addEventListener("click", function () {
    var permissions = {};
    ROLES.forEach(function (role) {
      var pages = Array.prototype.slice.call(document.querySelectorAll("#perm-body input[data-role='" + role + "']"))
        .filter(function (box) { return box.checked; })
        .map(function (box) { return box.getAttribute("data-page"); });
      if (pages.indexOf("dashboard") === -1) pages.unshift("dashboard");
      if (pages.indexOf("profil") === -1) pages.push("profil");
      permissions[role] = pages;
    });
    S.save({ permissions: permissions }, "Permissions par rôle mises à jour");
    UI.toast("Permissions enregistrées.", "success");
  });
  document.getElementById("perm-reset").addEventListener("click", function () {
    UI.confirmAction({
      title: "Rétablir les droits par défaut",
      message: "Les permissions personnalisées seront supprimées pour tous les rôles.",
      confirmLabel: "Rétablir"
    }).then(function (ok) {
      if (!ok) return;
      S.save({ permissions: {} }, "Permissions réinitialisées");
      renderPermissions();
      UI.toast("Droits par défaut rétablis.", "success");
    });
  });

  /* Journal d'audit */
  var AUDIT_PAGE_SIZE = 40;
  var auditLimit = AUDIT_PAGE_SIZE;
  var auditEntries = [];
  var AUDIT_ROLES = { administrateur: "Super admin", agent: "Agent", gestionnaire: "Gestionnaire", client: "Client", systeme: "Système" };

  function dateTime(iso) {
    var date = new Date(iso);
    if (isNaN(date.getTime())) return String(iso || "—");
    return date.toLocaleDateString("fr-FR") + " · " + date.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
  }
  function auditActor(entry) {
    var actor = entry.acteur || {};
    return {
      name: actor.nom_complet || entry.auteur || "Système",
      email: actor.email || "",
      role: actor.role || "systeme"
    };
  }
  function auditActionClass(action) {
    var value = String(action || "").toLowerCase();
    if (value.indexOf("création") === 0 || value.indexOf("creation") === 0) return "create";
    if (value.indexOf("suppression") === 0) return "delete";
    if (value.indexOf("connexion") !== -1 || value.indexOf("déconnexion") !== -1 || value.indexOf("deconnexion") !== -1) return "session";
    if (value.indexOf("import") !== -1) return "import";
    if (value.indexOf("réinitial") !== -1 || value.indexOf("reinitial") !== -1) return "reset";
    if (value.indexOf("export") !== -1) return "export";
    return "update";
  }
  function auditSearchText(entry) {
    var actor = auditActor(entry);
    return [entry.action, entry.entity, entry.entity_id, entry.label, entry.detail, entry.page, actor.name, actor.email, actor.role]
      .join(" ").toLowerCase();
  }
  function auditSetOptions(select, values, placeholder, selected) {
    var html = "<option value=''>" + placeholder + "</option>";
    values.forEach(function (value) {
      html += "<option value='" + UI.esc(value) + "'>" + UI.esc(value) + "</option>";
    });
    select.innerHTML = html;
    if (selected && values.indexOf(selected) !== -1) select.value = selected;
  }
  function fillAuditFilters() {
    var actionSelect = document.getElementById("audit-action-filter");
    var entitySelect = document.getElementById("audit-entity-filter");
    var actorSelect = document.getElementById("audit-actor-filter");
    var previousAction = actionSelect.value;
    var previousEntity = entitySelect.value;
    var previousActor = actorSelect.value;
    var actions = [], entities = [], actors = [];
    auditEntries.forEach(function (entry) {
      if (entry.action && actions.indexOf(entry.action) === -1) actions.push(entry.action);
      if (entry.entity && entities.indexOf(entry.entity) === -1) entities.push(entry.entity);
      var actor = auditActor(entry).name;
      if (actor && actors.indexOf(actor) === -1) actors.push(actor);
    });
    auditSetOptions(actionSelect, actions.sort(), "Toutes actions", previousAction);
    auditSetOptions(entitySelect, entities.sort(), "Tous modules", previousEntity);
    auditSetOptions(actorSelect, actors.sort(), "Tous utilisateurs", previousActor);
  }
  function filteredAudit() {
    var query = document.getElementById("audit-search").value.trim().toLowerCase();
    var action = document.getElementById("audit-action-filter").value;
    var entity = document.getElementById("audit-entity-filter").value;
    var actorFilter = document.getElementById("audit-actor-filter").value;
    var period = document.getElementById("audit-period-filter").value;
    var now = new Date();
    var startToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    var cutoff = period === "today" ? startToday : period === "7" ? startToday - 6 * 86400000 : period === "30" ? startToday - 29 * 86400000 : null;
    return auditEntries.filter(function (entry) {
      if (action && entry.action !== action) return false;
      if (entity && entry.entity !== entity) return false;
      if (actorFilter && auditActor(entry).name !== actorFilter) return false;
      if (query && auditSearchText(entry).indexOf(query) === -1) return false;
      if (cutoff !== null) {
        var at = new Date(entry.at).getTime();
        if (isNaN(at) || at < cutoff) return false;
      }
      return true;
    });
  }
  function auditRow(entry) {
    var actor = auditActor(entry);
    var role = AUDIT_ROLES[actor.role] || actor.role || "Système";
    var target = entry.label || entry.entity_id || "";
    return "<tr>" +
      "<td><time class='audit-date' datetime='" + UI.esc(entry.at) + "'>" + UI.esc(dateTime(entry.at)) + "</time></td>" +
      "<td><div class='audit-user'><strong>" + UI.esc(actor.name) + "</strong><span>" + UI.esc(role) + (actor.email ? " · " + UI.esc(actor.email) : "") + "</span></div></td>" +
      "<td><span class='audit-badge audit-badge--" + auditActionClass(entry.action) + "'>" + UI.esc(entry.action) + "</span></td>" +
      "<td><div class='audit-target'><strong>" + UI.esc(entry.entity || "Administration") + "</strong>" + (target ? "<span>" + UI.esc(target) + "</span>" : "") + "</div></td>" +
      "<td><span class='audit-detail'>" + UI.esc(entry.detail || "—") + "</span></td>" +
      "<td><code class='audit-page'>" + UI.esc(entry.page || "—") + "</code></td>" +
      "</tr>";
  }
  function renderAudit() {
    auditEntries = S.audit();
    fillAuditFilters();
    var filtered = filteredAudit();
    var shown = filtered.slice(0, auditLimit);
    var body = document.getElementById("audit-body");
    body.innerHTML = shown.map(auditRow).join("");
    document.querySelector(".audit-table-wrap").hidden = filtered.length === 0;
    document.getElementById("audit-empty").hidden = filtered.length > 0;
    document.getElementById("audit-more").hidden = filtered.length <= auditLimit;
    document.getElementById("audit-count").textContent = filtered.length
      ? filtered.length + " action" + (filtered.length > 1 ? "s" : "") + " trouvée" + (filtered.length > 1 ? "s" : "") + " · " + shown.length + " affichée" + (shown.length > 1 ? "s" : "")
      : auditEntries.length ? "Aucune action ne correspond aux filtres." : "Aucune action enregistrée pour le moment.";
    var today = new Date();
    var startToday = new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime();
    var todayCount = auditEntries.filter(function (entry) { return new Date(entry.at).getTime() >= startToday; }).length;
    var actors = {};
    auditEntries.forEach(function (entry) { actors[auditActor(entry).name] = true; });
    document.getElementById("audit-stats").innerHTML =
      "<div class='audit-stat'><span>Total conservé</span><strong>" + auditEntries.length + "</strong><small>action" + (auditEntries.length > 1 ? "s" : "") + " dans le journal</small></div>" +
      "<div class='audit-stat'><span>Aujourd'hui</span><strong>" + todayCount + "</strong><small>action" + (todayCount > 1 ? "s" : "") + " enregistrée" + (todayCount > 1 ? "s" : "") + "</small></div>" +
      "<div class='audit-stat'><span>Utilisateurs</span><strong>" + Object.keys(actors).length + "</strong><small>auteur" + (Object.keys(actors).length > 1 ? "s" : "") + " distinct" + (Object.keys(actors).length > 1 ? "s" : "") + "</small></div>";
  }

  function auditCsvCell(value) {
    var text = String(value == null ? "" : value);
    return '"' + text.replace(/"/g, '""') + '"';
  }
  function exportAudit() {
    renderAudit();
    var rows = filteredAudit();
    var lines = [["Date", "Utilisateur", "E-mail", "Rôle", "Action", "Module", "Élément", "Détail", "Page"]];
    rows.forEach(function (entry) {
      var actor = auditActor(entry);
      lines.push([entry.at, actor.name, actor.email, AUDIT_ROLES[actor.role] || actor.role, entry.action, entry.entity, entry.label, entry.detail, entry.page]);
    });
    var csv = "\ufeff" + lines.map(function (line) { return line.map(auditCsvCell).join(";"); }).join("\r\n");
    var blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    var url = URL.createObjectURL(blob);
    var link = document.createElement("a");
    var stamp = new Date().toISOString().slice(0, 10);
    link.href = url;
    link.download = "sabil-journal-audit-" + stamp + ".csv";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.setTimeout(function () { URL.revokeObjectURL(url); }, 1500);
    UI.toast(rows.length + " entrée(s) exportée(s).", "success");
  }

  function bindAuditFilters() {
    document.getElementById("audit-search").addEventListener("input", function () { auditLimit = AUDIT_PAGE_SIZE; renderAudit(); });
    ["audit-action-filter", "audit-entity-filter", "audit-actor-filter", "audit-period-filter"].forEach(function (id) {
      document.getElementById(id).addEventListener("change", function () { auditLimit = AUDIT_PAGE_SIZE; renderAudit(); });
    });
    document.getElementById("audit-more").addEventListener("click", function () {
      auditLimit += AUDIT_PAGE_SIZE;
      renderAudit();
    });
    document.getElementById("audit-export").addEventListener("click", exportAudit);
    document.getElementById("audit-clear").addEventListener("click", function () {
      UI.confirmAction({
        title: "Effacer le journal",
        message: "Toutes les entrées du journal d'audit seront supprimées. Une entrée conservera la trace de cet effacement.",
        confirmLabel: "Effacer",
        tone: "danger"
      }).then(function (ok) {
        if (!ok) return;
        S.clearAudit();
        if (window.SabilAudit && window.SabilAudit.record) {
          window.SabilAudit.record({
            action: "Suppression",
            entity: "Journal d'audit",
            label: "Journal effacé",
            detail: "Toutes les entrées précédentes ont été supprimées par le super admin."
          });
        }
        auditLimit = AUDIT_PAGE_SIZE;
        renderAudit();
        UI.toast("Journal effacé. L'effacement a été tracé.", "success");
      });
    });
    window.addEventListener("storage", function (event) {
      if (event.key === "sabil_assurance_audit_v1") renderAudit();
    });
  }

  document.getElementById("data-export").addEventListener("click", function () {
    var payload = JSON.stringify(Data.exportData(), null, 2);
    var blob = new Blob([payload], { type: "application/json" });
    var url = URL.createObjectURL(blob);
    var link = document.createElement("a");
    var stamp = new Date().toISOString().slice(0, 10);
    link.href = url;
    link.download = "sabil-donnees-" + stamp + ".json";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.setTimeout(function () { URL.revokeObjectURL(url); }, 1500);
    S.log("Export des données", "Sauvegarde JSON téléchargée.", { action: "Export", entity: "Données" });
    renderAudit();
    UI.toast("Sauvegarde téléchargée.", "success");
  });

  document.getElementById("data-import").addEventListener("change", function (event) {
    var file = event.target.files && event.target.files[0];
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function () {
      var payload;
      try { payload = JSON.parse(String(reader.result || "{}")); }
      catch (error) { UI.toast("Le fichier JSON est illisible.", "danger"); return; }
      UI.confirmAction({
        title: "Importer une sauvegarde",
        message: "Les données actuelles seront remplacées par le contenu du fichier. Vous serez déconnecté.",
        confirmLabel: "Importer",
        tone: "danger"
      }).then(function (ok) {
        if (!ok) { document.getElementById("data-import").value = ""; return; }
        try {
          Data.importData(payload);
          renderAudit();
          UI.toast("Sauvegarde importée. Reconnexion nécessaire.", "success");
          window.setTimeout(function () {
            Auth.logout();
            window.location.replace("login.html");
          }, 900);
        } catch (error) {
          UI.toast(error.message || "L'import a échoué.", "danger");
        }
        document.getElementById("data-import").value = "";
      });
    };
    reader.readAsText(file);
  });

  document.getElementById("settings-reset").addEventListener("click", function () {
    UI.confirmAction({
      title: "Réinitialiser les paramètres",
      message: "Le nom du site, les contacts, l'apparence, les modules, la sécurité et les permissions seront rétablis.",
      confirmLabel: "Réinitialiser",
      tone: "danger"
    }).then(function (ok) {
      if (!ok) return;
      S.reset();
      pendingLogo = undefined;
      fillForms();
      UI.toast("Paramètres réinitialisés.", "success");
    });
  });

  document.getElementById("data-reset").addEventListener("click", function () {
    UI.confirmAction({
      title: "Réinitialiser la base",
      message: "Tous les clients, véhicules, devis, polices, paiements et sinistres seront remplacés par les données de démonstration. Vous serez déconnecté.",
      confirmLabel: "Réinitialiser la base",
      tone: "danger"
    }).then(function (ok) {
      if (!ok) return;
      Data.reset();
      renderAudit();
      UI.toast("Base réinitialisée. Reconnexion nécessaire.", "success");
      window.setTimeout(function () {
        Auth.logout();
        window.location.replace("login.html");
      }, 900);
    });
  });

  bindAuditFilters();
  fillForms();
});
