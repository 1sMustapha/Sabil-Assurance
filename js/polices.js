/* إدارة الوثائق: إنشاء من عرض مقبول، التتبع، العرض والطباعة */
document.addEventListener("DOMContentLoaded", function () {
  if (!window.SabilLayout || !SabilLayout.boot("polices")) return;
  const UI = window.SabilUI;
  const Data = window.SabilData;
  const Auth = window.SabilAuth;
  const isClient = Auth.isClient();
  const clientId = Auth.getClientId();
  const form = document.getElementById("policy-form");
  const body = document.getElementById("policies-body");
  const search = document.getElementById("policy-search");
  const statusFilter = document.getElementById("policy-status-filter");
  const count = document.getElementById("policies-count");
  const quoteSelect = document.getElementById("policy-quote");
  const startInput = document.getElementById("policy-start");
  const detailDialog = document.getElementById("policy-detail-dialog");
  const paymentLink = document.getElementById("policy-payment-link");
  let policies = [];
  let availableQuotes = [];
  let detailId = null;
const bulk = isClient ? { sync: function () {} } : UI.createBulk({ table: body.closest("table"), toolbar: document.getElementById("policy-bulk"), singular: "police", labelPlural: "polices", lockIds: function () { return policies.filter(function (policy) { return policy.statut !== "En attente de paiement"; }).map(function (policy) { return policy.id; }); }, lockMessage: "Seule une police en attente de paiement peut être modifiée ou supprimée.", onDelete: deletePolicies });

  function normalize(value) {
    return String(value || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  }
  function localISO(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return year + "-" + month + "-" + day;
  }
  function endDate(start) {
    if (!start) return "";
    const date = new Date(start + "T12:00:00");
    date.setFullYear(date.getFullYear() + 1);
    date.setDate(date.getDate() - 1);
    return localISO(date);
  }
  function actionButton(action, id, label, iconName) {
    return "<button type='button' class='icon-action' data-policy-action='" + action + "' data-id='" + UI.esc(id) + "' aria-label='" + UI.esc(label) + "' title='" + UI.esc(label) + "'>" + UI.icon(iconName) + "</button>";
  }
  function setText(id, value) {
    const node = document.getElementById(id);
    if (node) node.textContent = value;
  }
  function loadPolicies() {
    const all = Data.getPolices();
    if (!isClient) return all;
    return all.filter(function (policy) { return policy.client_id === clientId; });
  }
  function applyClientView() {
    if (!isClient) return;
    document.body.classList.add("client-policy-view");
    document.title = "Mes contrats — Sabil Assurance";
    setText("policies-eyebrow", "Mon espace assurance");
    setText("policies-title", "Mes contrats");
    setText("policies-subtitle", "Consultez vos contrats, vérifiez vos garanties et imprimez votre attestation d'assurance.");
    setText("policies-list-title", "Mes contrats");
    setText("policies-list-sub", "Vos contrats automobiles, leur période de couverture et vos attestations.");
    setText("policy-search-label", "Rechercher un de vos contrats");
    setText("policies-footer-left", "Sabil Assurance · Mes contrats");
    setText("policies-footer-right", "Espace client · 2026");
    const description = document.querySelector('meta[name="description"]');
    if (description) description.setAttribute("content", "Mes contrats d'assurance automobile Sabil Assurance : couverture, garanties et attestations.");
    search.placeholder = "Rechercher un contrat…";
    const createButton = document.getElementById("open-policy-dialog");
    if (createButton) createButton.hidden = true;
    const bulkBox = document.getElementById("policy-bulk");
    if (bulkBox) { bulkBox.hidden = true; bulkBox.innerHTML = ""; }
  }
  function renderClientSummary() {
    const box = document.getElementById("client-contracts-summary");
    if (!box || !isClient) return;
    const today = Data.todayISO();
    const active = policies.filter(function (policy) { return policy.statut === "Active" && policy.date_fin >= today; });
    const pending = policies.filter(function (policy) { return policy.statut === "En attente de paiement"; });
    const next = active.slice().sort(function (a, b) { return String(a.date_fin).localeCompare(String(b.date_fin)); })[0];
    const annual = active.reduce(function (sum, policy) { return sum + (Number(policy.prime_ttc) || 0); }, 0);
    const activeNote = active.length ? (pending.length ? pending.length + " en attente de règlement" : "Couverture en cours") : "Aucun contrat actif";
    box.hidden = false;
    box.innerHTML =
      "<article class='stat-card'><p class='stat-label'>Contrats actifs</p><p class='stat-value'>" + active.length + "</p><p class='stat-note'>" + activeNote + "</p></article>" +
      "<article class='stat-card'><p class='stat-label'>Primes annuelles</p><p class='stat-value text-[24px]'>" + UI.formatMAD(annual) + "</p><p class='stat-note'>Contrats actifs uniquement</p></article>" +
      "<article class='stat-card'><p class='stat-label'>Prochaine échéance</p><p class='stat-value text-[20px]'>" + (next ? UI.formatDate(next.date_fin) : "—") + "</p><p class='stat-note'>" + (next ? next.jours_restants + " jours restants" : "Aucune échéance à venir") + "</p></article>";
  }

  function render() {
    const term = normalize(search.value.trim());
    const status = statusFilter.value;
    const filtered = policies.filter(function (policy) {
      const haystack = normalize([policy.numero_police, policy.client_nom, policy.immatriculation, policy.vehicule_libelle].join(" "));
      return (!term || haystack.indexOf(term) !== -1) && (!status || policy.statut === status);
    });
    count.textContent = policies.length + (isClient ? (policies.length > 1 ? " contrats" : " contrat") : (policies.length > 1 ? " polices" : " police"));
    if (isClient) renderClientSummary();
    if (!filtered.length) {
      const title = policies.length ? "Aucun résultat" : (isClient ? "Aucun contrat pour le moment" : "Aucune police trouvée");
      const text = policies.length ? "Modifiez votre recherche ou le filtre de statut." : (isClient ? "Votre conseiller n'a pas encore rattaché de contrat à votre compte. Contactez l'agence de Berrechid pour toute question." : "Modifiez vos critères ou convertissez un devis accepté en police.");
      body.innerHTML = "<tr><td colspan='9'><div class='empty-state'><span class='empty-state__icon'>" + UI.icon("polices", "h-4 w-4") + "</span><h3>" + UI.esc(title) + "</h3><p>" + UI.esc(text) + "</p></div></td></tr>";
bulk.sync();
      return;
    }
    body.innerHTML = filtered.map(function (policy) {
      const deadline = policy.statut === "En attente de paiement" ? "<span class='block text-[11px] text-ambre'>Après règlement</span>" : policy.statut === "Expirée" ? "<span class='block text-[11px] text-rouge'>Couverture échue</span>" : "<span class='block font-mono text-[11px]'>" + UI.formatDate(policy.date_fin) + "</span><span class='mt-0.5 block font-mono text-[9px] uppercase tracking-[.05em] text-gris'>" + policy.jours_restants + " j restants</span>";
      return "<tr data-row-id='" + UI.esc(policy.id) + "'>" +
        "<td><button type='button' class='cell-strong block whitespace-nowrap text-left hover:underline' data-policy-action='view' data-id='" + UI.esc(policy.id) + "'>" + UI.esc(policy.numero_police) + "</button><span class='mt-0.5 block font-mono text-[10px] text-gris'>" + UI.formatDate(policy.date_emission) + "</span></td>" +
        "<td>" + UI.esc(policy.client_nom) + "</td>" +
        "<td><span class='block max-w-[170px] truncate text-[13px]'>" + UI.esc(policy.vehicule_libelle) + "</span><span class='mt-0.5 block font-mono text-[10px] text-gris'>" + UI.esc(policy.immatriculation) + "</span></td>" +
        "<td><span class='block font-mono text-[10px]'>" + UI.formatDate(policy.date_debut) + "</span><span class='mt-0.5 block font-mono text-[10px] text-gris'>au " + UI.formatDate(policy.date_fin) + "</span></td>" +
        "<td class='cell-mono font-bold text-encre'>" + UI.formatMAD(policy.prime_ttc) + "</td>" +
        "<td>" + deadline + "</td>" +
        "<td>" + UI.statusBadge(policy.statut) + "</td>" +
        "<td><div class='flex justify-end gap-0.5'>" + actionButton("view", policy.id, "Voir la police " + policy.numero_police, "eye") + (!isClient && policy.statut === "En attente de paiement" ? actionButton("edit", policy.id, "Modifier la police " + policy.numero_police, "edit") + actionButton("delete", policy.id, "Supprimer la police " + policy.numero_police, "trash", true) : "") + actionButton("print", policy.id, "Imprimer l'attestation " + policy.numero_police, "printer") + "</div></td>" +
      "</tr>";
    }).join("");
bulk.sync();
  }

  function fillQuotes() {
    availableQuotes = Data.getDevis().filter(function (quote) { return quote.statut === "Accepté" && !quote.police_id; });
    quoteSelect.innerHTML = availableQuotes.length ? "<option value=''>Sélectionner un devis</option>" + availableQuotes.map(function (quote) {
      return UI.option(quote.id, quote.numero_devis + " — " + quote.client_nom + " — " + quote.immatriculation);
    }).join("") : "<option value=''>Aucun devis accepté disponible</option>";
  }

  function showQuoteSummary(id) {
    const quote = availableQuotes.find(function (item) { return item.id === id; });
    const box = document.getElementById("policy-quote-summary");
    if (!quote) {
      box.innerHTML = "<p class='font-mono text-[10px] uppercase tracking-[.1em] text-gris'>Sélectionnez un devis pour afficher son contenu.</p>";
      document.getElementById("policy-agency").value = "";
      document.getElementById("policy-premium").value = "";
      return;
    }
    document.getElementById("policy-agency").value = quote.agence;
    document.getElementById("policy-premium").value = UI.formatMAD(quote.total_ttc);
    box.innerHTML = "<div class='flex flex-wrap items-start justify-between gap-3'><div><p class='text-[14px] font-semibold'>" + UI.esc(quote.client_nom) + "</p><p class='mt-1 font-mono text-[10px] uppercase tracking-[.05em] text-gris'>" + UI.esc(quote.numero_devis) + " · " + UI.esc(quote.immatriculation) + "</p></div>" + UI.statusBadge(quote.statut) + "</div>" + "<div class='mt-3 grid gap-2 sm:grid-cols-3'>" + "<div><p class='font-mono text-[9px] uppercase text-gris'>Véhicule</p><p class='mt-1 text-[12px] font-medium'>" + UI.esc(quote.vehicule_libelle) + "</p></div>" + "<div><p class='font-mono text-[9px] uppercase text-gris'>Garanties</p><p class='mt-1 text-[12px] font-medium'>" + quote.garanties.length + " souscrites</p></div>" + "<div><p class='font-mono text-[9px] uppercase text-gris'>Prime TTC</p><p class='mt-1 text-[12px] font-bold'>" + UI.formatMAD(quote.total_ttc) + "</p></div>" + "</div>";
  }

  function updateEndDate() { document.getElementById("policy-end").value = endDate(startInput.value); }

  function showDetail(id) {
    const policy = policies.find(function (item) { return item.id === id; });
    if (!policy) return;
    detailId = id;
    const guaranteeRows = policy.garanties.map(function (guarantee) {
      return "<tr><td>" + UI.esc(guarantee.libelle) + "</td><td class='cell-mono'>" + UI.esc(guarantee.plafond) + "</td><td class='cell-mono'>" + UI.esc(guarantee.franchise) + "</td><td class='text-right font-mono text-[11px]'>" + UI.formatMAD(guarantee.prime) + "</td></tr>";
    }).join("");
    document.getElementById("policy-detail-title").textContent = policy.numero_police;
    document.getElementById("policy-detail-body").innerHTML =
      "<div class='flex flex-wrap items-start justify-between gap-3 border-b border-bordure pb-4'><div><p class='text-[16px] font-semibold'>" + UI.esc(policy.client_nom) + "</p><p class='mt-1 font-mono text-[10px] uppercase tracking-[.06em] text-gris'>" + UI.esc(policy.immatriculation) + " · " + UI.esc(policy.vehicule_libelle) + "</p></div>" + UI.statusBadge(policy.statut) + "</div>" +
      "<div class='mt-4 grid gap-x-5 gap-y-3 sm:grid-cols-2 lg:grid-cols-3'>" +
      [ ["Début de couverture", UI.formatDate(policy.date_debut)], ["Fin de couverture", UI.formatDate(policy.date_fin)], ["Émise le", UI.formatDate(policy.date_emission)], ["Prime TTC", UI.formatMAD(policy.prime_ttc)], ["Mode de règlement", policy.mode_reglement], ["Agence", policy.agence], ["Signataire", policy.signataire], ["Usage", policy.usage], ["Devis d'origine", policy.devis ? policy.devis.numero_devis : "—"] ].map(function (pair) {
        return "<div><p class='font-mono text-[9px] uppercase tracking-[.09em] text-gris'>" + UI.esc(pair[0]) + "</p><p class='mt-1 text-[13px] font-medium'>" + UI.esc(pair[1]) + "</p></div>";
      }).join("") + "</div>" +
      "<div class='mt-5 border-t border-bordure pt-4'><p class='mb-2 font-mono text-[10px] uppercase tracking-[.1em] text-gris'>Garanties du contrat</p><div class='table-shell'><table class='data-table' style='min-width:540px'><thead><tr><th scope='col'>Garantie</th><th scope='col'>Plafond</th><th scope='col'>Franchise</th><th scope='col' class='text-right'>Prime</th></tr></thead><tbody>" + guaranteeRows + "</tbody></table></div></div>" +
      "<div class='ml-auto mt-4 max-w-[280px] rounded-lg border border-bordure bg-surface-2 p-4'><div class='flex items-center justify-between gap-3'><span class='font-mono text-[10px] uppercase tracking-[.09em] text-gris'>Prime TTC</span><strong class='text-[20px] font-normal tracking-[-.03em]'>" + UI.formatMAD(policy.prime_ttc) + "</strong></div><p class='mt-2 text-[11px] leading-4 text-gris'>Couverture de 12 mois. Toute modification fera l'objet d'un avenant.</p></div>" +
      (policy.statut === "En attente de paiement" ? "<p class='mt-4 text-[11px] leading-5 text-ambre'>" + (isClient ? "Votre contrat sera actif dès réception du règlement de " + UI.formatMAD(policy.prime_ttc) + ". Contactez l'agence de Berrechid pour connaître les modalités de paiement." : "Cette police sera active dès l'enregistrement du paiement de " + UI.formatMAD(policy.prime_ttc) + ".") + "</p>" : "") +
      (policy.statut === "Expirée" ? "<p class='mt-4 text-[11px] leading-5 text-rouge'>" + (isClient ? "La période de couverture est terminée. Contactez votre conseiller pour étudier le renouvellement de votre contrat." : "La période de couverture est terminée. Établissez un nouveau devis pour renouveler le contrat.") + "</p>" : "");
    paymentLink.hidden = isClient || policy.statut !== "En attente de paiement";
document.getElementById("edit-policy-detail").hidden = isClient || policy.statut !== "En attente de paiement";
    paymentLink.href = "paiements.html?action=nouveau&police=" + encodeURIComponent(policy.id);
    UI.openDialog(detailDialog);
  }

  function openNewPolicy() {
    if (isClient) return;
    form.reset();
    UI.clearValidation(form);
document.getElementById("policy-id").value = "";
document.getElementById("policy-dialog-kicker").textContent = "Émission du contrat";
document.getElementById("policy-dialog-title").textContent = "Créer une police";
form.querySelector("button[type='submit'] .btn-skew__label").textContent = "Émettre la police";
quoteSelect.disabled = false;
    fillQuotes();
    startInput.value = Data.todayISO();
    startInput.max = Data.todayISO();
    updateEndDate();
    showQuoteSummary("");
    UI.openDialog("policy-dialog");
  }

  function openEditPolicy(id) {
if (isClient) return;
const policy = policies.find(function (item) { return item.id === id; });
if (!policy) return;
if (policy.statut !== "En attente de paiement") { UI.toast("Seule une police en attente de paiement peut être modifiée.", "error"); return; }
form.reset();
UI.clearValidation(form);
document.getElementById("policy-id").value = policy.id;
document.getElementById("policy-dialog-kicker").textContent = "Modification du contrat";
document.getElementById("policy-dialog-title").textContent = "Modifier la police " + policy.numero_police;
form.querySelector("button[type='submit'] .btn-skew__label").textContent = "Enregistrer les modifications";
fillQuotes();
quoteSelect.innerHTML = "<option value='" + UI.esc(policy.devis_id) + "'>" + UI.esc(policy.devis ? policy.devis.numero_devis : policy.devis_id) + "</option>";
quoteSelect.disabled = true;
startInput.value = policy.date_debut;
startInput.max = Data.todayISO();
updateEndDate();
document.getElementById("policy-agency").value = policy.agence;
document.getElementById("policy-premium").value = UI.formatMAD(policy.prime_ttc);
document.getElementById("policy-mode").value = policy.mode_reglement;
document.getElementById("policy-signatory").value = policy.signataire;
document.getElementById("policy-quote-summary").innerHTML = "<div class='flex flex-wrap items-start justify-between gap-3'><div><p class='text-[14px] font-semibold'>" + UI.esc(policy.client_nom) + "</p><p class='mt-1 font-mono text-[10px] uppercase tracking-[.05em] text-gris'>" + UI.esc(policy.numero_police) + " · " + UI.esc(policy.immatriculation) + "</p></div>" + UI.statusBadge(policy.statut) + "</div>" + "<div class='mt-3 grid gap-2 sm:grid-cols-3'><div><p class='font-mono text-[9px] uppercase text-gris'>Véhicule</p><p class='mt-1 text-[12px] font-medium'>" + UI.esc(policy.vehicule_libelle) + "</p></div><div><p class='font-mono text-[9px] uppercase text-gris'>Prime TTC</p><p class='mt-1 text-[12px] font-bold'>" + UI.formatMAD(policy.prime_ttc) + "</p></div><div><p class='font-mono text-[9px] uppercase text-gris'>Échéance</p><p class='mt-1 text-[12px] font-medium'>" + UI.formatDate(policy.date_fin) + "</p></div></div>";
UI.openDialog("policy-dialog");
}

async function deletePolicies(ids) {
if (isClient || !ids.length) return;
const labels = ids.map(function (id) {
const policy = policies.find(function (item) { return item.id === id; });
return policy ? policy.numero_police : id;
});
const ok = await UI.confirmAction({ title: "Supprimer une police", message: "Supprimer " + labels.join(", ") + " ? Cette action est réservée aux polices en attente de paiement.", confirmLabel: "Supprimer", tone: "danger" });
if (!ok) return;
let done = 0;
let error = null;
ids.forEach(function (id) { try { Data.deletePolice(id); done++; } catch (err) { error = err; } });
policies = loadPolicies();
render();
if (error) UI.toast(error.message || "Suppression impossible.", "error");
if (done) UI.toast(done + (done > 1 ? " polices supprimées." : " police supprimée."), "success");
}

UI.bindDialogs();
  UI.bindForm(form);
  applyClientView();
  policies = loadPolicies();
  render();

  document.getElementById("open-policy-dialog").addEventListener("click", openNewPolicy);
  search.addEventListener("input", UI.debounce(render, 160));
  statusFilter.addEventListener("change", render);
  quoteSelect.addEventListener("change", function () { showQuoteSummary(quoteSelect.value); });
  startInput.addEventListener("change", updateEndDate);

  body.addEventListener("click", function (event) {
    const button = event.target.closest("[data-policy-action]");
    if (!button) return;
    const id = button.getAttribute("data-id");
    if (button.getAttribute("data-policy-action") === "view") showDetail(id);
if (button.getAttribute("data-policy-action") === "edit") openEditPolicy(id);
if (button.getAttribute("data-policy-action") === "delete") deletePolicies([id]);
    if (button.getAttribute("data-policy-action") === "print") {
      const policy = policies.find(function (item) { return item.id === id; });
      if (policy) UI.printAttestation(policy);
    }
  });

  document.getElementById("print-policy").addEventListener("click", function () {
    const policy = policies.find(function (item) { return item.id === detailId; });
    if (policy) UI.printAttestation(policy);
  });

  document.getElementById("edit-policy-detail").addEventListener("click", function () {
UI.closeDialog(detailDialog);
openEditPolicy(detailId);
});

form.addEventListener("submit", function (event) {
    event.preventDefault();
    if (isClient) return;
    if (!UI.validate(form)) return;
    if (!quoteSelect.value) { UI.setFieldError(quoteSelect, "Veuillez sélectionner un devis accepté."); quoteSelect.focus(); return; }
    try {
const editingId = document.getElementById("policy-id").value;
const changes = {
date_debut: startInput.value,
mode_reglement: document.getElementById("policy-mode").value,
signataire: document.getElementById("policy-signatory").value
};
const policy = editingId ? Data.updatePolice(editingId, changes) : Data.creerPoliceDepuisDevis(quoteSelect.value, changes);
UI.closeDialog("policy-dialog");
quoteSelect.disabled = false;
policies = loadPolicies();
if (!editingId) { search.value = ""; statusFilter.value = ""; }
render();
UI.toast(editingId ? "La police " + policy.numero_police + " a été mise à jour." : "La police " + policy.numero_police + " est créée en attente de paiement. Enregistrez le règlement de " + UI.formatMAD(policy.prime_ttc) + ".", "success");
    } catch (error) {
      UI.formMessage(form, error.message || "Impossible de créer cette police.");
    }
  });

  const params = new URLSearchParams(window.location.search);
  if (!isClient && params.get("action") === "nouveau") {
    window.setTimeout(function () {
      openNewPolicy();
      const requested = params.get("devis");
      if (requested && availableQuotes.some(function (quote) { return quote.id === requested; })) {
        quoteSelect.value = requested;
        showQuoteSummary(requested);
      }
    }, 180);
  }
});
