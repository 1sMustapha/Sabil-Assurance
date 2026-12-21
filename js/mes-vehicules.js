/* Mes voitures — consultation en lecture seule du parc automobile du client */
(function () {
  "use strict";
  const UI = window.SabilUI;
  const Data = window.SabilData;
  const Auth = window.SabilAuth;
  let vehicles = [];
  let detailId = "";

  function statusBadge(status) { return UI.statusBadge(status || "—"); }

  function spec(label, value) {
    return "<div><p class='my-vehicle-card__label'>" + UI.esc(label) + "</p><p class='my-vehicle-card__value'>" + UI.esc(value == null || value === "" ? "—" : value) + "</p></div>";
  }
  function detailItem(label, value) {
    return "<div><p class='my-vehicle-detail-label'>" + UI.esc(label) + "</p><p class='my-vehicle-detail-value'>" + UI.esc(value == null || value === "" ? "—" : value) + "</p></div>";
  }
  function vehicleTitle(vehicle) { return (vehicle.marque + " " + vehicle.modele).trim(); }

  function renderSummary() {
    const box = document.getElementById("my-vehicles-summary");
    if (!box) return;
    const assured = vehicles.filter(function (vehicle) { return vehicle.statut === "Assuré"; }).length;
    const value = vehicles.reduce(function (sum, vehicle) { return sum + (Number(vehicle.valeur_actuelle) || 0); }, 0);
    box.hidden = false;
    box.innerHTML =
      "<article class='stat-card'><p class='stat-label'>Véhicules</p><p class='stat-value'>" + vehicles.length + "</p><p class='stat-note'>Rattachés à votre compte</p></article>" +
      "<article class='stat-card'><p class='stat-label'>Véhicules assurés</p><p class='stat-value'>" + assured + "</p><p class='stat-note'>" + (vehicles.length === assured ? "Tous vos véhicules sont couverts" : (vehicles.length - assured) + " à régulariser auprès de l'agence") + "</p></article>" +
      "<article class='stat-card'><p class='stat-label'>Valeur du parc</p><p class='stat-value text-[22px]'>" + UI.formatMAD(value) + "</p><p class='stat-note'>Valeur actuelle déclarée</p></article>";
  }

  function render() {
    const grid = document.getElementById("my-vehicles-grid");
    const count = document.getElementById("my-vehicles-count");
    if (count) count.textContent = vehicles.length + (vehicles.length === 1 ? " véhicule" : " véhicules");
    if (!grid) return;
    if (!vehicles.length) {
      grid.innerHTML = "<div class='my-vehicles-empty'><span class='empty-state__icon'>" + UI.icon("vehicules", "h-4 w-4") + "</span><h3>Aucune voiture pour le moment</h3><p>Votre conseiller n'a pas encore rattaché de véhicule à votre compte. Contactez l'agence de Berrechid pour toute question.</p><a class='btn-outline mt-4 inline-flex' href='polices.html'>Voir mes contrats</a></div>";
      grid.style.gridTemplateColumns = "1fr";
      return;
    }
    grid.style.gridTemplateColumns = "";
    renderSummary();
    grid.innerHTML = vehicles.map(function (vehicle) {
      return "<article class='my-vehicle-card'>" +
        "<div class='my-vehicle-card__head'>" +
          "<span class='my-vehicle-card__icon'>" + UI.icon("vehicules", "h-[18px] w-[18px]") + "</span>" +
          "<div class='my-vehicle-card__identity'><h3 class='my-vehicle-card__title'>" + UI.esc(vehicleTitle(vehicle)) + "</h3><span class='my-vehicle-card__plate'>" + UI.esc(vehicle.immatriculation) + "</span></div>" +
          statusBadge(vehicle.statut) +
        "</div>" +
        "<div class='my-vehicle-card__specs'>" +
          spec("Mise en circulation", UI.formatDate(vehicle.date_mise_circulation)) +
          spec("Carburant", vehicle.carburant) +
          spec("Puissance", vehicle.puissance_fiscale + " CV") +
          spec("Usage", vehicle.usage) +
        "</div>" +
        "<div class='my-vehicle-card__actions'>" +
          "<button type='button' class='btn-soft' data-vehicle-action='view' data-id='" + UI.esc(vehicle.id) + "'>" + UI.icon("eye", "h-3.5 w-3.5") + " Voir les détails</button>" +
          "<button type='button' class='icon-action' data-vehicle-action='print' data-id='" + UI.esc(vehicle.id) + "' aria-label='Imprimer la fiche de " + UI.esc(vehicle.immatriculation) + "' title='Imprimer la fiche'>" + UI.icon("printer", "h-4 w-4") + "</button>" +
        "</div>" +
      "</article>";
    }).join("");
  }

  function showDetail(id) {
    const vehicle = vehicles.find(function (item) { return item.id === id; });
    if (!vehicle) return;
    detailId = id;
    const title = document.getElementById("my-vehicle-title");
    if (title) title.textContent = vehicleTitle(vehicle);
    const drivers = Array.isArray(vehicle.conducteurs) ? vehicle.conducteurs : [];
    const driverRows = drivers.length ? drivers.map(function (driver) {
      return "<div class='driver-row'><strong>" + UI.esc(driver.nom || "—") + "</strong><span>Permis " + UI.esc(driver.numero_permis || "—") + (driver.date_permis ? " · " + UI.esc(UI.formatDate(driver.date_permis)) : "") + "</span></div>";
    }).join("") : "<p class='text-[12px] text-gris'>Aucun conducteur déclaré pour ce véhicule.</p>";
    const body = document.getElementById("my-vehicle-body");
    if (!body) return;
    body.innerHTML =
      "<div class='flex flex-wrap items-center justify-between gap-3 border-b border-bordure pb-4'>" +
        "<div class='flex items-center gap-3'><span class='my-vehicle-card__icon' style='width:46px;height:46px'>" + UI.icon("vehicules", "h-5 w-5") + "</span><div><p class='font-mono text-[10px] uppercase tracking-[.08em] text-gris'>" + UI.esc(vehicle.immatriculation) + "</p><p class='mt-0.5 text-[15px] font-semibold'>" + UI.esc(vehicleTitle(vehicle)) + "</p></div></div>" +
        statusBadge(vehicle.statut) +
      "</div>" +
      "<div class='my-vehicle-detail-grid mt-4'>" +
        detailItem("Date de mise en circulation", UI.formatDate(vehicle.date_mise_circulation)) +
        detailItem("Carburant", vehicle.carburant) +
        detailItem("Puissance fiscale", vehicle.puissance_fiscale + " CV") +
        detailItem("Nombre de places", String(vehicle.nombre_places || "—")) +
        detailItem("Usage", vehicle.usage) +
        detailItem("N° de châssis", vehicle.num_chassis) +
        detailItem("Valeur à neuf", UI.formatMAD(vehicle.valeur_neuf)) +
        detailItem("Valeur actuelle", UI.formatMAD(vehicle.valeur_actuelle)) +
      "</div>" +
      "<div class='mt-5 border-t border-bordure pt-4'><div class='mb-2 flex items-center justify-between gap-3'><p class='font-mono text-[10px] uppercase tracking-[.1em] text-gris'>Conducteurs habituels</p><span class='font-mono text-[10px] text-gris'>" + drivers.length + "</span></div><div class='driver-list'>" + driverRows + "</div></div>";
    UI.openDialog("my-vehicle-dialog");
  }

  function printVehicle(id) {
    const vehicle = vehicles.find(function (item) { return item.id === id; });
    if (vehicle) UI.printFicheVehicule(vehicle);
  }

  document.addEventListener("DOMContentLoaded", function () {
    if (!window.SabilLayout || !SabilLayout.boot("mes-vehicules")) return;
    const clientId = Auth.getClientId();
    vehicles = clientId ? Data.getVehiculesByClient(clientId) : [];
    render();
    const grid = document.getElementById("my-vehicles-grid");
    if (grid) {
      grid.addEventListener("click", function (event) {
        const button = event.target.closest("[data-vehicle-action]");
        if (!button) return;
        const id = button.getAttribute("data-id");
        if (button.getAttribute("data-vehicle-action") === "view") showDetail(id);
        else printVehicle(id);
      });
    }
    const printButton = document.getElementById("print-my-vehicle");
    if (printButton) printButton.addEventListener("click", function () { printVehicle(detailId); });
  });
})();
