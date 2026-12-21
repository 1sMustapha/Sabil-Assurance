/* إدارة قائمة العملاء: البحث، الفلترة، التسجيل والعرض والطباعة */
document.addEventListener("DOMContentLoaded", function () {
  if (!window.SabilLayout || !SabilLayout.boot("clients")) return;
  const UI = window.SabilUI;
  const Data = window.SabilData;
  const CFG = window.SabilConfig;
  const form = document.getElementById("client-form");
  const body = document.getElementById("clients-body");
  const search = document.getElementById("client-search");
  const agencyFilter = document.getElementById("client-agency-filter");
  const statusFilter = document.getElementById("client-status-filter");
  const count = document.getElementById("clients-count");
  const detailDialog = document.getElementById("client-detail-dialog");
  const currentUser = window.SabilAuth.getUser();
  const canManageRequests = currentUser && currentUser.role === "administrateur";
  const requestsSection = document.getElementById("registration-requests");
  const requestsList = document.getElementById("registration-requests-list");
  const requestsCount = document.getElementById("registration-requests-count");
  let clients = [];
  let registrationRequests = [];
  let detailId = null;
const bulk = UI.createBulk({ table: body.closest("table"), toolbar: document.getElementById("client-bulk"), singular: "client", labelPlural: "clients", onDelete: deleteClients });

  function normalize(value) {
    return String(value || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  }
  function formatPhone(value) {
    const digits = String(value || "").replace(/\D/g, "");
    return digits.length === 10 ? digits.replace(/(\d{2})(?=\d)/g, "$1 ") : value;
  }

  function fillAgencies() {
    const agencies = Data.getAgences();
    agencies.forEach(function (agency) {
      const option = document.createElement("option");
      option.value = agency;
      option.textContent = agency;
      agencyFilter.appendChild(option);
      const formOption = option.cloneNode(true);
      document.getElementById("client-agence").appendChild(formOption);
    });
  }

  function avatarMarkup(client, size) {
    const photo = client.compte && client.compte.avatar;
    const style = size ? " style='width:" + size + "px;height:" + size + "px;font-size:" + Math.round(size * 0.3) + "px'" : "";
    return "<span class='avatar'" + style + " aria-hidden='true'>" + (photo ? "<img src='" + UI.esc(photo) + "' alt=''>" : UI.esc(UI.initials(client.nom_complet))) + "</span>";
  }
  function accountBlock(client) {
    const account = client.compte;
    if (!account) {
      return "<section class='client-account client-account--empty' aria-label='Compte en ligne'><p class='client-account__kicker'>Compte en ligne</p><p class='client-account__empty'>Aucun compte en ligne n'est rattaché à ce dossier client.</p><p class='client-account__hint'>Les comptes clients se créent et se gèrent depuis la page Utilisateurs.</p></section>";
    }
    const prefs = account.preferences || {};
    const rows = [
      ["Identifiant", account.id],
      ["Rôle", CFG.getRoleLabel(account.role)],
      ["Téléphone", formatPhone(account.telephone) || "—"],
      ["Agence", account.agence || "—"],
      ["Double authentification", prefs.twoFactor ? "Activée" : "Désactivée"],
      ["Dernier accès", account.dernier_acces ? UI.formatDateTime(account.dernier_acces) : "Jamais"],
      ["Compte créé le", UI.formatDate(account.cree_le)]
    ].map(function (pair) {
      return "<div><p class='client-account__label'>" + UI.esc(pair[0]) + "</p><p class='client-account__value'>" + UI.esc(pair[1]) + "</p></div>";
    }).join("");
    return "<section class='client-account' aria-label='Compte en ligne'>" +
      "<div class='client-account__head'>" + avatarMarkup(client, 46) +
        "<div class='client-account__identity'><p class='client-account__kicker'>Compte en ligne</p><p class='client-account__name'>" + UI.esc(account.nom_complet) + "</p><p class='client-account__mail'>" + UI.esc(account.email || "—") + "</p></div>" +
        UI.statusBadge(account.statut) +
      "</div>" +
      "<div class='client-account__grid'>" + rows + "</div>" +
    "</section>";
  }
  function actionButton(action, id, label, iconName, danger) {
    return "<button type='button' class='icon-action" + (danger ? " icon-action--danger" : "") + "' data-client-action='" + action + "' data-id='" + UI.esc(id) + "' aria-label='" + UI.esc(label) + "' title='" + UI.esc(label) + "'>" + UI.icon(iconName) + "</button>";
  }

  function render() {
    const term = normalize(search.value.trim());
    const agency = agencyFilter.value;
    const status = statusFilter.value;
    const filtered = clients.filter(function (client) {
      const haystack = normalize([client.nom_complet, client.cin_passeport, client.telephone_mobile, client.email, client.ville].join(" "));
      return (!term || haystack.indexOf(term) !== -1) && (!agency || client.agence === agency) && (!status || client.statut === status);
    });
    count.textContent = clients.length + (clients.length > 1 ? " clients" : " client");
    if (!filtered.length) {
      body.innerHTML = "<tr><td colspan='9'><div class='empty-state'><span class='empty-state__icon'>" + UI.icon("clients", "h-4 w-4") + "</span><h3>Aucun client trouvé</h3><p>Modifiez vos critères de recherche ou enregistrez un nouveau souscripteur.</p></div></td></tr>";
bulk.sync();
      return;
    }
    body.innerHTML = filtered.map(function (client) {
      return "<tr data-row-id='" + UI.esc(client.id) + "'>" +
        "<td><div class='flex items-center gap-2.5'>" + avatarMarkup(client) + "<div class='min-w-0'><button type='button' class='block max-w-[190px] truncate text-left text-[13px] font-semibold hover:underline' data-client-action='view' data-id='" + UI.esc(client.id) + "'>" + UI.esc(client.nom_complet) + "</button><span class='mt-0.5 block max-w-[190px] truncate text-[11px] text-gris'>" + UI.esc(client.email) + "</span></div></div></td>" +
        "<td class='cell-mono'>" + UI.esc(client.cin_passeport) + "</td>" +
        "<td><span class='block'>" + UI.esc(formatPhone(client.telephone_mobile)) + "</span><span class='mt-0.5 block truncate text-[11px] text-gris'>" + UI.esc(client.email) + "</span></td>" +
        "<td>" + UI.esc(client.ville) + "</td>" +
        "<td><span class='font-mono text-[11px]'>" + client.nombre_vehicules + "</span></td>" +
        "<td class='cell-mono'>" + UI.formatDate(client.date_inscription) + "</td>" +
        "<td>" + UI.statusBadge(client.statut) + "</td>" +
        "<td><div class='flex items-center justify-end gap-0.5'>" + actionButton("view", client.id, "Voir la fiche de " + client.nom_complet, "eye") + actionButton("edit", client.id, "Modifier " + client.nom_complet, "edit") + actionButton("print", client.id, "Imprimer la fiche de " + client.nom_complet, "printer") + actionButton("delete", client.id, "Supprimer " + client.nom_complet, "trash", true) + "</div></td>" +
      "</tr>";
    }).join("");
bulk.sync();
  }

  function renderRegistrationRequests() {
    if (!canManageRequests) return;
    requestsSection.hidden = false;
    registrationRequests = Data.getDemandesInscription().filter(function (request) { return request.statut === "En attente"; });
    requestsCount.textContent = registrationRequests.length + (registrationRequests.length > 1 ? " demandes en attente" : " demande en attente");
    if (!registrationRequests.length) {
      requestsList.innerHTML = "<div class='rounded-lg border border-dashed border-bordure bg-surface-2 p-4 text-[12px] text-gris'>Aucune demande d'inscription en attente. Les nouvelles demandes envoyées depuis la page de connexion apparaîtront ici.</div>";
      return;
    }
    requestsList.innerHTML = registrationRequests.map(function (request) {
      return "<article class='flex flex-col gap-3 rounded-lg border border-bordure bg-surface-2 p-3 sm:flex-row sm:items-center sm:justify-between'>" +
        "<div class='flex min-w-0 items-start gap-3'><span class='avatar' aria-hidden='true'>" + UI.esc(UI.initials(request.nom_complet)) + "</span><div class='min-w-0'>" +
        "<div class='flex flex-wrap items-center gap-2'><strong class='text-[13px]'>" + UI.esc(request.nom_complet) + "</strong>" + UI.statusBadge(request.statut) + "</div>" +
        "<p class='mt-1 truncate text-[11.5px] text-gris'>" + UI.esc(request.email) + " · " + UI.esc(formatPhone(request.telephone)) + "</p>" +
        "<p class='mt-0.5 text-[11px] text-gris'>CIN " + UI.esc(request.cin_passeport) + " · " + UI.esc(request.ville) + " · " + UI.formatDate(request.date_demande) + "</p>" +
        "</div></div>" +
        "<div class='flex shrink-0 items-center gap-2'>" +
        "<button type='button' class='btn-outline' data-request-action='refuser' data-request-id='" + UI.esc(request.id) + "'>Refuser</button>" +
        "<button type='button' class='btn-skew' data-request-action='accepter' data-request-id='" + UI.esc(request.id) + "'><span class='btn-skew__label'>Accepter</span></button>" +
        "</div></article>";
    }).join("");
  }

  async function traiterDemande(id, action) {
    const request = registrationRequests.find(function (item) { return item.id === id; });
    if (!request) return;
    const isAccept = action === "accepter";
    const ok = await UI.confirmAction({
      title: isAccept ? "Accepter la demande d'inscription" : "Refuser la demande d'inscription",
      message: (isAccept ? "Créer le compte client de " : "Refuser la demande de ") + request.nom_complet + " ?" + (isAccept ? " Un identifiant client et un accès seront créés avec les informations fournies." : ""),
      confirmLabel: isAccept ? "Accepter" : "Refuser",
      tone: isAccept ? "default" : "danger"
    });
    if (!ok) return;
    try {
      Data.traiterDemandeInscription(id, action, currentUser.nom_complet);
      clients = Data.getClients();
      render();
      renderRegistrationRequests();
      UI.toast(isAccept ? "Compte client activé pour " + request.nom_complet + "." : "Demande d'inscription refusée.", "success");
    } catch (error) {
      UI.toast(error.message || "Impossible de traiter cette demande.", "error");
    }
  }

  function showDetail(id) {
    const client = clients.find(function (item) { return item.id === id; });
    if (!client) return;
    detailId = id;
    const vehicles = Data.getVehiculesByClient(id);
    const vehicleRows = vehicles.length ? vehicles.map(function (vehicle) {
      return "<tr><td class='cell-mono'>" + UI.esc(vehicle.immatriculation) + "</td><td>" + UI.esc(vehicle.marque + " " + vehicle.modele) + "</td><td>" + UI.esc(vehicle.carburant) + "</td><td>" + UI.statusBadge(vehicle.statut) + "</td></tr>";
    }).join("") : "<tr><td colspan='4' class='text-gris'>Aucun véhicule rattaché à ce dossier.</td></tr>";
    document.getElementById("client-detail-title").textContent = client.nom_complet;
    document.getElementById("client-detail-body").innerHTML =
      "<div class='flex flex-wrap items-start justify-between gap-3 border-b border-bordure pb-4'><div class='flex items-center gap-3'>" + avatarMarkup(client, 46) + "<div><p class='text-[16px] font-semibold'>" + UI.esc(client.nom_complet) + "</p><p class='mt-1 font-mono text-[10px] uppercase tracking-[.06em] text-gris'>" + UI.esc(client.numero_demande) + " · " + UI.esc(client.agence) + "</p></div></div>" + UI.statusBadge(client.statut) + "</div>" +
      accountBlock(client) +
      "<div class='mt-4 grid gap-x-5 gap-y-3 sm:grid-cols-2 lg:grid-cols-3'>" +
      [ ["CIN / Passeport", client.cin_passeport], ["Date de naissance", UI.formatDate(client.date_naissance)], ["Profession", client.profession], ["Situation familiale", client.situation_familiale], ["Téléphone mobile", formatPhone(client.telephone_mobile)], ["Téléphone fixe", client.telephone_fixe || "—"], ["Adresse e-mail", client.email], ["Ville", client.ville], ["Code postal", client.code_postal || "—"], ["Adresse", client.adresse], ["Date d'inscription", UI.formatDate(client.date_inscription)], ["Agence", client.agence] ].map(function (pair) {
        return "<div><p class='font-mono text-[9px] uppercase tracking-[.09em] text-gris'>" + UI.esc(pair[0]) + "</p><p class='mt-1 text-[13px] font-medium leading-5'>" + UI.esc(pair[1]) + "</p></div>";
      }).join("") + "</div>" +
      "<div class='mt-6 border-t border-bordure pt-4'><div class='mb-2 flex items-center justify-between gap-3'><p class='font-mono text-[10px] uppercase tracking-[.1em] text-gris'>Véhicules assurés</p><span class='font-mono text-[10px] text-gris'>" + vehicles.length + "</span></div><div class='table-shell'><table class='data-table' style='min-width:520px'><thead><tr><th scope='col'>Immatriculation</th><th scope='col'>Véhicule</th><th scope='col'>Carburant</th><th scope='col'>Statut</th></tr></thead><tbody>" + vehicleRows + "</tbody></table></div></div>";
    UI.openDialog(detailDialog);
  }

  function openNewClient() {
    form.reset();
    UI.clearValidation(form);
    document.getElementById("client-id").value = "";
document.getElementById("client-dialog-kicker").textContent = "Nouveau souscripteur";
document.getElementById("client-dialog-title").textContent = "Enregistrer un client";
form.querySelector("button[type='submit'] .btn-skew__label").textContent = "Enregistrer le client";
document.getElementById("client-demande").value = Data.nextReference("demande");
    document.getElementById("client-inscription").value = Data.todayISO();
    UI.openDialog("client-dialog");
  }

  function openEditClient(id) {
const client = clients.find(function (item) { return item.id === id; });
if (!client) return;
form.reset();
UI.clearValidation(form);
document.getElementById("client-id").value = client.id;
document.getElementById("client-dialog-kicker").textContent = "Modification du dossier";
document.getElementById("client-dialog-title").textContent = "Modifier un client";
form.querySelector("button[type='submit'] .btn-skew__label").textContent = "Enregistrer les modifications";
const fields = { "client-prenom": "prenom", "client-nom": "nom", "client-naissance": "date_naissance", "client-cin": "cin_passeport", "client-profession": "profession", "client-famille": "situation_familiale", "client-email": "email", "client-mobile": "telephone_mobile", "client-fixe": "telephone_fixe", "client-ville": "ville", "client-adresse": "adresse", "client-codepostal": "code_postal", "client-demande": "numero_demande", "client-inscription": "date_inscription", "client-agence": "agence", "client-statut": "statut" };
Object.keys(fields).forEach(function (key) {
const field = document.getElementById(key);
if (field) field.value = client[fields[key]] || "";
});
UI.openDialog("client-dialog");
}

async function deleteClients(ids) {
if (!ids.length) return;
const names = ids.map(function (id) {
const client = clients.find(function (item) { return item.id === id; });
return client ? client.nom_complet : id;
});
const ok = await UI.confirmAction({ title: "Supprimer un client", message: "Supprimer " + (ids.length > 1 ? "les clients " : "le client ") + names.join(", ") + " ? Tous ses véhicules, devis, polices, paiements et sinistres seront également supprimés.", confirmLabel: "Supprimer", tone: "danger" });
if (!ok) return;
let done = 0;
let error = null;
ids.forEach(function (id) { try { Data.deleteClient(id); done++; } catch (err) { error = err; } });
clients = Data.getClients();
render();
if (error) UI.toast(error.message || "Suppression impossible.", "error");
if (done) UI.toast(done + (done > 1 ? " clients supprimés." : " client supprimé."), "success");
}

UI.bindDialogs();
  UI.bindForm(form);
  fillAgencies();
  clients = Data.getClients();
  render();
  renderRegistrationRequests();
  document.getElementById("client-naissance").max = Data.todayISO();

  document.getElementById("open-client-dialog").addEventListener("click", openNewClient);
  search.addEventListener("input", UI.debounce(render, 160));
  agencyFilter.addEventListener("change", render);
  statusFilter.addEventListener("change", render);

  if (canManageRequests) {
    requestsList.addEventListener("click", function (event) {
      const button = event.target.closest("[data-request-action]");
      if (!button) return;
      traiterDemande(button.getAttribute("data-request-id"), button.getAttribute("data-request-action"));
    });
  }

  body.addEventListener("click", function (event) {
    const button = event.target.closest("[data-client-action]");
    if (!button) return;
    const id = button.getAttribute("data-id");
    const action = button.getAttribute("data-client-action");
    if (action === "view") showDetail(id);
if (action === "edit") openEditClient(id);
if (action === "delete") deleteClients([id]);
    if (action === "print") {
      const client = clients.find(function (item) { return item.id === id; });
      if (client) UI.printFicheClient(client);
    }
  });

  document.getElementById("edit-client-detail").addEventListener("click", function () {
UI.closeDialog(document.getElementById("client-detail-dialog"));
openEditClient(detailId);
});

document.getElementById("print-client-detail").addEventListener("click", function () {
    const client = clients.find(function (item) { return item.id === detailId; });
    if (client) UI.printFicheClient(client);
  });

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    if (!UI.validate(form)) return;
    const payload = {};
    new FormData(form).forEach(function (value, key) { payload[key] = String(value).trim(); });
    try {
      const client = Data.saveClient(payload);
      UI.closeDialog("client-dialog");
      clients = Data.getClients();
      search.value = "";
      agencyFilter.value = "";
      statusFilter.value = "";
      render();
      UI.toast("Le client " + client.prenom + " " + client.nom + (payload.id ? " a été mis à jour." : " a été enregistré sous la référence " + client.numero_demande + "."), "success");
    } catch (error) {
      UI.formMessage(form, error.message || "Impossible d'enregistrer ce client.");
    }
  });
});
