/* إدارة الملفات: التصريح، الوثائق، تتبع المراحل والطباعة */
document.addEventListener("DOMContentLoaded", function () {
  if (!window.SabilLayout || !SabilLayout.boot("sinistres")) return;
  const UI = window.SabilUI;
  const Data = window.SabilData;
  const Auth = window.SabilAuth;
  const user = Auth.getUser();
  const isClient = Auth.isClient();
  const clientId = Auth.getClientId();
  const form = document.getElementById("claim-form");
  const body = document.getElementById("claims-body");
  const search = document.getElementById("claim-search");
  const stageFilter = document.getElementById("claim-stage-filter");
  const count = document.getElementById("claims-count");
  const policySelect = document.getElementById("claim-policy");
  const dateInput = document.getElementById("claim-date");
  const fileInput = document.getElementById("claim-files");
  const fileList = document.getElementById("claim-files-list");
  const detailDialog = document.getElementById("claim-detail-dialog");
  let claims = [];
  let activePolicies = [];
  let detailId = null;
const bulk = isClient ? { sync: function () {} } : UI.createBulk({ table: body.closest("table"), toolbar: document.getElementById("claim-bulk"), singular: "sinistre", labelPlural: "sinistres", lockIds: function () { return claims.filter(function (claim) { return claim.etape === "Clôturé"; }).map(function (claim) { return claim.id; }); }, lockMessage: "Un sinistre clôturé est archivé et ne peut plus être supprimé.", onDelete: deleteClaims });

  function normalize(value) {
    return String(value || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  }
  function actionButton(action, id, label, iconName) {
    return "<button type='button' class='icon-action' data-claim-action='" + action + "' data-id='" + UI.esc(id) + "' aria-label='" + UI.esc(label) + "' title='" + UI.esc(label) + "'>" + UI.icon(iconName) + "</button>";
  }
  function scopeClaims() {
    const all = Data.getSinistres();
    return isClient ? all.filter(function (claim) { return claim.client_id === clientId; }) : all;
  }
  function setText(id, value) {
    const node = document.getElementById(id);
    if (node) node.textContent = value;
  }
  function applyClientView() {
    if (!isClient) return;
    document.body.classList.add("client-claim-view");
    document.title = "Mes sinistres — Sabil Assurance";
    setText("claims-eyebrow", "Mon espace assurance");
    setText("claims-title", "Mes sinistres");
    setText("claims-subtitle", "Déclarez un accident et suivez l'avancement de votre dossier, de la réception à la clôture.");
    setText("claims-list-title", "Mes déclarations");
    setText("claims-list-sub", "Retrouvez ici uniquement les sinistres rattachés à vos contrats.");
    setText("claims-footer-left", "Sabil Assurance · Mes sinistres");
    setText("claims-footer-right", "Espace client · 2026");
    const description = document.querySelector('meta[name="description"]');
    if (description) description.setAttribute("content", "Mes sinistres automobiles Sabil Assurance : déclaration, suivi des étapes et accusé de réception.");
    search.placeholder = "Rechercher un sinistre, un lieu…";
    const bulkBox = document.getElementById("claim-bulk");
    if (bulkBox) { bulkBox.hidden = true; bulkBox.innerHTML = ""; }
  }

  function render() {
    const term = normalize(search.value.trim());
    const stage = stageFilter.value;
    const filtered = claims.filter(function (claim) {
      const haystack = normalize([claim.numero_sinistre, claim.client_nom, claim.immatriculation, claim.numero_police, claim.nature, claim.lieu].join(" "));
      return (!term || haystack.indexOf(term) !== -1) && (!stage || claim.etape === stage);
    });
    count.textContent = claims.length + (claims.length > 1 ? (isClient ? " dossiers" : " sinistres") : (isClient ? " dossier" : " sinistre"));
    if (!filtered.length) {
      const title = claims.length ? "Aucun résultat" : (isClient ? "Aucun sinistre déclaré" : "Aucun sinistre trouvé");
      const text = claims.length ? "Modifiez votre recherche ou le filtre d'étape." : (isClient ? "Vous n'avez encore déclaré aucun sinistre. Utilisez le bouton « Déclarer un sinistre » pour commencer." : "Modifiez vos critères ou déclarez un nouvel accident.");
      body.innerHTML = "<tr><td colspan='10'><div class='empty-state'><span class='empty-state__icon'>" + UI.icon("sinistres", "h-4 w-4") + "</span><h3>" + UI.esc(title) + "</h3><p>" + UI.esc(text) + "</p></div></td></tr>";
bulk.sync();
      return;
    }
    body.innerHTML = filtered.map(function (claim) {
      return "<tr data-row-id='" + UI.esc(claim.id) + "'>" +
        "<td><button type='button' class='cell-strong block whitespace-nowrap text-left hover:underline' data-claim-action='view' data-id='" + UI.esc(claim.id) + "'>" + UI.esc(claim.numero_sinistre) + "</button><span class='mt-0.5 block font-mono text-[10px] text-gris'>" + UI.esc(claim.gestionnaire) + "</span></td>" +
        "<td class='whitespace-nowrap'>" + UI.esc(claim.client_nom) + "</td>" +
        "<td><span class='block font-mono text-[10px]'>" + UI.esc(claim.numero_police) + "</span><span class='mt-0.5 block text-[11px] text-gris'>" + UI.esc(claim.immatriculation) + "</span></td>" +
        "<td class='cell-mono'>" + UI.formatDate(claim.date_declaration) + "</td>" +
        "<td><span class='block font-mono text-[10px]'>" + UI.formatDate(claim.date_sinistre) + "</span><span class='mt-0.5 block font-mono text-[10px] text-gris'>" + UI.esc(claim.heure_sinistre) + "</span></td>" +
        "<td><span class='block max-w-[150px] truncate text-[12px]'>" + UI.esc(claim.nature) + "</span></td>" +
        "<td>" + UI.statusBadge(claim.etape) + "</td>" +
        "<td>" + UI.statusBadge(claim.statut) + "</td>" +
        "<td><div class='flex justify-end gap-0.5'>" + actionButton("view", claim.id, "Voir le sinistre " + claim.numero_sinistre, "eye") + (!isClient && claim.etape !== "Clôturé" ? actionButton("delete", claim.id, "Supprimer le sinistre " + claim.numero_sinistre, "trash", true) : "") + actionButton("print", claim.id, "Imprimer l'accusé " + claim.numero_sinistre, "printer") + "</div></td>" +
      "</tr>";
    }).join("");
bulk.sync();
  }

  function tracker(claim) {
    const steps = claim.etapes || ["Réception", "Pièces vérifiées", "Expertise", "Clôturé"];
    return "<ol class='grid gap-2 sm:grid-cols-2 lg:grid-cols-4' aria-label='Étapes de traitement du sinistre'>" + steps.map(function (step, index) {
      const current = index === claim.etape_index;
      const done = index < claim.etape_index;
      const entry = (claim.suivi || []).find(function (item) { return item.etape === step; });
      const tone = current ? "border-corail bg-cartecorail" : done ? "border-vert bg-vertfond" : "border-bordure bg-white";
      const dot = current ? "bg-corail text-white" : done ? "bg-vert text-white" : "bg-creme text-gris border border-bordure";
      const state = current ? "En cours" : done ? "Terminé" : "À venir";
      return "<li class='rounded-lg border p-3 " + tone + "'" + (current ? " aria-current='step'" : "") + "><div class='flex items-center gap-2'><span class='inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-semibold " + dot + "'>" + (done ? UI.icon("check", "h-3 w-3") : index + 1) + "</span><span class='font-mono text-[9px] uppercase tracking-[.05em] text-gris'>" + UI.esc(state) + "</span></div><p class='mt-2 text-[12px] font-semibold leading-4'>" + UI.esc(step) + "</p><p class='mt-1 font-mono text-[9px] text-gris'>" + (entry ? UI.formatDate(entry.date) : "—") + "</p></li>";
    }).join("") + "</ol>";
  }

  function fillPolicies() {
    const all = Data.getPolices();
    activePolicies = all.filter(function (policy) {
      if (policy.statut !== "Active" || policy.date_fin < Data.todayISO()) return false;
      return !isClient || policy.client_id === clientId;
    });
    policySelect.innerHTML = activePolicies.length ? "<option value=''>Sélectionner une police active</option>" + activePolicies.map(function (policy) {
      return UI.option(policy.id, policy.numero_police + " — " + policy.immatriculation + " — " + policy.client_nom);
    }).join("") : "<option value=''>Aucune police active disponible</option>";
  }

  function showPolicySummary(id) {
    const policy = activePolicies.find(function (item) { return item.id === id; });
    const box = document.getElementById("claim-policy-summary");
    if (!policy) {
      box.innerHTML = "<p class='font-mono text-[10px] uppercase tracking-[.1em] text-gris'>Sélectionnez une police pour vérifier le véhicule couvert.</p>";
      dateInput.removeAttribute("min");
      dateInput.max = Data.todayISO();
      return;
    }
    const client = policy.client || {};
    dateInput.min = policy.date_debut;
    dateInput.max = policy.date_fin < Data.todayISO() ? policy.date_fin : Data.todayISO();
    if (isClient) {
      if (!document.getElementById("claim-driver").value) document.getElementById("claim-driver").value = policy.client_nom;
      if (!document.getElementById("claim-driver-phone").value) document.getElementById("claim-driver-phone").value = client.telephone_mobile || "";
    }
    box.innerHTML = "<div class='flex flex-wrap items-start justify-between gap-3'><div><p class='text-[14px] font-semibold'>" + UI.esc(policy.client_nom) + "</p><p class='mt-1 font-mono text-[10px] uppercase tracking-[.05em] text-gris'>" + UI.esc(policy.numero_police) + " · " + UI.esc(policy.immatriculation) + "</p></div>" + UI.statusBadge(policy.statut) + "</div>" + "<div class='mt-3 grid gap-2 sm:grid-cols-3'><div><p class='font-mono text-[9px] uppercase text-gris'>Véhicule</p><p class='mt-1 text-[12px] font-medium'>" + UI.esc(policy.vehicule_libelle) + "</p></div><div><p class='font-mono text-[9px] uppercase text-gris'>Couverture</p><p class='mt-1 text-[11px] font-medium'>" + UI.formatDate(policy.date_debut) + " au " + UI.formatDate(policy.date_fin) + "</p></div><div><p class='font-mono text-[9px] uppercase text-gris'>Agence</p><p class='mt-1 text-[12px] font-medium'>" + UI.esc(policy.agence) + "</p></div></div>";
  }

  function showDetail(id) {
    const claim = claims.find(function (item) { return item.id === id; });
    if (!claim) return;
    detailId = id;
    let html = "<div class='flex flex-wrap items-start justify-between gap-3 border-b border-bordure pb-4'><div><p class='text-[16px] font-semibold'>" + UI.esc(claim.client_nom) + "</p><p class='mt-1 font-mono text-[10px] uppercase tracking-[.06em] text-gris'>" + UI.esc(claim.numero_police) + " · " + UI.esc(claim.immatriculation) + " · " + UI.esc(claim.vehicule_libelle) + "</p></div><div class='flex flex-wrap gap-1.5'>" + UI.statusBadge(claim.etape) + UI.statusBadge(claim.statut) + "</div></div>";
    html += "<div class='mt-4 grid gap-x-5 gap-y-3 sm:grid-cols-2 lg:grid-cols-3'>";
    [ ["N° de sinistre", claim.numero_sinistre], ["Déclaré le", UI.formatDate(claim.date_declaration)], ["Date du sinistre", UI.formatDate(claim.date_sinistre) + " à " + claim.heure_sinistre], ["Nature", claim.nature], ["Lieu", claim.lieu], ["Points de choc", claim.points_de_choc], ["Conducteur", claim.conducteur_nom], ["Permis", claim.conducteur_permis], ["Téléphone", claim.conducteur_telephone], ["Gestionnaire", claim.gestionnaire + " · " + claim.gestionnaire_telephone], ["Prochaine étape", claim.prochaine_etape || "—"], ["Date prévue", claim.date_prochaine_etape ? UI.formatDate(claim.date_prochaine_etape) : "—"] ].forEach(function (pair) {
      html += "<div><p class='font-mono text-[9px] uppercase tracking-[.09em] text-gris'>" + UI.esc(pair[0]) + "</p><p class='mt-1 break-words text-[13px] font-medium leading-5'>" + UI.esc(pair[1]) + "</p></div>";
    });
    html += "</div><div class='mt-5 border-t border-bordure pt-4'><p class='font-mono text-[10px] uppercase tracking-[.1em] text-gris'>Description des faits</p><p class='mt-2 text-[12px] leading-6 text-encre'>" + UI.esc(claim.description) + "</p></div>";
    html += "<div class='mt-4 grid gap-2 rounded-lg border border-bordure bg-surface-2 p-3 sm:grid-cols-3 lg:grid-cols-6'>";
    [ ["Véhicule roulant", claim.vehicule_roulant], ["Blessés", claim.blesses], ["Ivresse", claim.ivresse], ["Constat joint", claim.constat_amiable_joint], ["PV de police", claim.pv_police], ["Remorquage", claim.assistance_remorquage] ].forEach(function (pair) {
      html += "<div><p class='font-mono text-[8px] uppercase tracking-[.06em] text-gris'>" + UI.esc(pair[0]) + "</p><p class='mt-1 text-[11px] font-semibold'>" + UI.esc(pair[1]) + "</p></div>";
    });
    html += "</div>";
    html += "<div class='mt-5 border-t border-bordure pt-4'><div class='mb-2 flex items-center justify-between gap-3'><p class='font-mono text-[10px] uppercase tracking-[.1em] text-gris'>Suivi du dossier</p><span class='font-mono text-[10px] text-gris'>" + (claim.suivi || []).length + ((claim.suivi || []).length > 1 ? " étapes" : " étape") + "</span></div>" + tracker(claim) + "</div>";
    const suivi = claim.suivi || [];
    const notesSuivi = suivi.filter(function (step) { return step.note; });
    if (notesSuivi.length) {
      html += "<div class='mt-3 grid gap-1.5'>" + notesSuivi.map(function (step) {
        return "<div class='flex flex-col gap-0.5 rounded-md border border-bordure bg-surface-2 px-3 py-2 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4'><div class='flex flex-wrap items-baseline gap-2'><span class='font-mono text-[9px] uppercase tracking-[.05em] text-gris'>" + UI.formatDate(step.date) + "</span><span class='text-[11px] font-semibold'>" + UI.esc(step.etape) + "</span></div><p class='text-[11px] leading-5 text-gris sm:text-right'>" + UI.esc(step.note) + "</p></div>";
      }).join("") + "</div>";
    }
    const constat = claim.constat || {};
    if (constat.tiers_nom) {
      html += "<div class='mt-5 border-t border-bordure pt-4'><p class='mb-2 font-mono text-[10px] uppercase tracking-[.1em] text-gris'>Constat amiable simplifié</p><div class='rounded-lg border border-bordure p-3'><div class='grid gap-x-4 gap-y-2 sm:grid-cols-2 lg:grid-cols-3'>";
      [ ["Tiers", constat.tiers_nom], ["CIN", constat.tiers_cin || "—"], ["Téléphone", constat.tiers_phone || "—"], ["Adresse", constat.tiers_adresse || "—"], ["Véhicule du tiers", constat.tiers_vehicule || "—"], ["Immatriculation", constat.tiers_immatriculation || "—"], ["Compagnie", constat.tiers_compagnie || "—"], ["Police du tiers", constat.tiers_police || "—"], ["Conducteur du tiers", constat.tiers_conducteur || "—"], ["Point de choc", constat.tiers_point_choc || "—"], ["Circonstances", constat.circonstances || "—"], ["Croquis", constat.croquis || "—"] ].forEach(function (pair) {
        html += "<div><p class='font-mono text-[8px] uppercase tracking-[.06em] text-gris'>" + UI.esc(pair[0]) + "</p><p class='mt-0.5 text-[11px] leading-5'>" + UI.esc(pair[1]) + "</p></div>";
      });
      html += "</div><div class='mt-3 flex flex-wrap gap-4 border-t border-bordure pt-2 font-mono text-[9px] uppercase tracking-[.05em] text-gris'><span>Assuré : " + UI.esc(constat.signature_assure || "—") + "</span><span>Tiers : " + UI.esc(constat.signature_tiers || "—") + "</span></div></div></div>";
    }
    const pieces = claim.pieces_jointes || [];
    html += "<div class='mt-5 border-t border-bordure pt-4'><div class='mb-2 flex items-center justify-between gap-3'><p class='font-mono text-[10px] uppercase tracking-[.1em] text-gris'>Pièces jointes</p><span class='font-mono text-[10px] text-gris'>" + pieces.length + "</span></div>";
    html += pieces.length ? "<ul class='flex flex-wrap gap-1.5'>" + pieces.map(function (piece) { return "<li class='inline-flex items-center gap-1.5 rounded-full border border-bordure bg-surface-2 px-2.5 py-1 text-[11px] text-gris'>" + UI.icon("file", "h-3 w-3") + UI.esc(piece) + "</li>"; }).join("") + "</ul>" : "<p class='text-[11px] text-gris'>Aucune pièce jointe enregistrée pour ce dossier.</p>";
    html += "</div>";
    if (!isClient && claim.etape !== "Clôturé") {
      const nextStages = (claim.etapes || []).filter(function (step) { return step !== claim.etape; });
      html += "<div class='mt-5 rounded-lg border border-bordure bg-surface-2 p-4'><p class='font-mono text-[10px] uppercase tracking-[.1em] text-gris'>Mise à jour du traitement</p><div class='mt-3 grid gap-3 sm:grid-cols-2'><div class='field'><label class='field-label' for='claim-new-stage'>Nouvelle étape</label><select class='form-control' id='claim-new-stage'>" + nextStages.map(function (step) { return UI.option(step, step); }).join("") + "</select></div><div class='field'><label class='field-label' for='claim-stage-note'>Note de suivi</label><input class='form-control' id='claim-stage-note' type='text' placeholder='Précision facultative'></div></div><button type='button' class='btn-outline mt-3' id='update-claim-stage'>" + UI.icon("check", "h-3.5 w-3.5") + "Mettre à jour l'étape</button></div>";
    }
    document.getElementById("claim-detail-title").textContent = claim.numero_sinistre;
    document.getElementById("claim-detail-body").innerHTML = html;
    const updateButton = document.getElementById("update-claim-stage");
    if (updateButton) {
      updateButton.addEventListener("click", function () {
        const stage = document.getElementById("claim-new-stage").value;
        const note = document.getElementById("claim-stage-note").value.trim();
        try {
          Data.updateSinistreEtape(claim.id, stage, note);
          claims = scopeClaims();
          render();
          showDetail(claim.id);
          UI.toast("Le dossier " + claim.numero_sinistre + " a été mis à jour : " + stage + ".", "success");
        } catch (error) {
          UI.toast(error.message || "Impossible de mettre à jour ce dossier.", "error");
        }
      });
    }
    UI.openDialog(detailDialog);
  }

  function renderFiles() {
    const files = Array.from(fileInput.files || []);
    fileList.innerHTML = files.map(function (file) { return "<li class='inline-flex items-center gap-1.5'>" + UI.icon("file", "h-3 w-3") + UI.esc(file.name) + "</li>"; }).join("");
  }

  function collectConstat() {
    const map = {
      tiers_nom: "claim-tiers-nom", tiers_cin: "claim-tiers-cin", tiers_phone: "claim-tiers-phone", tiers_adresse: "claim-tiers-address",
      tiers_vehicule: "claim-tiers-vehicle", tiers_immatriculation: "claim-tiers-plate", tiers_police: "claim-tiers-policy", tiers_compagnie: "claim-tiers-insurance",
      tiers_conducteur: "claim-tiers-driver", tiers_permis: "claim-tiers-permit", tiers_point_choc: "claim-tiers-impact", circonstances: "claim-circumstances",
      croquis: "claim-sketch", signature_assure: "claim-sign-insured", signature_tiers: "claim-sign-third"
    };
    const constat = {};
    Object.keys(map).forEach(function (key) {
      const field = document.getElementById(map[key]);
      if (field) {
        field.removeAttribute("aria-invalid");
        const wrap = field.closest(".field");
        if (wrap) { const error = wrap.querySelector(".field-error"); if (error) { error.textContent = ""; error.classList.remove("is-visible"); } }
        constat[key] = field.value.trim();
      }
    });
    const hasData = Object.keys(constat).some(function (key) { return constat[key]; });
    if (!hasData) return {};
    const required = [ ["claim-tiers-nom", "Veuillez renseigner le nom du tiers."], ["claim-tiers-vehicle", "Veuillez renseigner le véhicule du tiers."], ["claim-tiers-plate", "Veuillez renseigner l'immatriculation du tiers."] ];
    let valid = true;
    required.forEach(function (item) {
      const field = document.getElementById(item[0]);
      if (field && !field.value.trim()) { UI.setFieldError(field, item[1]); valid = false; }
    });
    return valid ? constat : null;
  }

  function openNewClaim() {
    fillPolicies();
    if (!activePolicies.length) {
      UI.toast("Aucune police active disponible. Un sinistre doit être rattaché à une police en cours de validité.", "info");
      return;
    }
    form.reset();
    UI.clearValidation(form);
    fillPolicies();
    dateInput.value = Data.todayISO();
    dateInput.max = Data.todayISO();
    dateInput.removeAttribute("min");
    fileList.innerHTML = "";
    showPolicySummary("");
    UI.openDialog("claim-dialog");
  }

  async function deleteClaims(ids) {
if (isClient || !ids.length) return;
const labels = ids.map(function (id) {
const claim = claims.find(function (item) { return item.id === id; });
return claim ? claim.numero_sinistre : id;
});
const ok = await UI.confirmAction({ title: "Supprimer un sinistre", message: "Supprimer " + labels.join(", ") + " ? Le dossier et son historique de suivi seront définitivement effacés.", confirmLabel: "Supprimer", tone: "danger" });
if (!ok) return;
let done = 0;
let error = null;
ids.forEach(function (id) { try { Data.deleteSinistre(id); done++; } catch (err) { error = err; } });
claims = scopeClaims();
render();
if (error) UI.toast(error.message || "Suppression impossible.", "error");
if (done) UI.toast(done + (done > 1 ? " sinistres supprimés." : " sinistre supprimé."), "success");
}

UI.bindDialogs();
  UI.bindForm(form);
  applyClientView();
  claims = scopeClaims();
  render();

  document.getElementById("open-claim-dialog").addEventListener("click", openNewClaim);
  search.addEventListener("input", UI.debounce(render, 160));
  stageFilter.addEventListener("change", render);
  fileInput.addEventListener("change", renderFiles);
  policySelect.addEventListener("change", function () { showPolicySummary(policySelect.value); });

  body.addEventListener("click", function (event) {
    const button = event.target.closest("[data-claim-action]");
    if (!button) return;
    const id = button.getAttribute("data-id");
    if (button.getAttribute("data-claim-action") === "view") showDetail(id);
if (button.getAttribute("data-claim-action") === "delete") deleteClaims([id]);
    if (button.getAttribute("data-claim-action") === "print" || button.getAttribute("data-claim-action") === "print-declaration" || button.getAttribute("data-claim-action") === "print-constat") {
      const claim = claims.find(function (item) { return item.id === id; });
      if (!claim) return;
      const action = button.getAttribute("data-claim-action");
      if (action === "print-declaration") UI.printDeclaration(claim);
      else if (action === "print-constat") UI.printConstat(claim);
      else UI.printAccuse(claim);
    }
  });

function detailClaim() { return claims.find(function (item) { return item.id === detailId; }); }
document.getElementById("print-claim").addEventListener("click", function () { const claim = detailClaim(); if (claim) UI.printAccuse(claim); });
document.getElementById("print-claim-declaration").addEventListener("click", function () { const claim = detailClaim(); if (claim) UI.printDeclaration(claim); });
document.getElementById("print-claim-constat").addEventListener("click", function () { const claim = detailClaim(); if (claim) UI.printConstat(claim); });

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    if (!UI.validate(form)) return;
    if (!policySelect.value) { UI.setFieldError(policySelect, "Veuillez sélectionner une police active."); policySelect.focus(); return; }
    const policy = activePolicies.find(function (item) { return item.id === policySelect.value; });
    if (!policy) { UI.setFieldError(policySelect, "Cette police n'est plus disponible."); return; }
    if (dateInput.value > Data.todayISO()) { UI.setFieldError(dateInput, "La date du sinistre ne peut pas être future."); dateInput.focus(); return; }
    if (dateInput.value < policy.date_debut || dateInput.value > policy.date_fin) {
      UI.setFieldError(dateInput, "La date doit être comprise entre le " + UI.formatDate(policy.date_debut) + " et le " + UI.formatDate(policy.date_fin) + ".");
      dateInput.focus();
      return;
    }
    const constat = collectConstat();
    if (constat === null) { UI.formMessage(form, "Veuillez compléter les informations obligatoires du constat amiable."); return; }
    const payload = {};
    new FormData(form).forEach(function (value, key) { if (typeof value === "string") payload[key] = value.trim(); });
    payload.police_id = policy.id;
    payload.engagement = document.getElementById("claim-engagement").checked;
    payload.constat = constat;
    payload.pieces_jointes = Array.from(fileInput.files || []).map(function (file) { return file.name; });
    try {
      const claim = Data.saveSinistre(payload);
      UI.closeDialog("claim-dialog");
      claims = scopeClaims();
      search.value = "";
      stageFilter.value = "";
      render();
      showDetail(claim.id);
      UI.toast("Le sinistre " + claim.numero_sinistre + " a été enregistré. L'accusé de réception est prêt à être imprimé.", "success");
    } catch (error) {
      UI.formMessage(form, error.message || "Impossible d'enregistrer cette déclaration.");
    }
  });

  const params = new URLSearchParams(window.location.search);
  if (params.get("action") === "nouveau") window.setTimeout(openNewClaim, 180);
  if (window.location.hash === "#declarer") window.setTimeout(openNewClaim, 180);
});
