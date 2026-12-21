/* Page Modifier mon profil : photo, coordonnées et fonction */
document.addEventListener("DOMContentLoaded", function () {
  var UI = window.SabilUI;
  var Auth = window.SabilAuth;
  var Data = window.SabilData;
  var CFG = window.SabilConfig;
  if (!window.SabilLayout || !window.SabilLayout.boot("profil")) return;

  var user = Auth.getUser();
  if (!user) return;

  var profilForm = document.getElementById("profil-form");
  var nom = document.getElementById("profil-nom");
  var fonction = document.getElementById("profil-fonction-input");
  var telephone = document.getElementById("profil-telephone");
  var agence = document.getElementById("profil-agence-input");
  var email = document.getElementById("profil-email");
  var avatar = document.getElementById("profile-avatar");
  var photoPreview = document.getElementById("photo-preview");
  var photoInput = document.getElementById("photo-input");
  var photoRemove = document.getElementById("photo-remove");
  var nameLabel = document.getElementById("profile-name");
  var roleLabel = document.getElementById("profile-role");
  var fonctionLabel = document.getElementById("profile-fonction");
  var agenceLabel = document.getElementById("profile-agence");
  var telLabel = document.getElementById("profile-telephone");
  var accesLabel = document.getElementById("profile-acces");
  var creeLabel = document.getElementById("profile-cree");
  var pendingAvatar;

  function dateFr(value) {
    if (!value) return "—";
    var parts = String(value).slice(0, 10).split("-");
    return parts.length === 3 ? parts[2] + "/" + parts[1] + "/" + parts[0] : String(value);
  }

  function initialsOf(item) { return item.initiales || UI.initials(item.nom_complet); }

  function avatarMarkup(item) {
    return item.avatar ? "<img src='" + UI.esc(item.avatar) + "' alt=''>" : UI.esc(initialsOf(item));
  }

  function paintAvatar() {
    var photo = pendingAvatar === undefined ? user.avatar : pendingAvatar;
    var markup = photo ? "<img src='" + UI.esc(photo) + "' alt=''>" : UI.esc(initialsOf(user));
    if (avatar) avatar.innerHTML = markup;
    if (photoPreview) photoPreview.innerHTML = markup;
    if (photoRemove) photoRemove.hidden = !photo;
  }

  function fill() {
    nom.value = user.nom_complet || "";
    fonction.value = user.fonction || "";
    telephone.value = user.telephone || "";
    agence.value = user.agence || "Berrechid";
    email.value = user.email || "";
    nameLabel.textContent = user.nom_complet;
    roleLabel.textContent = CFG.getRoleLabel(user.role);
    fonctionLabel.textContent = user.fonction || CFG.getRoleLabel(user.role);
    agenceLabel.textContent = user.agence || "Berrechid";
    telLabel.textContent = user.telephone || "—";
    accesLabel.textContent = dateFr(user.dernier_acces);
    creeLabel.textContent = dateFr(user.cree_le);
    pendingAvatar = undefined;
    if (photoInput) photoInput.value = "";
    paintAvatar();
  }

  function syncHeader() {
    document.querySelectorAll(".user-name").forEach(function (el) { el.textContent = user.nom_complet; });
    document.querySelectorAll(".app-header .avatar").forEach(function (el) {
      el.innerHTML = user.avatar ? "<img src='" + UI.esc(user.avatar) + "' alt=''>" : UI.esc(initialsOf(user));
    });
  }

  function resizePhoto(file) {
    var reader = new FileReader();
    reader.onload = function () {
      var image = new Image();
      image.onload = function () {
        var size = 320;
        var canvas = document.createElement("canvas");
        canvas.width = size;
        canvas.height = size;
        var context = canvas.getContext("2d");
        var side = Math.min(image.width, image.height);
        var sx = (image.width - side) / 2;
        var sy = (image.height - side) / 2;
        context.drawImage(image, sx, sy, side, side, 0, 0, size, size);
        pendingAvatar = canvas.toDataURL("image/jpeg", 0.84);
        paintAvatar();
        UI.toast("Photo prête. Cliquez sur « Enregistrer » pour l'appliquer.", "info");
      };
      image.onerror = function () { UI.toast("Cette image ne peut pas être lue.", "error"); };
      image.src = String(reader.result);
    };
    reader.onerror = function () { UI.toast("La lecture du fichier a échoué.", "error"); };
    reader.readAsDataURL(file);
  }

  fill();

  if (photoInput) {
    photoInput.addEventListener("change", function () {
      var file = photoInput.files && photoInput.files[0];
      if (!file) return;
      if (!/^image\//.test(file.type)) {
        UI.toast("Choisissez une image JPG, PNG ou WebP.", "error");
        photoInput.value = "";
        return;
      }
      if (file.size > 8 * 1024 * 1024) {
        UI.toast("L'image est trop lourde (8 Mo maximum).", "error");
        photoInput.value = "";
        return;
      }
      resizePhoto(file);
    });
  }

  if (photoRemove) {
    photoRemove.addEventListener("click", function () {
      pendingAvatar = "";
      if (photoInput) photoInput.value = "";
      paintAvatar();
      UI.toast("Photo retirée. Enregistrez pour confirmer.", "info");
    });
  }

  if (profilForm) {
    UI.bindForm(profilForm);
    profilForm.addEventListener("input", function () { UI.formMessage(profilForm, ""); });
    profilForm.addEventListener("reset", function () {
      window.setTimeout(fill, 0);
    });
    profilForm.addEventListener("submit", function (event) {
      event.preventDefault();
      UI.formMessage(profilForm, "");
      if (!UI.validate(profilForm)) return;
      try {
        var payload = {
          nom_complet: nom.value,
          fonction: fonction.value,
          telephone: telephone.value,
          email: user.email
        };
        if (pendingAvatar !== undefined) payload.avatar = pendingAvatar;
        var updated = Data.updateProfil(user.id, payload);
        user = Auth.updateSession(updated);
        fill();
        syncHeader();
        UI.toast("Votre profil a bien été mis à jour.", "success");
      } catch (error) {
        UI.formMessage(profilForm, error.message || "La mise à jour a échoué.");
      }
    });
  }
});
