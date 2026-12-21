/* إدارة الأداءات: التسجيل، تنشيط الوثيقة، العرض والطباعة */
document.addEventListener("DOMContentLoaded", function () {
  if (!window.SabilLayout || !SabilLayout.boot("paiements")) return;
  const UI = window.SabilUI;
  const Data = window.SabilData;
  const user = window.SabilAuth.getUser();
  const form = document.getElementById("payment-form");
  const body = document.getElementById("payments-body");
  const search = document.getElementById("payment-search");
  const modeFilter = document.getElementById("payment-mode-filter");
  const count = document.getElementById("payments-count");
  const policySelect = document.getElementById("payment-policy");
  const amountInput = document.getElementById("payment-amount");
  const dateInput = document.getElementById("payment-date");
  const modeInput = document.getElementById("payment-mode");
  const referenceInput = document.getElementById("payment-reference");
  const detailDialog = document.getElementById("payment-detail-dialog");
  let payments = [];
  let pendingPolicies = [];
  let detailId = null;
const bulk = UI.createBulk({ table: body.closest("table"), toolbar: document.getElementById("payment-bulk"), singular: "paiement", labelPlural: "paiements", onDelete: deletePayments });

  function normalize(value) {
    return String(value || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  }
  function actionButton(action, id, label, iconName) {
    return "<button type='button' class='icon-action' data-payment-action='" + action + "' data-id='" + UI.esc(id) + "' aria-label='" + UI.esc(label) + "' title='" + UI.esc(label) + "'>" + UI.icon(iconName) + "</button>";
  }

  function render() {
    const term = normalize(search.value.trim());
    const mode = modeFilter.value;
    const filtered = payments.filter(function (payment) {
      const haystack = normalize([payment.numero_recu, payment.client_nom, payment.numero_police, payment.reference, payment.immatriculation].join(" "));
      return (!term || haystack.indexOf(term) !== -1) && (!mode || payment.mode === mode);
    });
    count.textContent = payments.length + (payments.length > 1 ? " paiements" : " paiement");
    if (!filtered.length) {
      body.innerHTML = "<tr><td colspan='9'><div class='empty-state'><span class='empty-state__icon'>" + UI.icon("paiements", "h-4 w-4") + "</span><h3>Aucun paiement trouvé</h3><p>Modifiez vos critères ou enregistrez un nouveau règlement.</p></div></td></tr>";
bulk.sync();
      return;
    }
    body.innerHTML = filtered.map(function (payment) {
      return "<tr data-row-id='" + UI.esc(payment.id) + "'>" +
        "<td><button type='button' class='cell-strong block text-left hover:underline' data-payment-action='view' data-id='" + UI.esc(payment.id) + "'>" + UI.esc(payment.numero_recu) + "</button><span class='mt-0.5 block font-mono text-[10px] text-gris'>" + UI.esc(payment.nature) + "</span></td>" +
        "<td>" + UI.esc(payment.client_nom) + "</td>" +
        "<td><span class='block font-mono text-[10px]'>" + UI.esc(payment.numero_police) + "</span><span class='mt-0.5 block text-[11px] text-gris'>" + UI.esc(payment.immatriculation) + "</span></td>" +
        "<td class='cell-mono font-bold text-encre'>" + UI.formatMAD(payment.montant_ttc) + "</td>" +
        "<td><span class='block text-[12px]'>" + UI.esc(payment.mode) + "</span><span class='mt-0.5 block font-mono text-[10px] text-gris'>" + UI.esc(payment.reference || "—") + "</span></td>" +
        "<td class='cell-mono'>" + UI.formatDate(payment.date_paiement) + "</td>" +
        "<td>" + UI.statusBadge(payment.statut) + "</td>" +
        "<td><div class='flex justify-end gap-0.5'>" + actionButton("view", payment.id, "Voir le reçu " + payment.numero_recu, "eye") + actionButton("delete", payment.id, "Supprimer le reçu " + payment.numero_recu, "trash", true) + actionButton("print", payment.id, "Imprimer le reçu " + payment.numero_recu, "printer") + "</div></td>" +
      "</tr>";
    }).join("");
bulk.sync();
  }

  function updateReferenceRule() {
    const cash = modeInput.value === "Espèces";
    referenceInput.required = !cash;
    if (cash) {
      referenceInput.value = "";
      referenceInput.placeholder = "Générée automatiquement";
    } else if (modeInput.value === "Chèque") {
      referenceInput.placeholder = "CHQ-441290";
    } else if (modeInput.value === "Virement") {
      referenceInput.placeholder = "VIR-883421";
    } else {
      referenceInput.placeholder = "Référence du règlement";
    }
  }

  function showPolicySummary(id) {
    const policy = pendingPolicies.find(function (item) { return item.id === id; });
    const box = document.getElementById("payment-policy-summary");
    if (!policy) {
      box.innerHTML = "<p class='font-mono text-[10px] uppercase tracking-[.1em] text-gris'>Sélectionnez une police pour afficher le montant dû.</p>";
      amountInput.value = "";
      document.getElementById("payment-agency").value = "";
      return;
    }
    amountInput.value = policy.prime_ttc;
    document.getElementById("payment-agency").value = policy.agence;
    box.innerHTML = "<div class='flex flex-wrap items-start justify-between gap-3'><div><p class='text-[14px] font-semibold'>" + UI.esc(policy.client_nom) + "</p><p class='mt-1 font-mono text-[10px] uppercase tracking-[.05em] text-gris'>" + UI.esc(policy.numero_police) + " · " + UI.esc(policy.immatriculation) + "</p></div>" + UI.statusBadge(policy.statut) + "</div>" + "<div class='mt-3 grid gap-2 sm:grid-cols-3'><div><p class='font-mono text-[9px] uppercase text-gris'>Couverture</p><p class='mt-1 text-[12px] font-medium'>" + UI.formatDate(policy.date_debut) + " au " + UI.formatDate(policy.date_fin) + "</p></div><div><p class='font-mono text-[9px] uppercase text-gris'>Véhicule</p><p class='mt-1 text-[12px] font-medium'>" + UI.esc(policy.vehicule_libelle) + "</p></div><div><p class='font-mono text-[9px] uppercase text-gris'>Montant dû</p><p class='mt-1 text-[13px] font-bold'>" + UI.formatMAD(policy.prime_ttc) + "</p></div></div>";
  }

  function fillPendingPolicies() {
    pendingPolicies = Data.getPolices().filter(function (policy) { return policy.statut === "En attente de paiement"; });
    policySelect.innerHTML = pendingPolicies.length ? "<option value=''>Sélectionner une police</option>" + pendingPolicies.map(function (policy) {
      return UI.option(policy.id, policy.numero_police + " — " + policy.client_nom + " — " + UI.formatMAD(policy.prime_ttc));
    }).join("") : "<option value=''>Aucune police en attente de paiement</option>";
  }

  function showDetail(id) {
    const payment = payments.find(function (item) { return item.id === id; });
    if (!payment) return;
    detailId = id;
    document.getElementById("payment-detail-title").textContent = payment.numero_recu;
    document.getElementById("payment-detail-body").innerHTML =
      "<div class='flex flex-wrap items-start justify-between gap-3 border-b border-bordure pb-4'><div><p class='text-[16px] font-semibold'>" + UI.esc(payment.client_nom) + "</p><p class='mt-1 font-mono text-[10px] uppercase tracking-[.06em] text-gris'>" + UI.esc(payment.numero_police) + " · " + UI.esc(payment.immatriculation) + "</p></div>" + UI.statusBadge(payment.statut) + "</div>" +
      "<div class='mt-4 grid gap-x-5 gap-y-3 sm:grid-cols-2 lg:grid-cols-3'>" +
      [ ["N° de reçu", payment.numero_recu], ["Date du paiement", UI.formatDate(payment.date_paiement)], ["Mode", payment.mode], ["Référence", payment.reference || "—"], ["Caissier", payment.caissier], ["Agence", payment.agence], ["Police réglée", payment.numero_police], ["Période couverte", payment.client ? UI.formatDate(payment.police.date_debut) + " au " + UI.formatDate(payment.police.date_fin) : "—"], ["Nature", payment.nature] ].map(function (pair) {
        return "<div><p class='font-mono text-[9px] uppercase tracking-[.09em] text-gris'>" + UI.esc(pair[0]) + "</p><p class='mt-1 break-words text-[13px] font-medium'>" + UI.esc(pair[1]) + "</p></div>";
      }).join("") + "</div>" +
      "<div class='mt-5 rounded-lg border border-bordure bg-surface-2 p-4'><div class='flex flex-wrap items-end justify-between gap-3'><div><p class='font-mono text-[10px] uppercase tracking-[.1em] text-gris'>Montant réglé</p><p class='mt-1 text-[26px] font-light tracking-[-.04em]'>" + UI.formatMAD(payment.montant_ttc) + "</p></div>" + UI.statusBadge("Payé") + "</div><p class='mt-2 border-t border-bordure pt-2 text-[11px] italic leading-5 text-gris'>Arrêté à la somme de " + UI.esc(UI.amountInWords(payment.montant_ttc)) + ".</p></div>" +
      "<p class='mt-3 text-[11px] leading-5 text-gris'>Ce reçu atteste le règlement de la prime d'assurance. Il est généré automatiquement et conserve la référence du mode de paiement utilisé.</p>";
    UI.openDialog(detailDialog);
  }

  function openNewPayment() {
    fillPendingPolicies();
    if (!pendingPolicies.length) {
      UI.toast("Aucune police en attente de paiement. Tous les contrats éligibles sont déjà réglés.", "info");
      return;
    }
    form.reset();
    UI.clearValidation(form);
    fillPendingPolicies();
    dateInput.value = Data.todayISO();
    dateInput.max = Data.todayISO();
    document.getElementById("payment-cashier").value = user.nom_complet;
    showPolicySummary("");
    updateReferenceRule();
    UI.openDialog("payment-dialog");
  }

  async function deletePayments(ids) {
if (!ids.length) return;
const labels = ids.map(function (id) {
const payment = payments.find(function (item) { return item.id === id; });
return payment ? payment.numero_recu : id;
});
const ok = await UI.confirmAction({ title: "Supprimer un paiement", message: "Supprimer " + labels.join(", ") + " ? La police concernée repassera en attente de paiement si plus aucun règlement ne subsiste.", confirmLabel: "Supprimer", tone: "danger" });
if (!ok) return;
let done = 0;
let error = null;
ids.forEach(function (id) { try { Data.deletePaiement(id); done++; } catch (err) { error = err; } });
payments = Data.getPaiements();
render();
if (error) UI.toast(error.message || "Suppression impossible.", "error");
if (done) UI.toast(done + (done > 1 ? " paiements supprimés." : " paiement supprimé."), "success");
}

UI.bindDialogs();
  UI.bindForm(form);
  payments = Data.getPaiements();
  render();

  document.getElementById("open-payment-dialog").addEventListener("click", openNewPayment);
  search.addEventListener("input", UI.debounce(render, 160));
  modeFilter.addEventListener("change", render);
  policySelect.addEventListener("change", function () { showPolicySummary(policySelect.value); });
  modeInput.addEventListener("change", updateReferenceRule);

  body.addEventListener("click", function (event) {
    const button = event.target.closest("[data-payment-action]");
    if (!button) return;
    const id = button.getAttribute("data-id");
    if (button.getAttribute("data-payment-action") === "view") showDetail(id);
if (button.getAttribute("data-payment-action") === "delete") deletePayments([id]);
    if (button.getAttribute("data-payment-action") === "print") {
      const payment = payments.find(function (item) { return item.id === id; });
      if (payment) UI.printRecu(payment);
    }
  });

  document.getElementById("print-payment").addEventListener("click", function () {
    const payment = payments.find(function (item) { return item.id === detailId; });
    if (payment) UI.printRecu(payment);
  });

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    if (!UI.validate(form)) return;
    if (!policySelect.value) { UI.setFieldError(policySelect, "Veuillez sélectionner une police."); policySelect.focus(); return; }
    if (dateInput.value > Data.todayISO()) { UI.setFieldError(dateInput, "La date du paiement ne peut pas être future."); dateInput.focus(); return; }
    if (modeInput.value !== "Espèces" && !referenceInput.value.trim()) { UI.setFieldError(referenceInput, "Veuillez renseigner la référence du paiement."); referenceInput.focus(); return; }
    const payload = {
      police_id: policySelect.value,
      montant_ttc: Number(amountInput.value),
      date_paiement: dateInput.value,
      mode: modeInput.value,
      reference: referenceInput.value.trim(),
      caissier: document.getElementById("payment-cashier").value,
      nature: "Prime annuelle"
    };
    try {
      const payment = Data.savePaiement(payload);
      UI.closeDialog("payment-dialog");
      payments = Data.getPaiements();
      search.value = "";
      modeFilter.value = "";
      render();
      UI.toast("Paiement enregistré sous le reçu " + payment.numero_recu + ". La police " + payment.numero_police + " est désormais active.", "success");
    } catch (error) {
      UI.formMessage(form, error.message || "Impossible d'enregistrer ce paiement.");
    }
  });

  const params = new URLSearchParams(window.location.search);
  if (params.get("action") === "nouveau") {
    window.setTimeout(function () {
      openNewPayment();
      const requested = params.get("police");
      if (requested && pendingPolicies.some(function (policy) { return policy.id === requested; })) {
        policySelect.value = requested;
        showPolicySummary(requested);
      }
    }, 180);
  }
});
