/* أدوات الواجهة المشتركة: الأيقونات، التنسيق، النوافذ، التحقق والطباعة */
window.SabilUI = (function () {
  "use strict";
  const ICONS = {
    dashboard: "<rect x='3' y='3' width='7' height='7' rx='1'/><rect x='14' y='3' width='7' height='7' rx='1'/><rect x='3' y='14' width='7' height='7' rx='1'/><rect x='14' y='14' width='7' height='7' rx='1'/>",
    clients: "<path d='M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2'/><circle cx='9' cy='7' r='4'/><path d='M22 21v-2a4 4 0 0 0-3-3.87'/><path d='M16 3.13a4 4 0 0 1 0 7.75'/>",
    vehicules: "<path d='M5 17h14l1-5-2-4H6L4 12z'/><path d='M7 17v2M17 17v2'/><circle cx='7.5' cy='14' r='1'/><circle cx='16.5' cy='14' r='1'/>",
    devis: "<path d='M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z'/><path d='M14 2v6h6M8 13h8M8 17h5'/>",
    polices: "<path d='M12 2 20 5v6c0 5-3.5 9-8 11-4.5-2-8-6-8-11V5z'/><path d='m9 12 2 2 4-4'/>",
    paiements: "<rect x='2' y='5' width='20' height='14' rx='2'/><path d='M2 10h20M6 15h4'/>",
    sinistres: "<path d='m10.3 3.9-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.7-3.1l-8-14a2 2 0 0 0-3.4 0z'/><path d='M12 9v4M12 17h.01'/>",
    utilisateurs: "<path d='M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2'/><circle cx='8.5' cy='7' r='4'/><path d='M20 8v6M23 11h-6'/>",
    menu: "<path d='M4 6h16M4 12h16M4 18h16'/>",
    close: "<path d='m6 6 12 12M18 6 6 18'/>",
    chevron: "<path d='m6 9 6 6 6-6'/>",
    logout: "<path d='M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9'/>",
    user: "<path d='M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2'/><circle cx='12' cy='7' r='4'/>",
    help: "<circle cx='12' cy='12' r='10'/><path d='M9.1 9a3 3 0 1 1 5.8 1c0 2-3 2.5-3 4'/><path d='M12 18h.01'/>",
    search: "<circle cx='11' cy='11' r='7'/><path d='m20 20-4-4'/>",
    filter: "<path d='M4 4h16l-6 7v6l-4 2v-8z'/>",
    plus: "<path d='M12 5v14M5 12h14'/>",
    eye: "<path d='M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z'/><circle cx='12' cy='12' r='3'/>",
    printer: "<path d='M6 9V2h12v7M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2'/><rect x='6' y='14' width='12' height='8'/>",
    arrowRight: "<path d='M5 12h14M13 6l6 6-6 6'/>",
    arrowUpRight: "<path d='M7 17 17 7M7 7h10v10'/>",
    check: "<path d='m20 6-11 11-5-5'/>",
    info: "<circle cx='12' cy='12' r='10'/><path d='M12 16v-4M12 8h.01'/>",
    warning: "<path d='m10.3 3.9-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.7-3.1l-8-14a2 2 0 0 0-3.4 0z'/><path d='M12 9v4M12 17h.01'/>",
    calendar: "<rect x='3' y='4' width='18' height='18' rx='2'/><path d='M16 2v4M8 2v4M3 10h18'/>",
    edit: "<path d='M12 20h9'/><path d='M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z'/>",
    refresh: "<path d='M21 12a9 9 0 0 1-15.5 6.3L3 16M3 12a9 9 0 0 1 15.5-6.3L21 8'/><path d='M3 21v-5h5M21 3v5h-5'/>",
    key: "<circle cx='7.5' cy='15.5' r='5.5'/><path d='m21 2-9.6 9.6M15 8l3 3M18 5l3 3'/>",
    lock: "<rect x='4' y='10' width='16' height='11' rx='2'/><path d='M8 10V7a4 4 0 0 1 8 0v3'/>",
    switch: "<path d='M16 3h5v5M21 3l-9 9'/><path d='M8 21H3v-5M3 21l9-9'/>",
    file: "<path d='M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z'/><path d='M14 2v6h6'/>",
    phone: "<path d='M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.5c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.8 2.1z'/>",
    mail: "<rect x='2' y='4' width='20' height='16' rx='2'/><path d='m22 7-10 6L2 7'/>",
    download: "<path d='M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3'/>",
    home: "<path d='m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z'/><path d='M9 22V12h6v10'/>",
trash: "<path d='M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v5M14 11v5'/>",
moon: "<path d='M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z'/>",
sun: "<circle cx='12' cy='12' r='4'/><path d='M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4'/>"
  };

  function esc(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function icon(name, className) {
    const path = ICONS[name] || ICONS.info;
    return "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' width='16' height='16' fill='none' stroke='currentColor' stroke-width='1.7' stroke-linecap='round' stroke-linejoin='round' class='" + esc(className || "") + "' aria-hidden='true'>" + path + "</svg>";
  }
  function brandLogo(className) {
  const cls = esc(className || "");
  return "<img class='brand-logo brand-logo--light " + cls + "' src='assets/logo-sabil.png' alt='' width='1200' height='366' decoding='async'>" +
    "<img class='brand-logo brand-logo--dark " + cls + "' src='assets/logo-sabil-white.png' alt='' width='1200' height='346' decoding='async' aria-hidden='true'>";
}
function brandMark(size) {
    const s = Number(size) || 34;
    return "<svg class='brand-mark' width='" + s + "' height='" + s + "' viewBox='0 0 38 38' fill='none' xmlns='http://www.w3.org/2000/svg' aria-hidden='true'>" +
      "<rect x='1.5' y='2.5' width='28' height='28' rx='7' fill='#0b2a4a'/>" +
      "<path d='M20.8 10.8c-1.5-1.1-3.5-1.5-5.4-1.1-2.8.6-4.6 3.2-4 6 .5 2.4 2.7 3.8 5.1 4.1 2 .3 3.4 1.3 3.7 2.8.3 1.6-.8 3.1-2.6 3.5-1.9.4-3.8-.2-5.3-1.4' stroke='#f5f3ef' stroke-width='2.4' stroke-linecap='round'/>" +
      "<circle cx='31' cy='29.5' r='4.5' fill='#f0654d'/>" +
      "</svg>";
  }

  function formatDate(value) {
    if (!value) return "—";
    const parts = String(value).slice(0, 10).split("-");
    if (parts.length !== 3) return esc(value);
    return parts[2] + "/" + parts[1] + "/" + parts[0];
  }
  function formatDateTime(value) {
    if (!value) return "—";
    const parts = String(value).replace("T", " ").split(" ");
    return formatDate(parts[0]) + (parts[1] ? " à " + parts[1].slice(0, 5) : "");
  }
  function formatNumber(value) {
    const n = Number(value);
    if (isNaN(n)) return "0";
    return new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 0 }).format(n);
  }
  function formatMAD(value) { return formatNumber(value) + " MAD"; }
  function parseNumber(value) {
    if (typeof value === "number") return value;
    const cleaned = String(value == null ? "" : value).replace(/\s/g, "").replace(/\./g, "").replace(",", ".");
    const n = Number(cleaned);
    return isNaN(n) ? 0 : n;
  }
  function initials(name) {
    return String(name || "").trim().split(/\s+/).slice(0, 2).map(function (part) { return part.charAt(0); }).join("").toUpperCase() || "SA";
  }
  function daysLabel(dateISO) {
    const today = SabilData.todayISO();
    const partsA = today.split("-").map(Number);
    const partsB = String(dateISO).split("-").map(Number);
    const diff = Math.round((Date.UTC(partsB[0], partsB[1] - 1, partsB[2]) - Date.UTC(partsA[0], partsA[1] - 1, partsA[2])) / 86400000);
    if (diff === 0) return "aujourd'hui";
    if (diff === 1) return "demain";
    if (diff < 0) return "échu";
    return "dans " + diff + " jours";
  }

  const STATUS_TONES = {
    green: ["Active", "Payé", "Clôturé", "Accepté", "Terminé", "Assuré", "Actif"],
    amber: ["En attente", "En attente de paiement", "En cours", "À l'étude", "Pièces vérifiées", "Expertise"],
    red: ["Expiré", "Expirée", "Refusé", "Inactif", "Annulé"],
    blue: ["Réception", "Nouveau", "Brouillon"]
  };
  function statusTone(status) {
    const label = String(status || "");
    if (STATUS_TONES.green.includes(label)) return "green";
    if (STATUS_TONES.amber.includes(label)) return "amber";
    if (STATUS_TONES.red.includes(label)) return "red";
    if (STATUS_TONES.blue.includes(label)) return "blue";
    return "neutral";
  }
  function statusBadge(status) {
    return "<span class='status-pill status-pill--" + statusTone(status) + "'><span class='status-dot'></span>" + esc(status || "—") + "</span>";
  }
  function option(value, label, selected) {
    return "<option value='" + esc(value) + "'" + (String(value) === String(selected) ? " selected" : "") + ">" + esc(label) + "</option>";
  }

  /*===== الإشعارات =====*/
  function toast(message, type) {
    const kind = type || "info";
    let stack = document.querySelector(".toast-stack");
    if (!stack) { stack = document.createElement("div"); stack.className = "toast-stack"; stack.setAttribute("aria-live", "polite"); document.body.appendChild(stack); }
    const node = document.createElement("div");
    node.className = "toast toast--" + kind;
    node.setAttribute("role", "status");
    node.innerHTML = icon(kind === "success" ? "check" : kind === "error" ? "warning" : "info") + "<span>" + esc(message) + "</span>";
    stack.appendChild(node);
    window.setTimeout(function () { node.style.opacity = "0"; node.style.transform = "translateY(6px)"; window.setTimeout(function () { node.remove(); }, 220); }, 4200);
  }

  /*===== النوافذ المنبثقة =====*/
  function getDialog(target) { return typeof target === "string" ? document.getElementById(target) : target; }
  function openDialog(target) {
    const dialog = getDialog(target);
    if (!dialog) return;
    if (typeof dialog.showModal === "function") { if (!dialog.open) dialog.showModal(); } else { dialog.setAttribute("open", ""); }
    window.setTimeout(function () {
      const first = dialog.querySelector("input:not([type='hidden']):not([readonly]), select, textarea, button[data-autofocus]");
      if (first) first.focus();
    }, 35);
  }
  function closeDialog(target) {
    const dialog = getDialog(target);
    if (!dialog) return;
    if (typeof dialog.close === "function") dialog.close(); else dialog.removeAttribute("open");
  }
  function bindDialogs() {
    if (document.documentElement.dataset.sabilDialogs === "1") return;
    document.documentElement.dataset.sabilDialogs = "1";
    document.addEventListener("click", function (event) {
      const closer = event.target.closest("[data-close-dialog]");
      if (closer) { event.preventDefault(); closeDialog(closer.closest("dialog")); }
      const dialog = event.target.closest("dialog.app-dialog");
      if (dialog && event.target === dialog) dialog.close();
    });
  }

  /*===== التحقق من النماذج برسائل فرنسية =====*/
  function getFieldWrap(field) { return field.closest(".field") || field.parentElement; }
  function clearFieldError(field) {
    field.removeAttribute("aria-invalid");
    const wrap = getFieldWrap(field);
    if (!wrap) return;
    const error = wrap.querySelector(".field-error");
    if (error) { error.textContent = ""; error.classList.remove("is-visible"); }
  }
  function setFieldError(field, message) {
    field.setAttribute("aria-invalid", "true");
    const wrap = getFieldWrap(field);
    if (!wrap) return;
    let error = wrap.querySelector(".field-error");
    if (!error) { error = document.createElement("p"); error.className = "field-error"; wrap.appendChild(error); }
    error.textContent = message;
    error.classList.add("is-visible");
  }
  function formMessage(form, message) {
    let box = form.querySelector(".form-error");
    if (!box) { box = document.createElement("div"); box.className = "form-error"; form.insertBefore(box, form.firstChild); }
    if (message) {
      box.innerHTML = icon("warning") + "<span>" + esc(message) + "</span>";
      box.classList.add("is-visible");
    } else {
      box.classList.remove("is-visible");
      box.innerHTML = "";
    }
  }
  function clearValidation(form) {
    if (!form) return;
    form.querySelectorAll("[aria-invalid='true']").forEach(function (field) { field.removeAttribute("aria-invalid"); });
    form.querySelectorAll(".field-error").forEach(function (error) { error.textContent = ""; error.classList.remove("is-visible"); });
    formMessage(form, "");
  }
  function fieldLabel(field) {
    if (field.id) {
      const label = document.querySelector("label[for='" + field.id.replace(/'/g, "\\'") + "']");
      if (label) return label.textContent.replace("*", "").trim();
    }
    const wrap = field.closest(".field");
    const label = wrap && wrap.querySelector(".field-label");
    return label ? label.textContent.replace("*", "").trim() : "Ce champ";
  }
  function validate(form) {
    if (!form) return false;
    clearValidation(form);
    const fields = Array.from(form.querySelectorAll("input[required], select[required], textarea[required]")).filter(function (field) {
      return !field.disabled && field.type !== "hidden";
    });
    let first = null;
    fields.forEach(function (field) {
      const label = fieldLabel(field);
      let message = "";
      if (field.type === "checkbox") {
        if (!field.checked) message = "Veuillez cocher la case « " + label + " ».";
      } else if (!String(field.value || "").trim()) {
        message = "Veuillez renseigner « " + label + " ».";
      } else if (field.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(field.value.trim())) {
        message = "Veuillez saisir une adresse e-mail valide.";
      } else if (field.type === "number") {
        const n = Number(field.value);
        if (field.min !== "" && n < Number(field.min)) message = "La valeur minimale autorisée est " + field.min + ".";
        if (field.max !== "" && n > Number(field.max)) message = "La valeur maximale autorisée est " + field.max + ".";
      } else if (field.type === "date" && isNaN(new Date(field.value + "T00:00:00").getTime())) {
        message = "Veuillez saisir une date valide.";
      }
      if (message) {
        setFieldError(field, message);
        if (!first) first = field;
      }
    });
    if (first) {
      formMessage(form, "Certains champs nécessitent votre attention. Veuillez corriger les informations signalées.");
      first.scrollIntoView({ block: "center", behavior: "smooth" });
      window.setTimeout(function () { first.focus(); }, 200);
      return false;
    }
    return true;
  }
  function bindForm(form) {
    if (!form || form.dataset.validationBound === "1") return;
    form.dataset.validationBound = "1";
    form.addEventListener("input", function (event) {
      const field = event.target.closest("input, select, textarea");
      if (field) clearFieldError(field);
    });
    form.addEventListener("change", function (event) {
      const field = event.target.closest("input, select, textarea");
      if (field) clearFieldError(field);
    });
  }

  function debounce(fn, delay) {
    let timer = null;
    return function () { const args = arguments; const ctx = this; clearTimeout(timer); timer = setTimeout(function () { fn.apply(ctx, args); }, delay || 250); };
  }

  /*===== تحويل المبلغ إلى حروف فرنسية للوصولات =====*/
  const UNITS = ["zéro", "un", "deux", "trois", "quatre", "cinq", "six", "sept", "huit", "neuf", "dix", "onze", "douze", "treize", "quatorze", "quinze", "seize"];
  function belowHundred(n) {
    if (n < 17) return UNITS[n];
    if (n < 20) return "dix-" + UNITS[n - 10];
    if (n < 70) {
      const tens = ["", "", "vingt", "trente", "quarante", "cinquante", "soixante"][Math.floor(n / 10)];
      const unit = n % 10;
      return unit ? tens + (unit === 1 ? " et un" : "-" + UNITS[unit]) : tens;
    }
    if (n < 80) {
      if (n === 71) return "soixante et onze";
      return "soixante-" + belowHundred(n - 60);
    }
    if (n === 80) return "quatre-vingts";
    return "quatre-vingt-" + belowHundred(n - 80);
  }
  function belowThousand(n, pluralHundreds) {
    const hundreds = Math.floor(n / 100);
    const rest = n % 100;
    const parts = [];
    if (hundreds) {
      if (hundreds === 1) parts.push("cent");
      else parts.push(UNITS[hundreds] + " cent" + (rest === 0 && pluralHundreds !== false ? "s" : ""));
    }
    if (rest) parts.push(belowHundred(rest));
    return parts.join(" ");
  }
  function integerToWords(n) {
    if (n === 0) return "zéro";
    const parts = [];
    const millions = Math.floor(n / 1000000);
    const thousands = Math.floor((n % 1000000) / 1000);
    const rest = n % 1000;
    if (millions) parts.push(belowThousand(millions, true) + " million" + (millions > 1 ? "s" : ""));
    if (thousands) parts.push(thousands === 1 ? "mille" : belowThousand(thousands, false) + " mille");
    if (rest) parts.push(belowThousand(rest, true));
    return parts.join(" ");
  }
  function amountInWords(value) {
    const amount = Math.abs(Number(value) || 0);
    const whole = Math.floor(amount);
    const cents = Math.round((amount - whole) * 100);
    let text = integerToWords(whole) + " dirham" + (whole > 1 ? "s" : "");
    if (cents) text += " et " + integerToWords(cents) + " centime" + (cents > 1 ? "s" : "");
    return text;
  }

  /*===== وثائق الطباعة المطابقة للمراجع (01..07) =====*/
const COMPANY = {
  get adresse() { return (window.SabilSettings && window.SabilSettings.get("contact.adresse", "Bd Hassan II, 26000 Berrechid")) || "Bd Hassan II, 26000 Berrechid"; },
  get tel() { return (window.SabilSettings && window.SabilSettings.get("contact.telephone", "06 00 00 00 00")) || "06 00 00 00 00"; },
  get email() { return (window.SabilSettings && window.SabilSettings.get("contact.email", "contact@sabil.ma")) || "contact@sabil.ma"; },
  get rc() { return (window.SabilSettings && window.SabilSettings.get("site.rc", "000000")) || "000000"; },
  get if_() { return (window.SabilSettings && window.SabilSettings.get("site.if_", "000000000")) || "000000000"; },
  get ice() { return (window.SabilSettings && window.SabilSettings.get("site.ice", "000000000000000")) || "000000000000000"; }
};
const MOIS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
function printArea() { return document.getElementById("print-area"); }
function tval(value) { return String(value == null ? "" : value).trim(); }
function dtext(value) { return value ? formatDate(value) : "—"; }
function drect(value) { if (!value) return "—"; const parts = String(value).slice(0, 10).split("-"); return parts.length === 3 ? parts[2] + "/" + parts[1] + "/" + parts[0] : String(value); }
function dlong(value) { if (!value) return "—"; const parts = String(value).slice(0, 10).split("-"); if (parts.length !== 3) return String(value); return Number(parts[2]) + " " + MOIS[Number(parts[1]) - 1] + " " + parts[0]; }
function dhour(value) { return value ? String(value).replace(":", "h") : "—"; }
function money(value) { return Number(value || 0).toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " MAD"; }
function mmoney(value) { return Number(value || 0).toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
function plain(value) { return Number(value || 0).toLocaleString("fr-FR", { maximumFractionDigits: 0 }); }
function cap(value) { const text = tval(value); return text ? text.charAt(0).toUpperCase() + text.slice(1) : "—"; }
function up(value) { return tval(value).toUpperCase(); }
function insuredName(client) { return client ? (up(client.nom) + " " + cap(client.prenom)).trim() : "—"; }
function clientName(client) { return client ? tval(client.prenom) + " " + tval(client.nom) : "—"; }
function telFr(value) {
  const digits = tval(value).replace(/[^0-9+]/g, "");
  if (digits.length === 10 && digits.indexOf("0") === 0) return digits.slice(0, 2) + " " + digits.slice(2, 4) + " " + digits.slice(4, 6) + " " + digits.slice(6, 8) + " " + digits.slice(8);
  return tval(value) || "—";
}
function city(agence) { return tval(agence).split("—")[0].trim() || "Berrechid"; }
function docLogo(className) {
  const logo = (window.SabilSettings && window.SabilSettings.get("site.logo", "")) || "assets/logo-sabil-print.png";
  const nom = (window.SabilSettings && window.SabilSettings.get("site.nom", "Sabil Assurance")) || "Sabil Assurance";
  return "<img class='doc__logo " + (className || "") + "' src='" + logo + "' alt='" + esc(nom) + "'>";
}
function companyBlock(firstLine) {
  return "<div class='doc-company'>" + (firstLine ? esc(firstLine) + "<br>" : "") +
    esc(COMPANY.adresse) + "<br>Tél : " + esc(COMPANY.tel) + " | " + esc(COMPANY.email) + "<br>" +
    "RC " + esc(COMPANY.rc) + " | IF " + esc(COMPANY.if_) + " | ICE " + esc(COMPANY.ice) + "</div>";
}
function secBar(title, cls) { return "<div class='doc-sec " + (cls || "") + "'>" + esc(title) + "</div>"; }
function infoTable(rows) {
  return "<table class='doc-info'><tbody>" + rows.map(function (row) {
    return "<tr><td>" + esc(row[0]) + "</td><td>" + (row[2] ? row[1] : "<strong>" + esc(row[1] == null || row[1] === "" ? "—" : row[1]) + "</strong>") + "</td></tr>";
  }).join("") + "</tbody></table>";
}
function docFoot(text) { return "<div class='doc__foot'>" + esc(text) + "</div>"; }
function signBox(className, cells) {
  return "<div class='doc-sign " + (className || "") + "'>" + cells.map(function (cell) {
    return "<div class='doc-sign__cell'><div class='doc-sign__title'>" + esc(cell.title) + "</div>" +
      (cell.note ? "<div class='doc-sign__note'>" + esc(cell.note) + "</div>" : "") +
      "<div class='doc-sign__line'></div><div class='doc-sign__name'>" + (cell.lines || []).map(function (line) { return esc(line); }).join("<br>") + "</div></div>";
  }).join("") + "</div>";
}
function launch() {
  document.querySelectorAll("dialog[open]").forEach(function (dialog) { try { dialog.close(); } catch (error) { /* ignore */ } });
  window.setTimeout(function () { window.print(); }, 150);
}
function paintDoc(html, cls) {
  const area = printArea();
  if (!area) return false;
  area.innerHTML = "<div class='doc " + (cls || "") + "'>" + html + "</div>";
  launch();
  return true;
}
function docTitle(title, subtitle, extraClass) {
  return "<h1 class='doc__title " + (extraClass || "") + "'>" + esc(title) + "</h1>" + (subtitle ? "<p class='doc__subtitle'>" + subtitle + "</p>" : "");
}
function dots(length) { return "<span class='dotted'>" + new Array(Math.max(6, length || 24) + 1).join(".") + "</span>"; }
function filled(value, length) { const text = tval(value); return text ? esc(text) : dots(length); }
function box(options) { return "<span class='doc-check'>" + (options ? "&#9746;" : "&#9744;") + "</span>"; }
function choice(list, active) {
  return list.map(function (item) { return box(up(item) === up(active)) + " " + esc(item); }).join("&nbsp; ");
}
function cell(label, value, full) {
  return "<div class='doc-form__cell" + (full ? " doc-form__cell--full" : "") + "'><span class='doc-form__label'>" + esc(label) + "</span><span class='doc-form__value'>" + value + "</span></div>";
}
// 01 - استمارة الانخراط
function printFicheClient(client) {
  if (!client) return;
  const vehicles = SabilData.getVehiculesByClient(client.id) || [];
  const vehicle = vehicles[0] || null;
  if (!vehicle) { printFicheVehicule(null); return; }
  const drivers = Array.isArray(vehicle.conducteurs) ? vehicle.conducteurs : [];
  const firstDriver = drivers[0] && tval(drivers[0].nom).replace(/\s+/g, " ").toLowerCase() !== clientName(client).toLowerCase() ? drivers[0] : null;
  const conductor1 = firstDriver ? "Nom " + esc(firstDriver.nom) + " &nbsp; Permis n° " + esc(firstDriver.numero_permis) + " &nbsp; Date " + esc(drect(firstDriver.date_permis)) : "Nom " + dots(26) + " Permis n° " + dots(22) + " Date " + dots(14);
  const identity =
    cell("Nom", filled(client.nom, 26)) + cell("Prénom", filled(client.prenom, 26)) +
    cell("CIN / Passeport", filled(client.cin_passeport, 16)) + cell("Date de naissance", client.date_naissance ? esc(drect(client.date_naissance)) : dots(14)) +
    cell("Adresse complète", filled(client.adresse, 56), true) +
    cell("Ville", filled(client.ville, 16)) + cell("Code postal", filled(client.code_postal, 8)) +
    cell("Téléphone mobile", filled(client.telephone_mobile, 16)) + cell("Email", filled(client.email, 30)) +
    cell("Profession", filled(client.profession, 16)) +
    cell("Situation familiale", "<span class='doc-check'>" + (up(client.situation_familiale).indexOf("MARI") === 0 ? "&#9744;" : "&#9746;") + "</span> Célibataire &nbsp; <span class='doc-check'>" + (up(client.situation_familiale).indexOf("MARI") === 0 ? "&#9746;" : "&#9744;") + "</span> Marié(e)");
  const vehicleBlock =
    cell("Immatriculation", filled(vehicle.immatriculation, 18)) + cell("Marque", filled(vehicle.marque, 18)) +
    cell("Modèle / Type", filled(vehicle.modele, 18)) + cell("Puissance fiscale", (vehicle.puissance_fiscale ? esc(vehicle.puissance_fiscale) : dots(6)) + " CV") +
    cell("Date 1ère mise en circulation", vehicle.date_mise_circulation ? esc(drect(vehicle.date_mise_circulation)) : dots(14)) + cell("Carburant", choice(["Essence", "Diesel", "Hybride", "Électrique"], vehicle.carburant)) +
    cell("N° de châssis", filled(vehicle.num_chassis, 34)) + cell("Nombre de places", filled(vehicle.nombre_places, 6)) +
    cell("Usage principal", choice(["Tourisme", "Professionnel", "Transport marchandises"], vehicle.usage) + " " + box(false) + " Autre : " + dots(12), true) +
    cell("Valeur à neuf estimée (MAD)", filled(plain(vehicle.valeur_neuf), 18)) + cell("Valeur actuelle estimée", filled(plain(vehicle.valeur_actuelle), 18));
  const html =
    "<div class='doc-fiche__head'><div class='doc-fiche__brand'><span class='doc-fiche__logo-box'>" + docLogo() + "</span>" +
    "<span><span class='doc-fiche__name'><strong>SABIL ASSURANCE</strong></span><br><span class='doc-fiche__tag'>Fiche d'inscription / Demande d'adhésion</span></span></div>" +
    "<div class='doc-fiche__badge'>FORMULAIRE<br>CLIENT</div></div>" +
    "<p class='doc-fiche__intro'>À remplir par le futur assuré lors de la première visite en agence ou en ligne.</p>" +
    "<div class='doc-fiche__refs'><span><b>N° Demande :</b> " + esc(client.numero_demande || "DEM-" + new Date().getFullYear() + "-00____") + "</span>" +
    "<span><b>Date :</b> " + esc(drect(client.date_inscription || SabilData.todayISO())) + "</span>" +
    "<span><b>Agence :</b> " + esc(client.agence || "Berrechid") + "</span></div>" +
    secBar("1. Identité du souscripteur") + "<div class='doc-form'>" + identity + "</div>" +
    secBar("2. Véhicule à assurer") + "<div class='doc-form'>" + vehicleBlock + "</div>" +
    secBar("3. Conducteurs habituels (optionnel)") +
    "<p class='doc-fiche__line'>Conducteur 1 (si différent) : " + conductor1 + "</p>" +
    "<p class='doc-fiche__line'>Conducteur 2 : Nom " + dots(26) + " Permis n° " + dots(22) + " Date " + dots(14) + "</p>" +
    secBar("4. Déclaration et signature") +
    "<p class='doc-fiche__decl'>Je soussigné(e) déclare que les informations fournies sont exactes et m'engage à informer Sabil Assurance de tout changement. Je demande l'établissement d'un devis d'assurance automobile sur la base de ces éléments.</p>" +
    signBox("doc-sign--teal", [{ title: "Signature du demandeur", note: "(« Lu et approuvé »)", lines: ["Date : " + dtext(client.date_inscription || SabilData.todayISO())] }, { title: "Visa de l'agent", lines: ["Nom de l'agent : ……………………"] }]) +
    docFoot("Sabil Assurance – Formulaire d'inscription client – Projet scolaire Merise");
  paintDoc(html, "doc-fiche");
}
// 02 - عرض السعر
function printDevis(d) {
  if (!d) return;
  const client = d.client || (d.client_id ? SabilData.getClient(d.client_id) : null);
  const vehicle = d.vehicule || (d.vehicule_id ? SabilData.getVehicule(d.vehicule_id) : null);
  const garanties = (d.garanties || []).map(function (g) {
    return "<tr><td>" + esc(g.libelle) + "</td><td>" + esc(g.plafond) + "</td><td>" + esc(g.franchise) + "</td><td class='num'>" + esc(mmoney(g.prime)) + "</td></tr>";
  }).join("");
  const html =
    "<div class='doc-devis__head'>" + docLogo() + companyBlock("Devis d'assurance automobile") + "</div>" +
    "<div class='doc-devis__rule'></div>" +
    docTitle("DEVIS D'ASSURANCE AUTOMOBILE", "Réf. " + esc(d.numero_devis) + " | Émis le " + esc(dtext(d.date_emission)) + " | Valable jusqu'au " + esc(dtext(d.date_validite)), "doc-devis__title") +
    "<div class='doc-parties'><div class='doc-parties__col'><div class='doc-parties__title'>SOUSCRIPTEUR</div>" +
    "<p><strong>" + esc(insuredName(client)) + "</strong></p>" +
    "<p>CIN : " + esc(client ? client.cin_passeport : "—") + "</p>" +
    "<p>" + esc(client ? client.adresse : "—") + "</p>" +
    "<p>" + esc(client ? (client.code_postal ? client.code_postal + " " : "") + client.ville : "—") + "</p>" +
    "<p>Tél : " + esc(client ? telFr(client.telephone_mobile) : "—") + "</p>" +
    "<p>" + esc(client ? client.email : "—") + "</p></div>" +
    "<div class='doc-parties__col'><div class='doc-parties__title'>VÉHICULE</div>" +
    "<p><strong>" + esc(vehicle ? up(vehicle.marque) + " " + vehicle.modele : d.vehicule_libelle || "—") + "</strong></p>" +
    "<p>Immat. : " + esc(vehicle ? vehicle.immatriculation : d.immatriculation || "—") + "</p>" +
    "<p>Puissance : " + esc(vehicle ? vehicle.puissance_fiscale + " CV" : "—") + " | " + esc(vehicle ? vehicle.carburant : "—") + "</p>" +
    "<p>Mise en circulation : " + esc(vehicle ? dtext(vehicle.date_mise_circulation) : "—") + "</p>" +
    "<p>Usage : " + esc(vehicle ? vehicle.usage : "Tourisme") + (vehicle && up(vehicle.usage) === "TOURISME" ? " (privé)" : "") + "</p>" +
    "<p>Valeur vénale : " + esc(plain(d.valeur_venale)) + " MAD</p></div></div>" +
    secBar("GARANTIES PROPOSÉES ET TARIFICATION") +
    "<table class='doc-grid-table'><thead><tr><th>Garantie</th><th>Capital / Plafond</th><th>Franchise</th><th class='num'>Prime (MAD)</th></tr></thead><tbody>" + garanties + "</tbody></table>" +
    "<table class='doc-totals'><tbody><tr><td>Prime nette annuelle</td><td>" + esc(money(d.prime_nette)) + "</td></tr>" +
    "<tr><td>Taxes (TVA + parafiscales)</td><td>" + esc(money(d.taxes)) + "</td></tr>" +
    "<tr><td>PRIME TOTALE TTC</td><td>" + esc(money(d.total_ttc)) + "</td></tr></tbody></table>" +
    "<p class='doc-note'>Ce devis est valable 30 jours. Il ne constitue pas un engagement de couverture. La souscription effective est conditionnée à l'acceptation du risque et au paiement de la prime.</p>" +
    "<div class='doc-signatures2'><div>Le Conseiller<div class='doc-signatures2__line'>" + esc(d.conseiller || "Sabil Assurance") + "<br>Agence " + esc(city(d.agence)) + "</div></div>" +
    "<div>Le Client<br>(Bon pour accord)<div class='doc-signatures2__line'>" + esc(insuredName(client)) + "<br>" + esc(dtext(d.date_acceptation || d.date_emission)) + "</div></div></div>" +
    docFoot("Sabil Assurance – Devis " + d.numero_devis + " – Projet scolaire Merise");
  paintDoc(html, "doc-devis");
}
// 03 - شهادة التأمين
function policyGuarantees(p) {
  const list = p.garanties || [];
  const find = function (code) { return list.find(function (g) { return String(g.libelle || "").toLowerCase().indexOf(code) !== -1; }) || null; };
  const rc = find("responsabilité"), dta = find("dommages"), vol = find("vol"), inc = find("incendie"), bris = find("bris"), def = find("défense"), ass = find("assistance");
  return [
    ["Responsabilité Civile", rc ? rc.plafond : "50 000 000 MAD", rc ? rc.franchise : "Néant"],
    ["Dommages tous accidents", dta ? dta.plafond : "Valeur vénale", dta ? dta.franchise : "2 500 MAD"],
    ["Vol + Incendie", (vol || inc) ? "Valeur vénale" : "—", Math.max(Number(vol ? vol.franchise_montant : 0), Number(inc ? inc.franchise_montant : 0)) ? plain(Math.max(Number(vol ? vol.franchise_montant : 0), Number(inc ? inc.franchise_montant : 0))) + " MAD" : "Néant"],
    ["Bris de glaces", bris ? bris.plafond : "Réel", bris ? bris.franchise : "500 MAD"],
    ["Défense Recours + Assistance", (def || ass) ? "Selon conditions" : "—", "Néant"]
  ];
}
function printAttestation(p) {
  if (!p) return;
  const client = p.client || (p.client_id ? SabilData.getClient(p.client_id) : null);
  const vehicle = p.vehicule || (p.vehicule_id ? SabilData.getVehicule(p.vehicule_id) : null);
  const devis = p.devis || (p.devis_id ? SabilData.getDevisById(p.devis_id) : null);
  const net = devis ? Number(devis.prime_nette || 0) : Math.round(Number(p.prime_ttc || 0) / 1.13);
  const taxes = devis ? Number(devis.taxes || 0) : Number(p.prime_ttc || 0) - net;
  const payment = (SabilData.getPaiements() || []).find(function (pay) { return pay.police_id === p.id && pay.statut === "Payé"; });
  const mode = "Annuel – " + esc(p.mode_reglement || "Virement") + (payment ? " (payé le " + esc(dtext(payment.date_paiement)) + ")" : "");
  const rows = policyGuarantees(p).map(function (row) {
    return "<tr><td>" + esc(row[0]) + "</td><td>" + esc(row[1]) + "</td><td>" + esc(row[2]) + "</td></tr>";
  }).join("");
  const html =
    "<div class='doc-police__head'><div class='doc-police__logo-box'>" + docLogo() + "</div>" +
    "<div class='doc-police__no'>POLICE N°<br><b>" + esc(p.numero_police) + "</b></div></div>" +
    docTitle("ATTESTATION D'ASSURANCE AUTOMOBILE", "USAGE : " + esc(up(p.usage || (vehicle ? vehicle.usage : "Tourisme"))) + " • CONTRAT ANNUEL", "doc-police__title") +
    "<div class='doc-dates'><div class='doc-dates__cell'><div class='doc-dates__label'>DU</div><div class='doc-dates__value'>" + esc(dlong(p.date_debut)) + "<br>00h00</div></div>" +
    "<div class='doc-dates__cell'><div class='doc-dates__label'>AU</div><div class='doc-dates__value'>" + esc(dlong(p.date_fin)) + "<br>24h00</div></div>" +
    "<div class='doc-dates__cell'><div class='doc-dates__label'>DURÉE</div><div class='doc-dates__value'>12 mois ferme</div></div></div>" +
    secBar("ASSURÉ ET VÉHICULE") + infoTable([
      ["Assuré", insuredName(client) + " – CIN " + (client ? client.cin_passeport : "—")],
      ["Adresse", client ? [client.adresse, client.code_postal + " " + client.ville].filter(Boolean).join(" – ") : "—"],
      ["Téléphone", client ? telFr(client.telephone_mobile) : "—"],
      ["Immatriculation", vehicle ? vehicle.immatriculation : "—"],
      ["Marque / Type", vehicle ? up(vehicle.marque) + " / " + vehicle.modele : "—"],
      ["N° châssis", vehicle ? vehicle.num_chassis : "—"],
      ["Puissance / Carburant", vehicle ? vehicle.puissance_fiscale + " CV – " + vehicle.carburant : "—"],
      ["Mise en circulation", vehicle ? dtext(vehicle.date_mise_circulation) : "—"]
    ]) +
    secBar("GARANTIES SOUSCRITES") +
    "<table class='doc-grid-table'><thead><tr><th>Garantie</th><th>Plafond</th><th>Franchise</th></tr></thead><tbody>" + rows + "</tbody></table>" +
    secBar("PRIME") +
    "<table class='doc-prime'><tbody><tr><td>Prime nette</td><td>" + esc(money(net)) + "</td></tr><tr><td>Taxes</td><td>" + esc(money(taxes)) + "</td></tr>" +
    "<tr><td>Prime TTC</td><td>" + esc(money(p.prime_ttc)) + "</td></tr><tr><td>Mode de règlement</td><td>" + mode + "</td></tr></tbody></table>" +
    "<p class='doc-police__legal'>Le présent document fait présumer que l'obligation d'assurance a été satisfaite pour la période indiquée. Attestation délivrée sous réserve du paiement effectif de la prime.</p>" +
    "<div class='doc-police__foot'><div>Fait à " + esc(city(p.agence)) + ", le " + esc(dtext(p.date_emission)) + "</div>" +
    "<div class='doc-police__sign'>Pour Sabil Assurance<div class='line'><strong>" + esc(p.signataire || "Mustapha Kassimi") + "</strong><br>Directeur d'Agence</div></div></div>" +
    docFoot("Sabil Assurance – Police " + p.numero_police + " – Projet scolaire Merise");
  paintDoc(html, "doc-police");
}
// 04 - وصل الأداء
function printRecu(p) {
  if (!p) return;
  const client = p.client || (p.client_id ? SabilData.getClient(p.client_id) : null);
  const vehicle = p.vehicule || (p.vehicule_id ? SabilData.getVehicule(p.vehicule_id) : null);
  const police = p.police || (p.police_id ? SabilData.getPoliceById(p.police_id) : null);
  const period = tval(p.periode).split(/ au /i).map(function (part) { return dtext(part.trim()); }).filter(Boolean).join(" → ");
  const mode = tval(p.mode) + (tval(p.reference) ? " – " + tval(p.reference) : "");
  const statut = up(p.statut) === "PAYÉ" || up(p.statut) === "PAYE" ? "PAYÉ – VALIDÉ" : up(p.statut);
  const html =
    "<div class='doc-recu__head'>" + docLogo() + "<div class='doc-recu__addr'>" + esc(COMPANY.adresse) + " | " + esc(COMPANY.tel) + "</div></div>" +
    "<div class='doc-recu__rule'></div>" +
    docTitle("REÇU DE PAIEMENT / QUITTANCE", "", "doc-recu__title") +
    "<div class='doc-recu__number'>N° " + esc(p.numero_recu) + "</div>" +
    "<table class='doc-recu-table'><tbody>" +
    "<tr><td>Reçu de</td><td><strong>" + esc(insuredName(client)) + " – CIN " + esc(client ? client.cin_passeport : "—") + "</strong></td></tr>" +
    "<tr><td>Police n°</td><td><strong>" + esc(police ? police.numero_police : p.numero_police || "—") + "</strong></td></tr>" +
    "<tr><td>Véhicule</td><td><strong>" + esc(vehicle ? up(vehicle.marque) + " " + vehicle.modele + " – " + vehicle.immatriculation : p.vehicule_libelle || "—") + "</strong></td></tr>" +
    "<tr><td>Nature</td><td><strong>" + esc(cap(p.nature)) + " " + esc(p.periode ? "" : "") + "</strong></td></tr>" +
    "<tr><td>Période</td><td><strong>" + esc(period || "—") + "</strong></td></tr>" +
    "<tr><td>Montant TTC</td><td><strong>" + esc(money(p.montant_ttc)) + "</strong></td></tr>" +
    "<tr><td>Mode</td><td><strong>" + esc(cap(mode)) + "</strong></td></tr>" +
    "<tr><td>Date</td><td><strong>" + esc(dtext(p.date_paiement)) + "</strong></td></tr>" +
    "<tr><td>Statut</td><td><strong class='doc-recu__status'>" + esc(statut) + "</strong></td></tr></tbody></table>" +
    "<p class='doc-recu__words'>Nous accusons réception de la somme de " + esc(amountInWords(p.montant_ttc).toLowerCase()) + " (" + esc(money(p.montant_ttc)) + ") au titre de la prime d'assurance automobile relative à la police citée ci-dessus. Le présent reçu vaut quitus pour la période indiquée.</p>" +
    signBox("doc-sign--green", [{ title: "Agent / Caissier", lines: [p.caissier || "Sabil Assurance", dtext(p.date_paiement)] }, { title: "Cachet de l'agence", lines: ["Sabil Assurance", city(p.agence)] }]) +
    docFoot("Sabil Assurance – Reçu " + p.numero_recu + " – Projet scolaire Merise");
  paintDoc(html, "doc-recu");
}
// 05 - تصريح بالحادث
function sameText(a, b) { return tval(a).replace(/\s+/g, " ").toLowerCase() === tval(b).replace(/\s+/g, " ").toLowerCase(); }
function printDeclaration(s) {
  if (!s) return;
  const client = s.client || (s.client_id ? SabilData.getClient(s.client_id) : null);
  const vehicle = s.vehicule || (s.vehicule_id ? SabilData.getVehicule(s.vehicule_id) : null);
  const police = s.police || (s.police_id ? SabilData.getPoliceById(s.police_id) : null);
  const conductor = tval(s.conducteur_nom) || (client ? clientName(client) : "—");
  const selfDriver = client && sameText(conductor, clientName(client)) ? " (lui-même)" : "";
  const blesses = up(s.blesses) === "NON" ? "Non (conducteur et tiers)" : (tval(s.blesses) ? "Oui – " + tval(s.blesses) : "—");
  const html =
    "<div class='doc-decl__head'><div class='doc-decl__brand'><span class='doc-decl__logo-box'>" + docLogo() + "</span>" +
    "<span><span class='doc-decl__name'><strong>SABIL ASSURANCE</strong></span><br><span class='doc-decl__tag'>Service Sinistres</span></span></div>" +
    "<div class='doc-decl__badge'>SINISTRE<br>" + esc(s.numero_sinistre) + "</div></div>" +
    docTitle("DÉCLARATION DE SINISTRE AUTOMOBILE", "Date de déclaration : " + esc(dtext(s.date_declaration)) + " | Première déclaration : " + esc(cap(s.premiere_declaration)), "doc-decl__title") +
    secBar("1. ASSURÉ ET POLICE") + infoTable([
      ["Assuré", insuredName(client)],
      ["N° Police", police ? police.numero_police : s.numero_police || "—"],
      ["Immatriculation", (vehicle ? vehicle.immatriculation : s.immatriculation || "—") + (vehicle ? " – " + up(vehicle.marque) + " " + vehicle.modele : "")],
      ["Téléphone", telFr(s.conducteur_telephone || (client ? client.telephone_mobile : ""))]
    ]) +
    secBar("2. CONDUCTEUR AU MOMENT DU SINISTRE") + infoTable([
      ["Nom", conductor + selfDriver],
      ["N° Permis", tval(s.conducteur_permis) + (s.permis_validite ? " – Valide jusqu'au " + dtext(s.permis_validite) : "")],
      ["Téléphone", telFr(s.conducteur_telephone || (client ? client.telephone_mobile : ""))]
    ]) +
    secBar("3. CIRCONSTANCES") + infoTable([
      ["Date et heure", dtext(s.date_sinistre) + " à " + dhour(s.heure_sinistre)],
      ["Lieu", s.lieu],
      ["Nature", s.nature],
      ["Points de choc", s.points_de_choc],
      ["Véhicule roulant", cap(s.vehicule_roulant)],
      ["Blessés", blesses],
      ["État d'ivresse", up(s.ivresse) === "OUI" ? "Oui" : "Non"],
      ["Constat amiable", up(s.constat_amiable_joint) === "OUI" ? "Oui – joint" : "Non"],
      ["PV de police", up(s.pv_police) === "OUI" ? "Oui" : "Non"],
      ["Assistance / Remorquage", up(s.assistance_remorquage) === "OUI" ? "Oui" : "Non"]
    ]) +
    secBar("4. DESCRIPTION DÉTAILLÉE") +
    "<p class='doc-decl__text'>" + esc(s.description || "—") + "</p>" +
    "<p class='doc-decl__text'><strong>ENGAGEMENT :</strong> Je déclare sur l'honneur que les renseignements ci-dessus sont exacts et conformes à la réalité. Je m'engage à assumer les conséquences de toute fausse déclaration.</p>" +
    signBox("doc-sign--red", [{ title: "Signature de l'assuré", note: "« Lu et approuvé »", lines: [insuredName(client), dtext(s.date_declaration)] }, { title: "Visa agence / Service sinistres", lines: ["Sabil Assurance", police ? city(police.agence) : "Casablanca"] }]) +
    docFoot("Sabil Assurance – Déclaration " + s.numero_sinistre + " – Projet scolaire Merise");
  paintDoc(html, "doc-decl");
}
// 06 - المحضر الودي
function circumstancesList(s) {
  const c = s.constat || {};
  if (Array.isArray(c.circonstances) && c.circonstances.length) return c.circonstances.slice();
  const text = tval(c.circonstances);
  if (!text) return ["Circonstances non précisées – voir le constat original."];
  return text.split(/\n+|(?<=[.!?])\s+/).map(function (part) { return part.trim(); }).filter(Boolean);
}
function printConstat(s) {
  if (!s) return;
  const client = s.client || (s.client_id ? SabilData.getClient(s.client_id) : null);
  const vehicle = s.vehicule || (s.vehicule_id ? SabilData.getVehicule(s.vehicule_id) : null);
  const police = s.police || (s.police_id ? SabilData.getPoliceById(s.police_id) : null);
  const c = s.constat || {};
  const who = tval(s.conducteur_nom) || (client ? clientName(client) : "—");
  const tiers = tval(c.tiers_nom) || "—";
  const croquis = tval(c.croquis || c.croqui);
  const abCell = function (label, value) { return "<div class='doc-ab__label'>" + esc(label) + "</div><div class='doc-ab__value'>" + esc(value || "—") + "</div>"; };
  const bullet = circumstancesList(s).map(function (item) { return "<li>" + esc(item) + "</li>"; }).join("");
  const html =
    "<div class='doc-constat__head'>" + docLogo() + companyBlock("") + "</div>" +
    "<div class='doc-constat__rule'></div>" +
    docTitle("CONSTAT AMIABLE D'ACCIDENT AUTOMOBILE", "(Version simplifiée – usage projet scolaire)", "doc-constat__title") +
    secBar("DATE – HEURE – LIEU") +
    "<div class='doc-crash-meta'><div><span>Date</span><b>" + esc(dtext(s.date_sinistre)) + "</b></div><div><span>Heure</span><b>" + esc(dhour(s.heure_sinistre)) + "</b></div><div><span>Lieu</span><b>" + esc(s.lieu) + "</b></div></div>" +
    secBar("VÉHICULE A (Assuré Sabil) | VÉHICULE B (Tiers)") +
    "<div class='doc-ab'><div class='doc-ab__col doc-ab__col--a'>" +
    abCell("Assuré", insuredName(client) + " – " + (client ? client.cin_passeport : "—")) +
    abCell("Adresse", client ? [client.adresse, client.ville].filter(Boolean).join(", ") : "—") +
    abCell("Véhicule", vehicle ? up(vehicle.marque) + " " + vehicle.modele + " – " + vehicle.immatriculation : "—") +
    abCell("Police", (police ? police.numero_police : "—") + " (Sabil)") +
    abCell("Conducteur", who + (tval(s.conducteur_permis) ? " – Permis " + tval(s.conducteur_permis) : "")) +
    abCell("Point de choc", s.points_de_choc) + "</div>" +
    "<div class='doc-ab__col doc-ab__col--b'>" +
    abCell("Assuré / Conducteur", tiers + (tval(c.tiers_cin) ? " – " + tval(c.tiers_cin) : "")) +
    abCell("Adresse", c.tiers_adresse) +
    abCell("Véhicule", tval(c.tiers_vehicule) + (tval(c.tiers_immatriculation) ? " – " + tval(c.tiers_immatriculation) : "")) +
    abCell("Police", (tval(c.tiers_police) || "—") + (tval(c.tiers_compagnie) ? " (" + tval(c.tiers_compagnie) + ")" : "")) +
    abCell("Conducteur", (tval(c.tiers_conducteur) || tiers) + (tval(c.tiers_permis) ? " – Permis " + tval(c.tiers_permis) : "")) +
    abCell("Point de choc", c.tiers_point_choc) + "</div></div>" +
    secBar("CIRCONSTANCES RÉSUMÉES") + "<ul class='doc-bullets'>" + bullet + "</ul>" +
    secBar("CROQUIS (espace libre)") +
    "<div class='doc-croquis'>[ Zone réservée au croquis de l'accident ]" + (croquis ? "<div class='doc-croquis__txt'>" + esc(croquis) + "</div>" : "") + "</div>" +
    "<div class='doc-sign doc-sign--navy'><div class='doc-sign__cell'><div class='doc-sign__title'>Signature Conducteur A</div><div class='doc-sign__line'></div><div class='doc-sign__name'>" + esc(who) + "<br>" + esc(dtext(s.date_sinistre)) + "</div></div>" +
    "<div class='doc-sign__cell'><div class='doc-sign__title'>Signature Conducteur B</div><div class='doc-sign__line'></div><div class='doc-sign__name'>" + esc(tval(c.tiers_conducteur) || tiers) + "<br>" + esc(dtext(s.date_sinistre)) + "</div></div></div>" +
    docFoot("Sabil Assurance – Constat amiable simplifié – Projet scolaire Merise");
  paintDoc(html, "doc-constat");
}
// 07 - إشعار استلام الحادث
function printAccuse(s) {
  if (!s) return;
  const client = s.client || (s.client_id ? SabilData.getClient(s.client_id) : null);
  const vehicle = s.vehicule || (s.vehicule_id ? SabilData.getVehicule(s.vehicule_id) : null);
  const police = s.police || (s.police_id ? SabilData.getPoliceById(s.police_id) : null);
  const pieces = Array.isArray(s.pieces_jointes) && s.pieces_jointes.length ? s.pieces_jointes.join(" + ") : "Déclaration de sinistre";
  const prochaine = tval(s.prochaine_etape) + (s.date_prochaine_etape ? " – prévue le " + dtext(s.date_prochaine_etape) : "");
  const html =
    "<div class='doc-accuse__head'>" + docLogo() + "<div class='doc-company'>Service Sinistres<br>" + esc(COMPANY.adresse) + "<br>Tél : " + esc(COMPANY.tel) + " | " + esc(COMPANY.email) + "<br>RC " + esc(COMPANY.rc) + " | IF " + esc(COMPANY.if_) + " | ICE " + esc(COMPANY.ice) + "</div></div>" +
    "<div class='doc-accuse__rule'></div>" +
    docTitle("ACCUSÉ DE RÉCEPTION DE SINISTRE", "Document interne / Client", "doc-accuse__title") +
    "<p class='doc-accuse__intro'>Nous accusons réception de votre déclaration de sinistre et vous communiquons les informations suivantes :</p>" +
    "<table class='doc-accuse-table'><tbody>" +
    "<tr><td>N° de sinistre attribué</td><td><strong>" + esc(s.numero_sinistre) + "</strong></td></tr>" +
    "<tr><td>Date de réception</td><td><strong>" + esc(dtext(s.date_declaration)) + "</strong></td></tr>" +
    "<tr><td>Assuré</td><td><strong>" + esc(insuredName(client)) + "</strong></td></tr>" +
    "<tr><td>Police</td><td><strong>" + esc(police ? police.numero_police : "—") + "</strong></td></tr>" +
    "<tr><td>Véhicule</td><td><strong>" + esc((vehicle ? vehicle.immatriculation : "—") + " – " + (vehicle ? up(vehicle.marque) + " " + vehicle.modele : "")) + "</strong></td></tr>" +
    "<tr><td>Date du sinistre</td><td><strong>" + esc(dtext(s.date_sinistre)) + "</strong></td></tr>" +
    "<tr><td>Nature</td><td><strong>" + esc(s.nature) + "</strong></td></tr>" +
    "<tr><td>Documents reçus</td><td><strong>" + esc(pieces) + "</strong></td></tr>" +
    "<tr><td>Gestionnaire assigné</td><td><strong>" + esc(s.gestionnaire || "—") + " – Service Sinistres</strong></td></tr>" +
    "<tr><td>Téléphone gestionnaire</td><td><strong>" + esc(telFr(s.gestionnaire_telephone || COMPANY.tel)) + "</strong></td></tr>" +
    "<tr><td>Prochaine étape</td><td><strong>" + esc(prochaine || "—") + "</strong></td></tr>" +
    "<tr><td>Statut actuel</td><td><strong>" + esc(s.statut || s.etape || "En cours d'instruction") + "</strong></td></tr></tbody></table>" +
    "<p class='doc-accuse__outro'>Vous serez contacté(e) par le gestionnaire pour convenir d'un rendez-vous d'expertise. Conservez ce document et le n° de sinistre pour tout suivi.</p>" +
    "<div class='doc-accuse__foot'><div>" + esc(city(police ? police.agence : "")) + ", le " + esc(dtext(s.date_declaration)) + "</div>" +
    "<div class='doc-accuse__sign'>Service Sinistres<div class='line'><strong>" + esc(s.gestionnaire || "Sabil Assurance") + "</strong><br>Gestionnaire</div></div></div>" +
    docFoot("Sabil Assurance – Accusé de réception " + s.numero_sinistre + " – Projet scolaire Merise");
  paintDoc(html, "doc-accuse");
}
// بطاقة المركبة (قسم المركبات)
function printFicheVehicule(vehicle) {
  if (!vehicle) return;
  const owner = vehicle.client || (vehicle.client_id ? SabilData.getClient(vehicle.client_id) : null);
  const drivers = Array.isArray(vehicle.conducteurs) ? vehicle.conducteurs : [];
  const rows = drivers.length ? drivers.map(function (d, i) {
    return "<tr><td>Conducteur " + (i + 1) + "</td><td><strong>" + esc(d.nom || "—") + "</strong></td><td>" + esc(d.numero_permis || "—") + "</td><td>" + esc(d.date_permis ? dtext(d.date_permis) : "—") + "</td></tr>";
  }).join("") : "<tr><td colspan='4'>Aucun conducteur déclaré.</td></tr>";
  const html =
    "<div class='doc-fiche__head'><div class='doc-fiche__brand'><span class='doc-fiche__logo-box'>" + docLogo() + "</span>" +
    "<span><span class='doc-fiche__name'><strong>SABIL ASSURANCE</strong></span><br><span class='doc-fiche__tag'>Fiche signalétique du véhicule assuré</span></span></div>" +
    "<div class='doc-fiche__badge'>FICHE<br>VÉHICULE</div></div>" +
    docTitle("FICHE VÉHICULE", "Immatriculation " + esc(vehicle.immatriculation) + " • " + esc(vehicle.statut || "Assuré"), "doc__title") +
    secBar("IDENTIFICATION DU VÉHICULE") + infoTable([
      ["Immatriculation", vehicle.immatriculation],
      ["Marque / Modèle", up(vehicle.marque) + " " + vehicle.modele],
      ["Puissance fiscale", vehicle.puissance_fiscale + " CV"],
      ["Carburant", vehicle.carburant],
      ["Date de mise en circulation", dtext(vehicle.date_mise_circulation)],
      ["N° de châssis", vehicle.num_chassis],
      ["Nombre de places", vehicle.nombre_places],
      ["Usage", vehicle.usage],
      ["Valeur à neuf", money(vehicle.valeur_neuf)],
      ["Valeur actuelle", money(vehicle.valeur_actuelle)]
    ]) +
    secBar("SOUSCRIPTEUR") + infoTable([
      ["Assuré", insuredName(owner)],
      ["CIN / Passeport", owner ? owner.cin_passeport : "—"],
      ["Téléphone", owner ? telFr(owner.telephone_mobile) : "—"],
      ["Adresse", owner ? [owner.adresse, owner.code_postal + " " + owner.ville].filter(Boolean).join(" – ") : "—"]
    ]) +
    secBar("CONDUCTEURS HABITUELS") +
    "<table class='doc-grid-table'><thead><tr><th>Conducteur</th><th>Nom</th><th>N° Permis</th><th>Délivré le</th></tr></thead><tbody>" + rows + "</tbody></table>" +
    "<div class='doc-signatures2'><div>Le Client<div class='doc-signatures2__line'>" + esc(insuredName(owner)) + "</div></div>" +
    "<div>Pour Sabil Assurance<div class='doc-signatures2__line'>" + esc(owner ? city(owner.agence) : "Berrechid") + "</div></div></div>" +
    docFoot("Sabil Assurance – Fiche véhicule " + vehicle.immatriculation + " – Projet scolaire Merise");
  paintDoc(html, "doc-fiche");
}

/*===== الاختيار المتعدد والإجراءات الجماعية =====*/
let confirmResolver = null;
let confirmDialog = null;
function confirmAction(options) {
const settings = options || {};
let dialog = document.getElementById("sabil-confirm-dialog");
if (!dialog) {
dialog = document.createElement("dialog");
dialog.id = "sabil-confirm-dialog";
dialog.className = "app-dialog";
dialog.setAttribute("data-size", "sm");
dialog.setAttribute("aria-labelledby", "sabil-confirm-title");
dialog.innerHTML = "<div class='dialog-card'><header class='dialog-header'><div><p class='dialog-kicker'>Confirmation</p><h2 class='dialog-title' id='sabil-confirm-title'>Confirmation</h2></div><button type='button' class='dialog-close' data-confirm-cancel aria-label='Fermer la fenêtre'>" + icon("close") + "</button></header><div class='dialog-body'><p class='text-[13px] leading-6 text-gris' id='sabil-confirm-message'></p></div><footer class='dialog-footer'><button type='button' class='btn-outline' data-confirm-cancel>Annuler</button><button type='button' class='btn-danger' id='sabil-confirm-ok'>Confirmer</button></footer></div>";
document.body.appendChild(dialog);
confirmDialog = dialog;
dialog.querySelectorAll("[data-confirm-cancel]").forEach(function (button) { button.addEventListener("click", function () { settleConfirm(false); }); });
dialog.querySelector("#sabil-confirm-ok").addEventListener("click", function () { settleConfirm(true); });
dialog.addEventListener("cancel", function (event) { event.preventDefault(); settleConfirm(false); });
}
function settleConfirm(value) {
if (!confirmResolver) return;
const resolve = confirmResolver;
confirmResolver = null;
if (confirmDialog && confirmDialog.open) confirmDialog.close();
resolve(value);
}
dialog.querySelector("#sabil-confirm-title").textContent = settings.title || "Confirmation";
dialog.querySelector("#sabil-confirm-message").textContent = settings.message || "Confirmez-vous cette action ?";
const ok = dialog.querySelector("#sabil-confirm-ok");
ok.textContent = settings.confirmLabel || "Confirmer";
ok.className = settings.tone === "danger" ? "btn-danger" : "btn-skew";
if (confirmResolver) settleConfirm(false);
return new Promise(function (resolve) {
confirmResolver = resolve;
if (typeof dialog.showModal === "function") dialog.showModal(); else dialog.setAttribute("open", "");
window.setTimeout(function () { ok.focus(); }, 40);
});
}

function createBulk(options) {
const settings = options || {};
const table = settings.table;
if (!table || !table.tBodies.length) return null;
const tbody = settings.tbody || table.tBodies[0];
const toolbar = settings.toolbar || null;
const singular = settings.singular || "élément";
const plural = settings.labelPlural || (singular + "s");
const selected = new Set();
let allBox = null;
let countNode = null;
let deleteButton = null;

const lockIds = typeof settings.lockIds === "function" ? settings.lockIds : function () { return []; };
function isLocked(id) { return lockIds().indexOf(id) !== -1; }

function ensureHeader() {
const row = table.tHead && table.tHead.rows[0];
if (!row || row.querySelector(".bulk-all")) return;
const cell = document.createElement("th");
cell.scope = "col";
cell.className = "select-col";
cell.innerHTML = "<input type='checkbox' class='bulk-all' aria-label='Sélectionner tous les éléments affichés'>";
row.insertBefore(cell, row.firstChild);
allBox = cell.querySelector(".bulk-all");
allBox.addEventListener("change", function () {
const ids = visibleIds();
if (allBox.checked) ids.forEach(function (id) { if (!isLocked(id)) selected.add(id); }); else selected.clear();
sync();
});
}
if (toolbar) {
toolbar.classList.add("bulk-bar");
toolbar.hidden = true;
toolbar.innerHTML = "<span class='bulk-bar__count'><strong>0</strong> " + esc(singular) + " sélectionné</span><button type='button' class='btn-danger' data-bulk-delete>" + icon("trash", "h-3.5 w-3.5") + "Supprimer la sélection</button><button type='button' class='btn-ghost' data-bulk-clear>Effacer</button>";
countNode = toolbar.querySelector(".bulk-bar__count");
deleteButton = toolbar.querySelector("[data-bulk-delete]");
toolbar.querySelector("[data-bulk-clear]").addEventListener("click", function () { clear(); sync(); });
deleteButton.addEventListener("click", async function () {
const ids = Array.from(selected).filter(function (id) { return !isLocked(id); });
if (!ids.length) return;
try { await settings.onDelete(ids); selected.clear(); sync(); }
catch (error) { toast(error.message || "Suppression impossible.", "error"); }
});
}
ensureHeader();

function visibleIds() {
return Array.from(tbody.querySelectorAll("tr[data-row-id]")).map(function (row) { return row.getAttribute("data-row-id"); });
}
function decorate() {
Array.from(tbody.querySelectorAll("tr[data-row-id]")).forEach(function (row) {
const id = row.getAttribute("data-row-id");
let cell = row.querySelector(".select-col");
if (!cell) {
cell = document.createElement("td");
cell.className = "select-col";
row.insertBefore(cell, row.firstChild);
}
let box = cell.querySelector(".bulk-check");
if (!box) {
box = document.createElement("input");
box.type = "checkbox";
box.className = "bulk-check";
box.setAttribute("aria-label", "Sélectionner " + id);
box.addEventListener("change", function () {
if (box.checked) { if (isLocked(id)) { box.checked = false; toast(settings.lockMessage || "Cet élément ne peut plus être modifié.", "error"); return; } selected.add(id); } else selected.delete(id);
sync();
});
cell.appendChild(box);
}
box.disabled = isLocked(id);
box.checked = selected.has(id);
row.classList.toggle("is-selected", selected.has(id));
});
}
function sync() {
const ids = visibleIds();
Array.from(selected).forEach(function (id) { if (ids.indexOf(id) === -1) selected.delete(id); });
decorate();
if (allBox) {
const selectable = ids.filter(function (id) { return !isLocked(id); });
const selectedCount = selectable.filter(function (id) { return selected.has(id); }).length;
allBox.checked = selectable.length > 0 && selectedCount === selectable.length;
allBox.indeterminate = selectedCount > 0 && selectedCount < selectable.length;
allBox.disabled = !ids.length;
}
if (toolbar) {
toolbar.hidden = selected.size === 0;
const noun = selected.size > 1 ? plural : singular;
const suffix = selected.size > 1 ? "sélectionnés" : "sélectionné";
if (countNode) countNode.innerHTML = "<strong>" + selected.size + "</strong> " + esc(noun) + " " + suffix;
if (deleteButton) deleteButton.disabled = !selected.size;
}
}
function clear() { selected.clear(); }
return { sync: sync, clear: clear, ids: function () { return Array.from(selected); } };
}

const API = {
    esc: esc, icon: icon, brandMark: brandMark, brandLogo: brandLogo,
confirmAction: confirmAction, createBulk: createBulk,
    formatDate: formatDate, formatDateTime: formatDateTime, formatNumber: formatNumber, formatMAD: formatMAD, parseNumber: parseNumber,
    initials: initials, daysLabel: daysLabel, statusTone: statusTone, statusBadge: statusBadge, option: option,
    toast: toast, openDialog: openDialog, closeDialog: closeDialog, bindDialogs: bindDialogs,
    validate: validate, clearValidation: clearValidation, setFieldError: setFieldError, clearFieldError: clearFieldError, formMessage: formMessage, bindForm: bindForm, debounce: debounce,
    amountInWords: amountInWords,
    printFicheClient: printFicheClient, printFicheVehicule: printFicheVehicule,
    printDevis: printDevis, printAttestation: printAttestation, printRecu: printRecu,
 printAccuse: printAccuse, printDeclaration: printDeclaration, printConstat: printConstat
  };
  return API;
})();
