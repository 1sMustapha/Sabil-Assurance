/* Paramètres du site — stockage local, application immédiate (marque, contacts, thème, modules) */
window.SabilSettings = (function () {
  "use strict";
  const KEY = "sabil_assurance_settings_v1";
  const AUDIT_KEY = "sabil_assurance_audit_v1";
  const THEME_KEY = "sabil_assurance_theme_v2";
  const DEFAULTS = {
    site: { nom: "Sabil Assurance", slogan: "Courtage en assurance automobile", logo: "", rc: "000000", if_: "000000000", ice: "000000000000000" },
    contact: {
      telephone: "06 00 00 00 00", telephone_lien: "0600000000",
      email: "contact@sabil.ma",
      adresse: "Bd Hassan II, 26000 Berrechid",
      ville: "Berrechid",
      horaires: "Lun–Ven : 9h–18h · Sam : 9h–13h · Dim : fermé"
    },
    apparence: { accent: "#0066cc", themeDefaut: "clair" },
    modules: {
      inscription: true,
      maintenance: false,
      maintenanceTexte: "Le site est en maintenance. Certaines fonctions peuvent être indisponibles.",
      annonce: ""
    },
    securite: { motDePasseMin: 8, sessionHeures: 12, tentatives: 5 },
    permissions: {}
  };
  const ACCENTS = {
    "#0066cc": "#0055b3"
  };
  let memory = null;
  const applied = {
    nom: DEFAULTS.site.nom,
    telephone: DEFAULTS.contact.telephone,
    telephone_lien: DEFAULTS.contact.telephone_lien,
    email: DEFAULTS.contact.email,
    adresse: DEFAULTS.contact.adresse,
    ville: DEFAULTS.contact.ville,
    horaires: DEFAULTS.contact.horaires
  };

  function clone(value) { return JSON.parse(JSON.stringify(value)); }
  function merge(base, patch) {
    if (!patch || typeof patch !== "object" || Array.isArray(patch)) return patch !== undefined ? patch : base;
    const out = Array.isArray(base) ? base.slice() : Object.assign({}, base);
    Object.keys(patch).forEach(function (key) {
      const value = patch[key];
      if (value && typeof value === "object" && !Array.isArray(value) && base && typeof base[key] === "object" && !Array.isArray(base[key])) {
        out[key] = merge(base[key], value);
      } else {
        out[key] = value;
      }
    });
    return out;
  }
  function load() {
    let stored = {};
    try {
      const raw = window.localStorage.getItem(KEY);
      if (raw) stored = JSON.parse(raw) || {};
    } catch (error) { /* stockage indisponible */ }
    return merge(clone(DEFAULTS), stored);
  }
  function raw() {
    if (!memory) memory = load();
    return memory;
  }
  function persist() {
    try { window.localStorage.setItem(KEY, JSON.stringify(memory)); } catch (error) { /* ignore */ }
  }
  function get(path, fallback) {
    const parts = String(path || "").split(".");
    let node = raw();
    for (let i = 0; i < parts.length; i += 1) {
      if (!node || typeof node !== "object" || !(parts[i] in node)) return fallback;
      node = node[parts[i]];
    }
    return node === undefined || node === null ? fallback : node;
  }
  /* Journal d'audit global : toutes les modifications passent par SabilAudit. */
  const AUDIT_LIMIT = 500;
  function auditActor() {
    let user = null;
    try { user = window.SabilAuth && window.SabilAuth.getUser ? window.SabilAuth.getUser() : null; } catch (error) { user = null; }
    if (!user) return { id: "", nom_complet: "Système", email: "", role: "systeme" };
    return {
      id: user.id || "",
      nom_complet: user.nom_complet || user.email || "Utilisateur",
      email: user.email || "",
      role: user.role || "systeme"
    };
  }
  function auditPage() {
    try {
      const file = window.location.pathname.split("/").pop() || "";
      return file || "";
    } catch (error) { return ""; }
  }
  function auditRead() {
    try {
      const entries = JSON.parse(window.localStorage.getItem(AUDIT_KEY) || "[]");
      return Array.isArray(entries) ? entries : [];
    } catch (error) { return []; }
  }
  function auditWrite(entries) {
    try { window.localStorage.setItem(AUDIT_KEY, JSON.stringify(entries.slice(0, AUDIT_LIMIT))); } catch (error) { /* stockage plein */ }
  }
  function auditRecord(entry) {
    if (!entry) return null;
    const actor = auditActor();
    const item = {
      id: "AUD-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 7),
      at: entry.at || new Date().toISOString(),
      action: String(entry.action || "Modification"),
      entity: String(entry.entity || "Système"),
      entity_id: entry.entity_id ? String(entry.entity_id) : "",
      label: entry.label ? String(entry.label) : "",
      detail: entry.detail ? String(entry.detail) : "",
      auteur: entry.auteur || actor.nom_complet,
      acteur: entry.acteur || actor,
      page: entry.page !== undefined ? String(entry.page) : auditPage()
    };
    const entries = auditRead();
    entries.unshift(item);
    auditWrite(entries);
    return item;
  }
  function audit() {
    return auditRead().map(function (entry) {
      const copy = Object.assign({}, entry);
      if (!copy.entity) copy.entity = "Administration";
      if (!copy.label) copy.label = "";
      if (!copy.acteur) copy.acteur = { id: "", nom_complet: copy.auteur || "Système", email: "", role: "systeme" };
      if (!copy.auteur) copy.auteur = copy.acteur.nom_complet || "Système";
      return copy;
    });
  }
  function clearAudit() {
    try { window.localStorage.removeItem(AUDIT_KEY); } catch (error) { /* ignore */ }
  }
  function log(action, detail, meta) {
    const payload = Object.assign({
      action: "Modification",
      entity: "Paramètres",
      label: action,
      detail: detail || ""
    }, meta || {});
    if (window.SabilAudit && window.SabilAudit.record) window.SabilAudit.record(payload);
  }
  window.SabilAudit = {
    record: auditRecord,
    list: audit,
    clear: clearAudit,
    actor: auditActor,
    limit: AUDIT_LIMIT
  };
  function save(patch, label) {
    memory = merge(memory || load(), patch);
    persist();
    if (label) log(label, "");
    apply();
    return memory;
  }
  function resetSettings() {
    memory = clone(DEFAULTS);
    persist();
    log("Réinitialisation des paramètres", "Toutes les options du site ont été remises à zéro.");
    apply();
    return memory;
  }
  function accessFor(role) {
    const map = raw().permissions || {};
    return Array.isArray(map[role]) ? map[role].slice() : null;
  }
  function hexToRgb(hex) {
    const m = String(hex || "").trim().match(/^#?([0-9a-f]{6})$/i);
    if (!m) return null;
    const value = m[1];
    return [parseInt(value.slice(0, 2), 16), parseInt(value.slice(2, 4), 16), parseInt(value.slice(4, 6), 16)];
  }
  function shade(hex, amount) {
    const rgb = hexToRgb(hex);
    if (!rgb) return hex;
    return "#" + rgb.map(function (c) {
      const v = Math.max(0, Math.min(255, Math.round(c + amount)));
      return v.toString(16).padStart(2, "0");
    }).join("");
  }
  function applyAccent() {
    const accent = raw().apparence.accent;
    const rgb = hexToRgb(accent);
    if (!rgb) return;
    const root = document.documentElement;
    if (["#0066cc", "#2c3fe0", "#16875a", "#0e7490", "#7cff3f", "#2f7d32", "#b8402a", "#a8680a", "#6f3fc4"].indexOf(String(accent).toLowerCase()) !== -1) {
      ["--action", "--action-rgb", "--action-fonce", "--action-fonce-rgb"].forEach(function (name) {
        root.style.removeProperty(name);
      });
      return;
    }
    root.style.setProperty("--action", accent);
    root.style.setProperty("--action-rgb", rgb.join(" "));
    root.style.setProperty("--action-fonce", ACCENTS[accent] || shade(accent, -28));
    root.style.setProperty("--action-fonce-rgb", (hexToRgb(ACCENTS[accent] || shade(accent, -28)) || rgb).join(" "));
  }
  function applyThemeDefault() {
    if (!window.SabilTheme) return;
    let stored = null;
    try { stored = window.localStorage.getItem(THEME_KEY); } catch (error) { stored = null; }
    if (stored) return;
    const wanted = raw().apparence.themeDefaut === "sombre" ? "dark" : "light";
    window.SabilTheme.apply(wanted, false);
  }
  function replaceInTextNodes(search, replacement) {
    if (!search || search === replacement) return;
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
      acceptNode: function (node) {
        const parent = node.parentNode;
        if (!parent) return NodeFilter.FILTER_REJECT;
        const tag = parent.nodeName;
        if (tag === "SCRIPT" || tag === "STYLE" || tag === "TEXTAREA" || tag === "OPTION") return NodeFilter.FILTER_REJECT;
        return node.nodeValue.indexOf(search) === -1 ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT;
      }
    });
    const targets = [];
    let node = walker.nextNode();
    while (node) { targets.push(node); node = walker.nextNode(); }
    targets.forEach(function (textNode) {
      textNode.nodeValue = textNode.nodeValue.split(search).join(replacement);
    });
  }
  function replaceEverywhere(kind, oldValue, newValue) {
    if (!oldValue || oldValue === newValue) return;
    replaceInTextNodes(oldValue, newValue);
    if (kind === "tel") {
      document.querySelectorAll("a[href^='tel:']").forEach(function (link) {
        const digits = link.getAttribute("href").replace(/[^0-9+]/g, "");
        if (digits === String(oldValue).replace(/[^0-9+]/g, "")) link.setAttribute("href", "tel:" + newValue);
      });
    }
    if (kind === "mail") {
      document.querySelectorAll("a[href^='mailto:']").forEach(function (link) {
        if (link.getAttribute("href").toLowerCase().indexOf(String(oldValue).toLowerCase()) !== -1) {
          link.setAttribute("href", "mailto:" + newValue);
        }
      });
    }
  }
  function applyBrand() {
    const site = raw().site;
    const name = String(site.nom || DEFAULTS.site.nom).trim() || DEFAULTS.site.nom;
    if (name !== applied.nom) {
      replaceInTextNodes(applied.nom, name);
      if (document.title.indexOf(applied.nom) !== -1) document.title = document.title.split(applied.nom).join(name);
      applied.nom = name;
    }
    document.querySelectorAll(".brand-logo, .doc__logo, .landing-cert__logo, img[src*='logo-sabil']").forEach(function (img) {
      if (!img.dataset.logoOriginal) img.dataset.logoOriginal = img.getAttribute("src");
      if (site.logo) {
        img.setAttribute("src", site.logo);
        img.setAttribute("data-logo-custom", "1");
      } else {
        img.setAttribute("src", img.dataset.logoOriginal);
        img.removeAttribute("data-logo-custom");
      }
    });
    document.querySelectorAll(".brand-logo").forEach(function (img) { img.alt = name; });
    const meta = document.querySelector("meta[name='description']");
    if (meta) meta.setAttribute("content", meta.getAttribute("content").split("Sabil Assurance").join(name));
  }
  function applyContact() {
    const contact = raw().contact;
    const phone = String(contact.telephone || DEFAULTS.contact.telephone);
    const phoneLink = String(contact.telephone_lien || phone).replace(/[^0-9+]/g, "");
    const email = String(contact.email || DEFAULTS.contact.email);
    const adresse = String(contact.adresse || DEFAULTS.contact.adresse);
    const ville = String(contact.ville || DEFAULTS.contact.ville);
    const horaires = String(contact.horaires || DEFAULTS.contact.horaires);
    if (phone !== applied.telephone) {
      replaceEverywhere("tel", applied.telephone, phone);
      applied.telephone = phone;
    }
    document.querySelectorAll("a[href^='tel:']").forEach(function (link) {
      const current = link.getAttribute("href").replace(/[^0-9+]/g, "");
      if (current === applied.telephone_lien.replace(/[^0-9+]/g, "") || current === DEFAULTS.contact.telephone_lien || current === "0522456789" || current === "0522001122" || current === "0600000000") {
        link.setAttribute("href", "tel:" + phoneLink);
      }
    });
    if (email !== applied.email) {
      replaceEverywhere("mail", applied.email, email);
      applied.email = email;
    }
    if (adresse !== applied.adresse) {
      replaceEverywhere("address", applied.adresse, adresse);
      applied.adresse = adresse;
    }
    if (ville !== applied.ville) {
      replaceEverywhere("city", applied.ville, ville);
      applied.ville = ville;
    }
    document.querySelectorAll("[data-site-adresse]").forEach(function (el) { el.textContent = adresse; });
    document.querySelectorAll("[data-site-telephone]").forEach(function (el) {
      el.textContent = phone;
      if (el.tagName === "A") el.setAttribute("href", "tel:" + phoneLink);
    });
    document.querySelectorAll("[data-site-tel]").forEach(function (el) {
      el.textContent = "Tél. " + phone;
      el.setAttribute("href", "tel:" + phoneLink);
    });
    document.querySelectorAll("[data-site-horaires]").forEach(function (el) { el.textContent = horaires; });
    document.querySelectorAll("[data-site-email]").forEach(function (el) {
      el.textContent = email;
      if (el.tagName === "A") el.setAttribute("href", "mailto:" + email);
    });
  }
  function applyModules() {
    const modules = raw().modules;
    const registerButtons = document.querySelectorAll("[data-open-dialog='register-dialog'], a[href*='register=1'], [data-register-entry]");
    registerButtons.forEach(function (el) {
      if (!modules.inscription) {
        el.setAttribute("hidden", "hidden");
        el.setAttribute("aria-hidden", "true");
      } else {
        el.removeAttribute("hidden");
        el.removeAttribute("aria-hidden");
      }
    });
    const dialog = document.getElementById("register-dialog");
    if (dialog && !modules.inscription) dialog.setAttribute("data-disabled", "true");
    document.querySelectorAll("[data-register-note]").forEach(function (note) {
      if (!modules.inscription) note.setAttribute("hidden", "hidden");
      else note.removeAttribute("hidden");
    });
    const banner = document.getElementById("site-notice");
    if (banner) banner.remove();
    if (modules.maintenance || (modules.annonce && modules.annonce.trim())) {
      const strip = document.createElement("div");
      strip.id = "site-notice";
      strip.className = "site-notice" + (modules.maintenance ? " site-notice--alert" : "");
      strip.setAttribute("role", "status");
      strip.innerHTML = "<span class='site-notice__dot' aria-hidden='true'></span><span>" + (modules.maintenance ? modules.maintenanceTexte : modules.annonce) + "</span>";
      const anchor = document.querySelector(".app-header, .lp-header, .lg-top");
      if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(strip, anchor.nextSibling);
      else document.body.insertBefore(strip, document.body.firstChild);
    }
  }
  function apply() {
    if (!document.body) return;
    applyAccent();
    applyBrand();
    applyContact();
    applyModules();
  }
  function init() {
    raw();
    if (document.documentElement.dataset.settingsReady) return;
    document.documentElement.dataset.settingsReady = "1";
    applyAccent();
    applyThemeDefault();
    if (document.body) apply();
    else document.addEventListener("DOMContentLoaded", apply, { once: true });
  }
  return {
    DEFAULT: DEFAULTS,
    ACCENTS: Object.keys(ACCENTS),
    init: init,
    apply: apply,
    raw: raw,
    get: get,
    save: save,
    reset: resetSettings,
    log: log,
    audit: audit,
    clearAudit: clearAudit,
    accessFor: accessFor
  };
})();
