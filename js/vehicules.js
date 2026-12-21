/* إدارة المركبات: الفلترة، التسجيل مع السائقين، العرض والطباعة */
document.addEventListener("DOMContentLoaded", function () {
  if (!window.SabilLayout || !SabilLayout.boot("vehicules")) return;
  const UI = window.SabilUI;
  const Data = window.SabilData;
  const form = document.getElementById("vehicle-form");
  const body = document.getElementById("vehicles-body");
  const search = document.getElementById("vehicle-search");
  const clientFilter = document.getElementById("vehicle-client-filter");
  const statusFilter = document.getElementById("vehicle-status-filter");
  const count = document.getElementById("vehicles-count");
  const driversList = document.getElementById("drivers-list");
  const detailDialog = document.getElementById("vehicle-detail-dialog");
  let vehicles = [];
  let clients = [];
  let detailId = null;
  let driverSeq = 0;
const bulk = UI.createBulk({ table: body.closest("table"), toolbar: document.getElementById("vehicle-bulk"), singular: "véhicule", labelPlural: "véhicules", onDelete: deleteVehicules });

  function normalize(value) {
    return String(value || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  }
  function actionButton(action, id, label, iconName) {
    return "<button type='button' class='icon-action' data-vehicle-action='" + action + "' data-id='" + UI.esc(id) + "' aria-label='" + UI.esc(label) + "' title='" + UI.esc(label) + "'>" + UI.icon(iconName) + "</button>";
  }
  function fillClientSelects() {
    const formSelect = document.getElementById("vehicle-client");
    formSelect.innerHTML = "<option value=''>Sélectionner un client</option>" + clients.map(function (client) { return UI.option(client.id, client.nom_complet + " — " + client.ville); }).join("");
    clientFilter.innerHTML = "<option value=''>Tous les clients</option>" + clients.map(function (client) { return UI.option(client.id, client.nom_complet); }).join("");
  }

  function render() {
    const term = normalize(search.value.trim());
    const clientId = clientFilter.value;
    const status = statusFilter.value;
    const filtered = vehicles.filter(function (vehicle) {
      const haystack = normalize([vehicle.immatriculation, vehicle.marque, vehicle.modele, vehicle.client_nom, vehicle.num_chassis].join(" "));
      return (!term || haystack.indexOf(term) !== -1) && (!clientId || vehicle.client_id === clientId) && (!status || vehicle.statut === status);
    });
    count.textContent = vehicles.length + (vehicles.length > 1 ? " véhicules" : " véhicule");
    if (!filtered.length) {
      body.innerHTML = "<tr><td colspan='9'><div class='empty-state'><span class='empty-state__icon'>" + UI.icon("vehicules", "h-4 w-4") + "</span><h3>Aucun véhicule trouvé</h3><p>Modifiez les filtres ou ajoutez un véhicule au parc assuré.</p></div></td></tr>";
bulk.sync();
      return;
    }
    body.innerHTML = filtered.map(function (vehicle) {
      return "<tr data-row-id='" + UI.esc(vehicle.id) + "'>" +
        "<td><div class='flex items-center gap-2.5'><span class='inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-bordure bg-creme text-gris'>" + UI.icon("vehicules", "h-4 w-4") + "</span><div><span class='block text-[13px] font-semibold'>" + UI.esc(vehicle.marque + " " + vehicle.modele) + "</span><span class='mt-0.5 block font-mono text-[11px] tracking-[.03em] text-gris'>" + UI.esc(vehicle.immatriculation) + "</span></div></div></td>" +
        "<td>" + UI.esc(vehicle.client_nom) + "</td>" +
        "<td class='cell-mono max-w-[165px] truncate'>" + UI.esc(vehicle.num_chassis) + "</td>" +
        "<td><span class='block'>" + UI.esc(vehicle.carburant) + "</span><span class='mt-0.5 block font-mono text-[10px] text-gris'>" + UI.esc(vehicle.puissance_fiscale) + " CV</span></td>" +
        "<td class='cell-mono'>" + UI.formatDate(vehicle.date_mise_circulation) + "</td>" +
        "<td class='cell-mono'>" + UI.formatMAD(vehicle.valeur_actuelle) + "</td>" +
        "<td>" + UI.statusBadge(vehicle.statut) + "</td>" +
        "<td><div class='flex justify-end gap-0.5'>" + actionButton("view", vehicle.id, "Voir le véhicule " + vehicle.immatriculation, "eye") + actionButton("edit", vehicle.id, "Modifier " + vehicle.immatriculation, "edit") + actionButton("print", vehicle.id, "Imprimer la fiche du véhicule " + vehicle.immatriculation, "printer") + actionButton("delete", vehicle.id, "Supprimer " + vehicle.immatriculation, "trash", true) + "</div></td>" +
      "</tr>";
    }).join("");
bulk.sync();
  }

  function addDriverRow() {
    driverSeq += 1;
    const id = driverSeq;
    const row = document.createElement("div");
    row.className = "driver-row rounded-lg border border-bordure bg-surface-2 p-3";
    row.innerHTML = "<div class='mb-2 flex items-center justify-between gap-2'><span class='font-mono text-[9px] uppercase tracking-[.1em] text-gris'>Conducteur habituel</span><button type='button' class='icon-action icon-action--danger' data-remove-driver aria-label='Retirer ce conducteur'>" + UI.icon("close", "h-3.5 w-3.5") + "</button></div>" +
      "<div class='grid gap-3 sm:grid-cols-3'>" +
      "<div class='field'><label class='field-label' for='driver-nom-" + id + "'>Nom complet</label><input class='form-control driver-name' id='driver-nom-" + id + "' type='text' placeholder='Nom et prénom'></div>" +
      "<div class='field'><label class='field-label' for='driver-permis-" + id + "'>N° de permis</label><input class='form-control driver-permis' id='driver-permis-" + id + "' type='text' placeholder='06/123456'></div>" +
      "<div class='field'><label class='field-label' for='driver-date-" + id + "'>Date du permis</label><input class='form-control driver-date' id='driver-date-" + id + "' type='date' max='" + Data.todayISO() + "'></div>" +
      "</div>";
    driversList.appendChild(row);
    const first = row.querySelector(".driver-name");
    if (first) first.focus();
  }

  function collectDrivers() {
    const rows = Array.from(driversList.querySelectorAll(".driver-row"));
    const drivers = [];
    let valid = true;
    rows.forEach(function (row) {
      row.querySelectorAll("[aria-invalid='true']").forEach(function (field) { field.removeAttribute("aria-invalid"); });
      row.querySelectorAll(".field-error").forEach(function (error) { error.textContent = ""; error.classList.remove("is-visible"); });
      const name = row.querySelector(".driver-name");
      const permit = row.querySelector(".driver-permis");
      const date = row.querySelector(".driver-date");
      const values = [name.value.trim(), permit.value.trim(), date.value];
      if (!values.some(Boolean)) return;
      let rowValid = true;
      if (!name.value.trim()) { UI.setFieldError(name, "Veuillez renseigner le nom du conducteur."); rowValid = false; }
      if (!permit.value.trim()) { UI.setFieldError(permit, "Veuillez renseigner le numéro de permis."); rowValid = false; }
      if (!date.value) { UI.setFieldError(date, "Veuillez renseigner la date du permis."); rowValid = false; }
      if (rowValid) drivers.push({ nom: name.value.trim(), numero_permis: permit.value.trim(), date_permis: date.value });
      else valid = false;
    });
    return valid ? drivers : null;
  }

  function showDetail(id) {
    const vehicle = vehicles.find(function (item) { return item.id === id; });
    if (!vehicle) return;
    detailId = id;
    const drivers = vehicle.conducteurs || [];
    const driverRows = drivers.length ? drivers.map(function (driver) {
      return "<tr><td>" + UI.esc(driver.nom) + "</td><td class='cell-mono'>" + UI.esc(driver.numero_permis) + "</td><td class='cell-mono'>" + UI.formatDate(driver.date_permis) + "</td></tr>";
    }).join("") : "<tr><td colspan='3' class='text-gris'>Aucun conducteur habituel déclaré.</td></tr>";
    document.getElementById("vehicle-detail-title").textContent = vehicle.immatriculation;
    document.getElementById("vehicle-detail-body").innerHTML =
      "<div class='flex flex-wrap items-start justify-between gap-3 border-b border-bordure pb-4'><div><p class='text-[16px] font-semibold'>" + UI.esc(vehicle.marque + " " + vehicle.modele) + "</p><p class='mt-1 font-mono text-[10px] uppercase tracking-[.07em] text-gris'>" + UI.esc(vehicle.immatriculation) + " · " + UI.esc(vehicle.client_nom) + "</p></div>" + UI.statusBadge(vehicle.statut) + "</div>" +
      "<div class='mt-4 grid gap-x-5 gap-y-3 sm:grid-cols-2 lg:grid-cols-3'>" +
      [ ["Propriétaire", vehicle.client_nom], ["Marque", vehicle.marque], ["Modèle", vehicle.modele], ["Puissance fiscale", vehicle.puissance_fiscale + " CV"], ["Mise en circulation", UI.formatDate(vehicle.date_mise_circulation)], ["Carburant", vehicle.carburant], ["N° de châssis", vehicle.num_chassis], ["Nombre de places", vehicle.nombre_places], ["Usage", vehicle.usage], ["Valeur à neuf", UI.formatMAD(vehicle.valeur_neuf)], ["Valeur actuelle", UI.formatMAD(vehicle.valeur_actuelle)], ["Statut", vehicle.statut] ].map(function (pair) {
        return "<div><p class='font-mono text-[9px] uppercase tracking-[.09em] text-gris'>" + UI.esc(pair[0]) + "</p><p class='mt-1 break-words text-[13px] font-medium leading-5'>" + UI.esc(pair[1]) + "</p></div>";
      }).join("") + "</div>" +
      "<div class='mt-6 border-t border-bordure pt-4'><div class='mb-2 flex items-center justify-between gap-3'><p class='font-mono text-[10px] uppercase tracking-[.1em] text-gris'>Conducteurs habituels</p><span class='font-mono text-[10px] text-gris'>" + drivers.length + "</span></div><div class='table-shell'><table class='data-table' style='min-width:460px'><thead><tr><th scope='col'>Nom</th><th scope='col'>Permis</th><th scope='col'>Date du permis</th></tr></thead><tbody>" + driverRows + "</tbody></table></div></div>";
    UI.openDialog(detailDialog);
  }

  function openNewVehicle() {
    form.reset();
    UI.clearValidation(form);
    driversList.innerHTML = "";
    driverSeq = 0;
    document.getElementById("vehicle-id").value = "";
document.getElementById("vehicle-dialog-kicker").textContent = "Nouveau véhicule";
document.getElementById("vehicle-dialog-title").textContent = "Ajouter un véhicule";
form.querySelector("button[type='submit'] .btn-skew__label").textContent = "Enregistrer le véhicule";
document.getElementById("vehicle-places").value = "5";
    document.getElementById("vehicle-date").max = Data.todayISO();
    addDriverRow();
    UI.openDialog("vehicle-dialog");
  }

  function openEditVehicle(id) {
const vehicle = vehicles.find(function (item) { return item.id === id; });
if (!vehicle) return;
form.reset();
UI.clearValidation(form);
fillClientSelects();
document.getElementById("vehicle-id").value = vehicle.id;
document.getElementById("vehicle-dialog-kicker").textContent = "Modification du véhicule";
document.getElementById("vehicle-dialog-title").textContent = "Modifier un véhicule";
form.querySelector("button[type='submit'] .btn-skew__label").textContent = "Enregistrer les modifications";
const fields = { "vehicle-client": "client_id", "vehicle-immatriculation": "immatriculation", "vehicle-marque": "marque", "vehicle-modele": "modele", "vehicle-chassis": "num_chassis", "vehicle-date": "date_mise_circulation", "vehicle-carburant": "carburant", "vehicle-cv": "puissance_fiscale", "vehicle-places": "nombre_places", "vehicle-usage": "usage", "vehicle-valeur-neuf": "valeur_neuf", "vehicle-valeur": "valeur_actuelle", "vehicle-statut": "statut" };
Object.keys(fields).forEach(function (key) {
const field = document.getElementById(key);
if (field) field.value = vehicle[fields[key]] == null ? "" : vehicle[fields[key]];
});
driversList.innerHTML = "";
driverSeq = 0;
(vehicle.conducteurs || []).forEach(function (driver) {
addDriverRow();
const row = driversList.lastElementChild;
row.querySelector(".driver-name").value = driver.nom || "";
row.querySelector(".driver-permis").value = driver.numero_permis || "";
row.querySelector(".driver-date").value = driver.date_permis || "";
});
UI.openDialog("vehicle-dialog");
}

async function deleteVehicules(ids) {
if (!ids.length) return;
const labels = ids.map(function (id) {
const vehicle = vehicles.find(function (item) { return item.id === id; });
return vehicle ? vehicle.immatriculation : id;
});
const ok = await UI.confirmAction({ title: "Supprimer un véhicule", message: "Supprimer " + (ids.length > 1 ? "les véhicules " : "le véhicule ") + labels.join(", ") + " ? Ses devis, polices, paiements et sinistres liés seront également supprimés.", confirmLabel: "Supprimer", tone: "danger" });
if (!ok) return;
let done = 0;
let error = null;
ids.forEach(function (id) { try { Data.deleteVehicule(id); done++; } catch (err) { error = err; } });
vehicles = Data.getVehicules();
render();
if (error) UI.toast(error.message || "Suppression impossible.", "error");
if (done) UI.toast(done + (done > 1 ? " véhicules supprimés." : " véhicule supprimé."), "success");
}

UI.bindDialogs();
  UI.bindForm(form);
  clients = Data.getClients();
  vehicles = Data.getVehicules();
  fillClientSelects();
  render();

  document.getElementById("open-vehicle-dialog").addEventListener("click", openNewVehicle);
  document.getElementById("add-driver").addEventListener("click", addDriverRow);
  driversList.addEventListener("click", function (event) {
    const remove = event.target.closest("[data-remove-driver]");
    if (remove) remove.closest(".driver-row").remove();
  });
  search.addEventListener("input", UI.debounce(render, 160));
  clientFilter.addEventListener("change", render);
  statusFilter.addEventListener("change", render);

  body.addEventListener("click", function (event) {
    const button = event.target.closest("[data-vehicle-action]");
    if (!button) return;
    const id = button.getAttribute("data-id");
    if (button.getAttribute("data-vehicle-action") === "view") showDetail(id);
if (button.getAttribute("data-vehicle-action") === "edit") openEditVehicle(id);
if (button.getAttribute("data-vehicle-action") === "delete") deleteVehicules([id]);
    if (button.getAttribute("data-vehicle-action") === "print") {
      const vehicle = vehicles.find(function (item) { return item.id === id; });
      if (vehicle) UI.printFicheVehicule(vehicle);
    }
  });

  document.getElementById("print-vehicle-detail").addEventListener("click", function () {
    const vehicle = vehicles.find(function (item) { return item.id === detailId; });
    if (vehicle) UI.printFicheVehicule(vehicle);
  });

  document.getElementById("edit-vehicle-detail").addEventListener("click", function () {
UI.closeDialog(detailDialog);
openEditVehicle(detailId);
});

form.addEventListener("submit", function (event) {
    event.preventDefault();
    if (!UI.validate(form)) return;
    const plate = document.getElementById("vehicle-immatriculation");
    const normalizedPlate = plate.value.replace(/\s/g, "").toUpperCase();
    if (!/^\d{5}-[A-Z]{1,2}-\d{1,2}$/.test(normalizedPlate)) {
      UI.setFieldError(plate, "Respectez le format 45872-A-6 (5 chiffres, lettre, 1 ou 2 chiffres).");
      plate.focus();
      return;
    }
    const circulation = document.getElementById("vehicle-date");
    if (circulation.value > Data.todayISO()) {
      UI.setFieldError(circulation, "La date de mise en circulation ne peut pas être future.");
      circulation.focus();
      return;
    }
    const drivers = collectDrivers();
    if (drivers === null) { UI.formMessage(form, "Veuillez compléter les informations des conducteurs habituels."); return; }
    const payload = {};
    new FormData(form).forEach(function (value, key) { payload[key] = String(value).trim(); });
    payload.immatriculation = normalizedPlate;
    payload.num_chassis = payload.num_chassis.toUpperCase();
    payload.puissance_fiscale = Number(payload.puissance_fiscale);
    payload.nombre_places = Number(payload.nombre_places);
    payload.valeur_neuf = Number(payload.valeur_neuf);
    payload.valeur_actuelle = Number(payload.valeur_actuelle);
    payload.conducteurs = drivers;
    try {
      const vehicle = Data.saveVehicule(payload);
      UI.closeDialog("vehicle-dialog");
      vehicles = Data.getVehicules();
if (!payload.id) { search.value = ""; clientFilter.value = ""; statusFilter.value = ""; }
      render();
UI.toast("Le véhicule " + vehicle.immatriculation + (payload.id ? " a été mis à jour." : " a été ajouté au parc de " + vehicle.client_nom + "."), "success");
    } catch (error) {
      UI.formMessage(form, error.message || "Impossible d'enregistrer ce véhicule.");
    }
  });
});
