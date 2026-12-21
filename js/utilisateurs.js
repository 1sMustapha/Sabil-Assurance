/* إدارة الحسابات: الأدوار، الوكالات، تعطيل الوصول والحماية من تعديل الحساب الحالي */
document.addEventListener("DOMContentLoaded", function () {
  if (!window.SabilLayout || !SabilLayout.boot("utilisateurs")) return;
  const UI = window.SabilUI;
  const Data = window.SabilData;
  const Auth = window.SabilAuth;
  const current = Auth.getUser();
  const form = document.getElementById("user-form");
  const body = document.getElementById("users-body");
  const search = document.getElementById("user-search");
  const roleFilter = document.getElementById("user-role-filter");
  const statusFilter = document.getElementById("user-status-filter");
  const count = document.getElementById("users-count");
  const roleSelect = document.getElementById("user-role");
  const agencySelect = document.getElementById("user-agency");
  const clientWrap = document.getElementById("user-client-wrap");
  const clientSelect = document.getElementById("user-client");
  const statusSelect = document.getElementById("user-status");
  const passwordInput = document.getElementById("user-password");
  const confirmInput = document.getElementById("user-confirm");
  const selfNote = document.getElementById("user-self-note");
  const statusDialog = document.getElementById("user-status-dialog");
  let users = [];
  let statusTarget = null;
const bulk = UI.createBulk({ table: body.closest("table"), toolbar: document.getElementById("user-bulk"), singular: "compte", labelPlural: "comptes", lockIds: function () { return current ? [current.id] : []; }, lockMessage: "Vous ne pouvez pas supprimer votre propre compte.", onDelete: deleteUsers });

  function normalize(value) {
    return String(value || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  }
  function roleBadge(role) {
    const label = window.SabilConfig.getRoleLabel(role);
    const classes = role === "administrateur" ? "border-bordurebleue bg-cartebleue text-action" : role === "agent" ? "border-vertfond bg-vertfond text-vert" : role === "gestionnaire" ? "border-ambrefond bg-ambrefond text-ambre" : "border-bordure bg-creme text-gris";
    return "<span class='inline-flex items-center rounded-full border px-2 py-0.5 font-mono text-[9px] uppercase tracking-[.06em] " + classes + "'>" + UI.esc(label) + "</span>";
  }
  function actionButton(action, id, label, iconName) {
    return "<button type='button' class='icon-action' data-user-action='" + action + "' data-id='" + UI.esc(id) + "' aria-label='" + UI.esc(label) + "' title='" + UI.esc(label) + "'>" + UI.icon(iconName) + "</button>";
  }

  function render() {
    const term = normalize(search.value.trim());
    const role = roleFilter.value;
    const state = statusFilter.value;
    const filtered = users.filter(function (user) {
      const haystack = normalize([user.nom_complet, user.email, user.telephone, user.agence, user.id, user.client_id].join(" "));
      return (!term || haystack.indexOf(term) !== -1) && (!role || user.role === role) && (!state || user.statut === state);
    });
    count.textContent = users.length + (users.length > 1 ? " comptes" : " compte");
    if (!filtered.length) {
      body.innerHTML = "<tr><td colspan='9'><div class='empty-state'><span class='empty-state__icon'>" + UI.icon("utilisateurs", "h-4 w-4") + "</span><h3>Aucun utilisateur trouvé</h3><p>Modifiez la recherche ou les filtres.</p></div></td></tr>";
bulk.sync();
      return;
    }
    body.innerHTML = filtered.map(function (user) {
      const self = current && current.id === user.id;
      return "<tr data-row-id='" + UI.esc(user.id) + "'>" +
        "<td><div class='flex items-center gap-2.5'><span class='avatar' style='width:32px;height:32px'>" + (user.avatar ? "<img src='" + UI.esc(user.avatar) + "' alt=''>" : UI.esc(UI.initials(user.nom_complet))) + "</span><div class='min-w-0'><p class='cell-strong flex items-center gap-1.5'>" + UI.esc(user.nom_complet) + (self ? "<span class='rounded-full bg-creme px-1.5 py-0.5 font-mono text-[8px] uppercase tracking-[.05em] text-gris'>Vous</span>" : "") + "</p><p class='mt-0.5 truncate font-mono text-[10px] text-gris'>" + UI.esc(user.email) + "</p></div></div></td>" +
        "<td>" + roleBadge(user.role) + (user.client_id ? "<span class='mt-1 block font-mono text-[9px] text-gris'>" + UI.esc(user.client_id) + "</span>" : "") + "</td>" +
        "<td><span class='text-[12px]'>" + UI.esc(user.agence || "—") + "</span></td>" +
        "<td class='cell-mono'>" + UI.esc(user.telephone || "—") + "</td>" +
        "<td class='cell-mono'>" + (user.dernier_acces && user.dernier_acces !== "Jamais" ? UI.formatDateTime(user.dernier_acces) : "Jamais") + "</td>" +
        "<td class='cell-mono'>" + UI.formatDate(user.cree_le) + "</td>" +
        "<td>" + UI.statusBadge(user.statut) + "</td>" +
        "<td><div class='flex justify-end gap-0.5'>" + actionButton("edit", user.id, "Modifier le compte de " + user.nom_complet, "edit") + (self ? "" : actionButton("toggle", user.id, (user.statut === "Actif" ? "Désactiver" : "Réactiver") + " le compte de " + user.nom_complet, "key") + actionButton("delete", user.id, "Supprimer le compte de " + user.nom_complet, "trash")) + "</div></td>" +
      "</tr>";
    }).join("");
bulk.sync();
  }

  function fillSelects() {
    agencySelect.innerHTML = "<option value=''>Sélectionner une agence</option>" + Data.getAgences().map(function (agency) { return UI.option(agency, agency); }).join("");
    clientSelect.innerHTML = "<option value=''>Sélectionner un client</option>" + Data.getClients().map(function (client) { return UI.option(client.id, client.nom_complet + " — " + client.numero_client); }).join("");
  }

  function syncClientField() {
    const isClientRole = roleSelect.value === "client";
    clientWrap.hidden = !isClientRole;
    clientSelect.required = isClientRole;
    if (!isClientRole) clientSelect.value = "";
  }

  function setPasswordMode(editing) {
    passwordInput.required = !editing;
    confirmInput.required = !editing;
    passwordInput.value = "";
    confirmInput.value = "";
    document.getElementById("user-password-label").textContent = editing ? "Nouveau mot de passe" : "Mot de passe provisoire *";
    document.getElementById("user-password-hint").textContent = editing ? "Laisser vide pour conserver le mot de passe actuel." : "Au moins 8 caractères.";
  }

  function openNewUser() {
    form.reset();
    UI.clearValidation(form);
    document.getElementById("user-id").value = "";
    document.getElementById("user-dialog-kicker").textContent = "Nouveau compte";
    document.getElementById("user-dialog-title").textContent = "Créer un utilisateur";
    roleSelect.disabled = false;
    statusSelect.disabled = false;
    selfNote.classList.add("hidden");
    statusSelect.value = "Actif";
    setPasswordMode(false);
    syncClientField();
    UI.openDialog("user-dialog");
  }

  function openEditUser(id) {
    const user = users.find(function (item) { return item.id === id; });
    if (!user) return;
    form.reset();
    UI.clearValidation(form);
    document.getElementById("user-id").value = user.id;
    document.getElementById("user-name").value = user.nom_complet || "";
    document.getElementById("user-email").value = user.email || "";
    document.getElementById("user-phone").value = user.telephone || "";
    roleSelect.value = user.role || "";
    agencySelect.value = user.agence || "";
    statusSelect.value = user.statut || "Actif";
    clientSelect.value = user.client_id || "";
    const self = current && current.id === user.id;
    roleSelect.disabled = !!self;
    statusSelect.disabled = !!self;
    selfNote.classList.toggle("hidden", !self);
    document.getElementById("user-dialog-kicker").textContent = self ? "Mon compte" : "Modification du compte";
    document.getElementById("user-dialog-title").textContent = self ? "Modifier mon profil" : "Modifier l'utilisateur";
    setPasswordMode(true);
    syncClientField();
    UI.openDialog("user-dialog");
  }

  function openStatusDialog(id) {
    const user = users.find(function (item) { return item.id === id; });
    if (!user || (current && current.id === user.id)) return;
    statusTarget = user;
    const activating = user.statut !== "Actif";
    document.getElementById("user-status-title").textContent = activating ? "Réactiver le compte" : "Désactiver le compte";
    document.getElementById("user-status-message").textContent = activating ? "Le compte de " + user.nom_complet + " pourra de nouveau se connecter et accéder aux pages autorisées par son rôle." : "Le compte de " + user.nom_complet + " ne pourra plus se connecter. Les données existantes restent conservées et le compte pourra être réactivé.";
    document.querySelector("#confirm-user-status .btn-skew__label").textContent = activating ? "Réactiver" : "Désactiver";
    UI.openDialog(statusDialog);
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    if (!UI.validate(form)) return;
    const editingId = document.getElementById("user-id").value;
    const password = passwordInput.value;
    const confirmation = confirmInput.value;
    if (password && password.length < 8) { UI.setFieldError(passwordInput, "Le mot de passe doit contenir au moins 8 caractères."); passwordInput.focus(); return; }
    if (password !== confirmation) { UI.setFieldError(confirmInput, "Les deux mots de passe ne correspondent pas."); confirmInput.focus(); return; }
    if (!editingId && !password) { UI.setFieldError(passwordInput, "Veuillez définir un mot de passe provisoire."); passwordInput.focus(); return; }
    if (roleSelect.value === "client" && !clientSelect.value) { UI.setFieldError(clientSelect, "Veuillez associer un dossier client à ce compte."); clientSelect.focus(); return; }
    const payload = {};
    new FormData(form).forEach(function (value, key) { if (typeof value === "string") payload[key] = value.trim(); });
    if (!payload.id) delete payload.id;
    if (password) payload.mot_de_passe = password; else delete payload.mot_de_passe;
    if (roleSelect.value !== "client") delete payload.client_id;
    try {
      const saved = Data.saveUtilisateur(payload);
      users = Data.getUtilisateurs();
      render();
      UI.closeDialog("user-dialog");
      UI.toast(editingId ? "Le compte de " + saved.nom_complet + " a été mis à jour." : "Le compte de " + saved.nom_complet + " a été créé.", "success");
    } catch (error) {
      UI.formMessage(form, error.message || "Impossible d'enregistrer ce compte.");
    }
  });

  document.getElementById("open-user-dialog").addEventListener("click", openNewUser);
  search.addEventListener("input", UI.debounce(render, 160));
  roleFilter.addEventListener("change", render);
  statusFilter.addEventListener("change", render);
  roleSelect.addEventListener("change", syncClientField);

  body.addEventListener("click", function (event) {
    const button = event.target.closest("[data-user-action]");
    if (!button) return;
    if (button.getAttribute("data-user-action") === "edit") openEditUser(button.getAttribute("data-id"));
    if (button.getAttribute("data-user-action") === "toggle") openStatusDialog(button.getAttribute("data-id"));
if (button.getAttribute("data-user-action") === "delete") deleteUsers([button.getAttribute("data-id")]);
  });

  document.getElementById("confirm-user-status").addEventListener("click", function () {
    if (!statusTarget) return;
    try {
      const updated = Data.toggleUtilisateur(statusTarget.id);
      UI.closeDialog(statusDialog);
      users = Data.getUtilisateurs();
      render();
      UI.toast("Le compte de " + updated.nom_complet + " est désormais " + (updated.statut === "Actif" ? "actif" : "inactif") + ".", "success");
      statusTarget = null;
    } catch (error) {
      UI.toast(error.message || "Impossible de modifier ce compte.", "error");
    }
  });

  async function deleteUsers(ids) {
if (!ids.length) return;
const labels = ids.map(function (id) {
const user = users.find(function (item) { return item.id === id; });
return user ? user.nom_complet : id;
});
const ok = await UI.confirmAction({ title: "Supprimer un compte", message: "Supprimer définitivement " + (ids.length > 1 ? "les comptes de " : "le compte de ") + labels.join(", ") + " ? Les clients associés seront conservés mais ne pourront plus se connecter.", confirmLabel: "Supprimer", tone: "danger" });
if (!ok) return;
let done = 0;
let error = null;
ids.forEach(function (id) { try { Data.deleteUtilisateur(id); done++; } catch (err) { error = err; } });
users = Data.getUtilisateurs();
render();
if (error) UI.toast(error.message || "Suppression impossible.", "error");
if (done) UI.toast(done + (done > 1 ? " comptes supprimés." : " compte supprimé."), "success");
}

UI.bindDialogs();
  UI.bindForm(form);
  loadUsers();

  function loadUsers() {
    users = Data.getUtilisateurs();
    fillSelects();
    render();
  }

  const params = new URLSearchParams(window.location.search);
  if (params.get("action") === "nouveau") window.setTimeout(openNewUser, 180);
});
