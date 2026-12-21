/* إدارة العروض: الاحتساب الفوري، الحفظ، القبول والعرض والطباعة */
document.addEventListener("DOMContentLoaded", function () {
  if (!window.SabilLayout || !SabilLayout.boot("devis")) return;
  const UI = window.SabilUI;
  const Data = window.SabilData;
  const user = window.SabilAuth.getUser();
  const form = document.getElementById("quote-form");
  const body = document.getElementById("quotes-body");
  const search = document.getElementById("quote-search");
  const statusFilter = document.getElementById("quote-status-filter");
  const count = document.getElementById("quotes-count");
  const clientSelect = document.getElementById("quote-client");
  const vehicleSelect = document.getElementById("quote-vehicle");
  const guaranteeBox = document.getElementById("quote-guarantees");
  const taxesInput = document.getElementById("quote-taxes");
  const detailDialog = document.getElementById("quote-detail-dialog");
  const acceptButton = document.getElementById("accept-quote");
  const policyLink = document.getElementById("quote-policy-link");
  const catalogue = Data.getGarantiesCatalogue();
  let quotes = [];
  let clients = [];
  let detailId = null;
const editLink = document.getElementById("quote-edit-link");
const bulk = UI.createBulk({ table: body.closest("table"), toolbar: document.getElementById("quote-bulk"), singular: "devis", labelPlural: "devis", lockIds: function () { return quotes.filter(function (quote) { return quote.statut === "Accepté" || quote.police_id; }).map(function (quote) { return quote.id; }); }, lockMessage: "Un devis accepté ou transformé en police ne peut plus être supprimé.", onDelete: deleteQuotes });

  function normalize(value) {
    return String(value || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  }
  function actionButton(action, id, label, iconName) {
    return "<button type='button' class='icon-action' data-quote-action='" + action + "' data-id='" + UI.esc(id) + "' aria-label='" + UI.esc(label) + "' title='" + UI.esc(label) + "'>" + UI.icon(iconName) + "</button>";
  }

  function fillClients() {
    clientSelect.innerHTML = "<option value=''>Sélectionner un client</option>" + clients.map(function (client) { return UI.option(client.id, client.nom_complet + " — " + client.ville); }).join("");
bulk.sync();
  }
  function fillVehicles(clientId) {
    const client = clients.find(function (item) { return item.id === clientId; });
    const vehicles = clientId ? Data.getVehiculesByClient(clientId) : [];
    vehicleSelect.innerHTML = vehicles.length ? "<option value=''>Sélectionner un véhicule</option>" + vehicles.map(function (vehicle) { return UI.option(vehicle.id, vehicle.immatriculation + " — " + vehicle.marque + " " + vehicle.modele); }).join("") : "<option value=''>Aucun véhicule disponible</option>";
    vehicleSelect.disabled = !vehicles.length;
    document.getElementById("quote-agency").value = client ? client.agence : "";
    document.getElementById("quote-market").value = "";
    document.getElementById("quote-vehicle-note").value = "";
    if (client && !vehicles.length) UI.toast("Ce client ne possède aucun véhicule. Ajoutez-en un depuis la page Véhicules.", "info");
  }

  function renderGuarantees() {
    guaranteeBox.innerHTML = catalogue.map(function (guarantee) {
      const checked = guarantee.obligatoire ? " checked" : "";
      const disabled = guarantee.obligatoire ? " disabled" : "";
return "<tr>" +
        "<td><label class='flex cursor-pointer items-start gap-2.5' for='guarantee-" + UI.esc(guarantee.code) + "'><input class='guarantee-checkbox mt-0.5 h-3.5 w-3.5 accent-[var(--action)]' type='checkbox' id='guarantee-" + UI.esc(guarantee.code) + "' data-code='" + UI.esc(guarantee.code) + "' data-libelle='" + UI.esc(guarantee.libelle) + "' data-plafond='" + UI.esc(guarantee.plafond) + "' data-franchise='" + UI.esc(guarantee.franchise) + "' data-franchise-montant='" + UI.esc(guarantee.franchise_montant) + "' data-prime='" + UI.esc(guarantee.prime) + "' data-obligatoire='" + (guarantee.obligatoire ? "1" : "0") + "'" + checked + disabled + "><span><span class='block text-[13px] font-semibold'>" + UI.esc(guarantee.libelle) + (guarantee.obligatoire ? " <span class='ml-1 font-mono text-[9px] font-normal uppercase tracking-[.05em] text-gris'>Obligatoire</span>" : "") + "</span><span class='mt-0.5 block text-[11px] text-gris'>" + UI.esc(guarantee.franchise) + " de franchise</span></span></label></td>" +
        "<td class='cell-mono'>" + UI.esc(guarantee.plafond) + "</td>" +
        "<td class='cell-mono'>" + UI.esc(guarantee.franchise) + "</td>" +
        "<td class='text-right font-mono text-[12px] font-semibold'>" + UI.formatMAD(guarantee.prime) + "</td>" +
      "</tr>";
    }).join("");
    guaranteeBox.querySelectorAll(".guarantee-checkbox").forEach(function (checkbox) {
      checkbox.addEventListener("change", updateTotals);
    });
    updateTotals();
  }

  function selectedGuarantees() {
    return Array.from(guaranteeBox.querySelectorAll(".guarantee-checkbox:checked")).map(function (checkbox) {
      return {
        code: checkbox.getAttribute("data-code"),
        libelle: checkbox.getAttribute("data-libelle"),
        plafond: checkbox.getAttribute("data-plafond"),
        franchise: checkbox.getAttribute("data-franchise"),
        franchise_montant: Number(checkbox.getAttribute("data-franchise-montant")) || 0,
        prime: Number(checkbox.getAttribute("data-prime")) || 0,
        obligatoire: checkbox.getAttribute("data-obligatoire") === "1",
        souscrite: true
      };
    });
  }
  function updateTotals() {
    const net = selectedGuarantees().reduce(function (sum, guarantee) { return sum + guarantee.prime; }, 0);
    const taxes = Number(taxesInput.value) || 0;
    document.getElementById("quote-net").textContent = UI.formatMAD(net);
    document.getElementById("quote-tax").textContent = UI.formatMAD(taxes);
    document.getElementById("quote-total").textContent = UI.formatMAD(net + taxes);
  }

  function render() {
    const term = normalize(search.value.trim());
    const status = statusFilter.value;
    const filtered = quotes.filter(function (quote) {
      const haystack = normalize([quote.numero_devis, quote.client_nom, quote.immatriculation, quote.vehicule_libelle].join(" "));
      return (!term || haystack.indexOf(term) !== -1) && (!status || quote.statut === status);
    });
    count.textContent = quotes.length + (quotes.length > 1 ? " devis" : " devis");
    if (!filtered.length) {
      body.innerHTML = "<tr><td colspan='9'><div class='empty-state'><span class='empty-state__icon'>" + UI.icon("devis", "h-4 w-4") + "</span><h3>Aucun devis trouvé</h3><p>Modifiez vos critères ou établissez une nouvelle proposition d'assurance.</p></div></td></tr>";
bulk.sync();
      return;
    }
    body.innerHTML = filtered.map(function (quote) {
      const validity = quote.statut === "Expiré" ? "<span class='block font-mono text-[10px] text-rouge'>Expiré</span>" : "<span class='block font-mono text-[11px]'>" + UI.formatDate(quote.date_validite) + "</span><span class='mt-0.5 block font-mono text-[9px] uppercase tracking-[.05em] text-gris'>" + quote.jours_restants + " j restants</span>";
return "<tr data-row-id='" + UI.esc(quote.id) + "'>" +
        "<td><button type='button' class='cell-strong block whitespace-nowrap text-left hover:underline' data-quote-action='view' data-id='" + UI.esc(quote.id) + "'>" + UI.esc(quote.numero_devis) + "</button><span class='mt-0.5 block font-mono text-[10px] text-gris'>" + UI.formatDate(quote.date_emission) + "</span></td>" +
        "<td>" + UI.esc(quote.client_nom) + "</td>" +
        "<td><span class='block max-w-[180px] truncate text-[13px]'>" + UI.esc(quote.vehicule_libelle) + "</span><span class='mt-0.5 block font-mono text-[10px] text-gris'>" + UI.esc(quote.immatriculation) + "</span></td>" +
        "<td class='cell-mono'>" + UI.formatMAD(quote.prime_nette) + "</td>" +
        "<td class='cell-mono'>" + UI.formatMAD(quote.taxes) + "</td>" +
        "<td class='cell-mono font-bold text-encre'>" + UI.formatMAD(quote.total_ttc) + "</td>" +
        "<td>" + validity + "</td>" +
        "<td>" + UI.statusBadge(quote.statut) + "</td>" +
        "<td><div class='flex justify-end gap-0.5'>" + actionButton("view", quote.id, "Voir le devis " + quote.numero_devis, "eye") + (quote.statut === "En attente" ? actionButton("edit", quote.id, "Modifier le devis " + quote.numero_devis, "edit") : "") + (quote.statut !== "Accepté" && !quote.police_id ? actionButton("delete", quote.id, "Supprimer le devis " + quote.numero_devis, "trash", true) : "") + actionButton("print", quote.id, "Imprimer le devis " + quote.numero_devis, "printer") + "</div></td>" +
      "</tr>";
    }).join("");
bulk.sync();
  }

  function showDetail(id) {
    const quote = quotes.find(function (item) { return item.id === id; });
    if (!quote) return;
    detailId = id;
    const guaranteeRows = quote.garanties.map(function (guarantee) {
      return "<tr><td>" + UI.esc(guarantee.libelle) + "</td><td class='cell-mono'>" + UI.esc(guarantee.plafond) + "</td><td class='cell-mono'>" + UI.esc(guarantee.franchise) + "</td><td class='text-right font-mono text-[11px]'>" + UI.formatMAD(guarantee.prime) + "</td></tr>";
    }).join("");
    document.getElementById("quote-detail-title").textContent = quote.numero_devis;
    document.getElementById("quote-detail-body").innerHTML =
      "<div class='flex flex-wrap items-start justify-between gap-3 border-b border-bordure pb-4'><div><p class='text-[16px] font-semibold'>" + UI.esc(quote.client_nom) + "</p><p class='mt-1 font-mono text-[10px] uppercase tracking-[.06em] text-gris'>" + UI.esc(quote.immatriculation) + " · " + UI.esc(quote.vehicule_libelle) + "</p></div>" + UI.statusBadge(quote.statut) + "</div>" +
      "<div class='mt-4 grid gap-x-5 gap-y-3 sm:grid-cols-2 lg:grid-cols-3'>" +
      [ ["Date d'émission", UI.formatDate(quote.date_emission)], ["Valable jusqu'au", UI.formatDate(quote.date_validite)], ["Conseiller", quote.conseiller], ["Agence", quote.agence], ["Valeur vénale", UI.formatMAD(quote.valeur_venale)], ["Garanties souscrites", quote.garanties.length + " garanties"] ].map(function (pair) {
        return "<div><p class='font-mono text-[9px] uppercase tracking-[.09em] text-gris'>" + UI.esc(pair[0]) + "</p><p class='mt-1 text-[13px] font-medium'>" + UI.esc(pair[1]) + "</p></div>";
      }).join("") + "</div>" +
      "<div class='mt-5 border-t border-bordure pt-4'><p class='mb-2 font-mono text-[10px] uppercase tracking-[.1em] text-gris'>Détail des garanties</p><div class='table-shell'><table class='data-table' style='min-width:540px'><thead><tr><th scope='col'>Garantie</th><th scope='col'>Plafond</th><th scope='col'>Franchise</th><th scope='col' class='text-right'>Prime</th></tr></thead><tbody>" + guaranteeRows + "</tbody></table></div></div>" +
      "<div class='ml-auto mt-4 max-w-[280px] rounded-lg border border-bordure bg-surface-2 p-4'><div class='flex justify-between gap-3 py-1 text-[13px]'><span class='text-gris'>Prime nette</span><strong>" + UI.formatMAD(quote.prime_nette) + "</strong></div><div class='flex justify-between gap-3 py-1 text-[13px]'><span class='text-gris'>Taxes</span><strong>" + UI.formatMAD(quote.taxes) + "</strong></div><div class='mt-2 flex items-center justify-between gap-3 border-t border-bordure pt-3'><span class='font-mono text-[10px] uppercase text-gris'>Total TTC</span><strong class='text-[19px] font-normal tracking-[-.03em]'>" + UI.formatMAD(quote.total_ttc) + "</strong></div></div>" +
      (quote.statut === "En attente" ? "<p class='mt-4 text-[11px] leading-5 text-gris'>Ce devis est valable jusqu'au " + UI.formatDate(quote.date_validite) + ". Après acceptation, vous pourrez créer la police correspondante.</p>" : "") +
      (quote.statut === "Expiré" ? "<p class='mt-4 text-[11px] leading-5 text-rouge'>Ce devis a dépassé sa durée de validité de 30 jours. Établissez une nouvelle proposition pour poursuivre.</p>" : "");
    acceptButton.hidden = quote.statut !== "En attente";
    acceptButton.setAttribute("data-id", quote.id);
    if (quote.statut === "Accepté") {
      policyLink.hidden = false;
      policyLink.textContent = quote.police_id ? "Voir la police" : "Créer la police";
      policyLink.href = quote.police_id ? "polices.html" : "polices.html?action=nouveau&devis=" + encodeURIComponent(quote.id);
    } else {
      policyLink.hidden = true;
    }
    UI.openDialog(detailDialog);
  }

  function openNewQuote() {
    form.reset();
    UI.clearValidation(form);
    fillClients();
    fillVehicles("");
    renderGuarantees();
document.getElementById("quote-id").value = "";
document.getElementById("quote-dialog-kicker").textContent = "Nouvelle proposition";
document.getElementById("quote-dialog-title").textContent = "Établir un devis";
form.querySelector("button[type='submit'] .btn-skew__label").textContent = "Établir le devis";
    document.getElementById("quote-emission").value = Data.todayISO();
    document.getElementById("quote-validite").value = Data.addDaysISO(Data.todayISO(), 30);
    document.getElementById("quote-advisor").value = user.nom_complet;
    taxesInput.value = "0";
    document.getElementById("quote-market").value = "";
    document.getElementById("quote-vehicle-note").value = "";
    updateTotals();
    UI.openDialog("quote-dialog");
  }

  function openEditQuote(id) {
const quote = quotes.find(function (item) { return item.id === id; });
if (!quote) return;
if (quote.statut !== "En attente") { UI.toast("Un devis accepté ou expiré ne peut plus être modifié.", "error"); return; }
form.reset();
UI.clearValidation(form);
fillClients();
clientSelect.value = quote.client_id;
fillVehicles(quote.client_id);
vehicleSelect.value = quote.vehicule_id;
document.getElementById("quote-id").value = quote.id;
document.getElementById("quote-dialog-kicker").textContent = "Modification du devis";
document.getElementById("quote-dialog-title").textContent = "Modifier le devis " + quote.numero_devis;
form.querySelector("button[type='submit'] .btn-skew__label").textContent = "Enregistrer les modifications";
document.getElementById("quote-emission").value = quote.date_emission;
document.getElementById("quote-validite").value = quote.date_validite;
document.getElementById("quote-agency").value = quote.agence;
document.getElementById("quote-advisor").value = quote.conseiller;
document.getElementById("quote-market").value = quote.valeur_venale;
document.getElementById("quote-vehicle-note").value = quote.immatriculation + " — " + quote.vehicule_libelle;
taxesInput.value = quote.taxes;
renderGuarantees();
const selected = (quote.garanties || []).map(function (guarantee) { return guarantee.code; });
guaranteeBox.querySelectorAll(".guarantee-checkbox").forEach(function (checkbox) {
checkbox.checked = checkbox.getAttribute("data-obligatoire") === "1" || selected.indexOf(checkbox.getAttribute("data-code")) !== -1;
});
updateTotals();
UI.openDialog("quote-dialog");
}

async function deleteQuotes(ids) {
if (!ids.length) return;
const labels = ids.map(function (id) {
const quote = quotes.find(function (item) { return item.id === id; });
return quote ? quote.numero_devis : id;
});
const ok = await UI.confirmAction({ title: "Supprimer un devis", message: "Supprimer " + labels.join(", ") + " ? Les devis acceptés et ceux déjà transformés en police ne peuvent pas être supprimés.", confirmLabel: "Supprimer", tone: "danger" });
if (!ok) return;
let done = 0;
let error = null;
ids.forEach(function (id) { try { Data.deleteDevis(id); done++; } catch (err) { error = err; } });
quotes = Data.getDevis();
render();
if (error) UI.toast(error.message || "Suppression impossible.", "error");
if (done) UI.toast(done + (done > 1 ? " devis supprimés." : " devis supprimé."), "success");
}

UI.bindDialogs();
  UI.bindForm(form);
  clients = Data.getClients();
  quotes = Data.getDevis();
  fillClients();
  render();

  document.getElementById("open-quote-dialog").addEventListener("click", openNewQuote);
  search.addEventListener("input", UI.debounce(render, 160));
  statusFilter.addEventListener("change", render);
  taxesInput.addEventListener("input", updateTotals);
  clientSelect.addEventListener("change", function () { fillVehicles(clientSelect.value); });
  vehicleSelect.addEventListener("change", function () {
    const vehicle = Data.getVehicule(vehicleSelect.value);
    document.getElementById("quote-market").value = vehicle ? vehicle.valeur_actuelle : "";
    document.getElementById("quote-vehicle-note").value = vehicle ? vehicle.immatriculation + " — " + vehicle.marque + " " + vehicle.modele : "";
    updateTotals();
  });

  body.addEventListener("click", function (event) {
    const button = event.target.closest("[data-quote-action]");
    if (!button) return;
    const id = button.getAttribute("data-id");
    if (button.getAttribute("data-quote-action") === "view") showDetail(id);
if (button.getAttribute("data-quote-action") === "edit") openEditQuote(id);
if (button.getAttribute("data-quote-action") === "delete") deleteQuotes([id]);
    if (button.getAttribute("data-quote-action") === "print") {
      const quote = quotes.find(function (item) { return item.id === id; });
      if (quote) UI.printDevis(quote);
    }
  });

  acceptButton.addEventListener("click", function () {
    try {
      const quote = Data.accepterDevis(detailId);
      quotes = Data.getDevis();
      render();
      showDetail(quote.id);
      UI.toast("Le devis " + quote.numero_devis + " est accepté. Vous pouvez maintenant créer la police.", "success");
    } catch (error) {
      UI.toast(error.message || "Impossible d'accepter ce devis.", "error");
    }
  });

  document.getElementById("print-quote").addEventListener("click", function () {
    const quote = quotes.find(function (item) { return item.id === detailId; });
    if (quote) UI.printDevis(quote);
  });

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    if (!UI.validate(form)) return;
    if (!clientSelect.value) { UI.setFieldError(clientSelect, "Veuillez sélectionner un client."); clientSelect.focus(); return; }
    if (!vehicleSelect.value) { UI.setFieldError(vehicleSelect, "Veuillez sélectionner un véhicule."); vehicleSelect.focus(); return; }
    const guarantees = selectedGuarantees();
    if (!guarantees.length) { UI.formMessage(form, "Sélectionnez au moins la garantie responsabilité civile."); return; }
    const payload = {
      id: document.getElementById("quote-id").value || "",
client_id: clientSelect.value,
      vehicule_id: vehicleSelect.value,
      agence: document.getElementById("quote-agency").value,
      conseiller: document.getElementById("quote-advisor").value,
      date_emission: document.getElementById("quote-emission").value,
 date_validite: document.getElementById("quote-validite").value,
      valeur_venale: Number(document.getElementById("quote-market").value) || 0,
      taxes: Number(taxesInput.value) || 0,
      garanties: guarantees
    };
    try {
      const quote = Data.saveDevis(payload);
      UI.closeDialog("quote-dialog");
      quotes = Data.getDevis();
if (!payload.id) { search.value = ""; statusFilter.value = ""; }
      render();
UI.toast(payload.id ? "Le devis " + quote.numero_devis + " a été mis à jour." : "Le devis " + quote.numero_devis + " a été créé. Il est valable jusqu'au " + UI.formatDate(quote.date_validite) + ".", "success");
    } catch (error) {
      UI.formMessage(form, error.message || "Impossible d'enregistrer ce devis.");
    }
  });

  if (new URLSearchParams(window.location.search).get("action") === "nouveau") window.setTimeout(openNewQuote, 180);
});
