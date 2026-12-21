/* لوحة القيادة: تعبئة الترحيب والمؤشرات والمواعيد حسب الدور */
document.addEventListener("DOMContentLoaded", function () {
  if (!window.SabilLayout || !SabilLayout.boot("dashboard")) return;
  const UI = window.SabilUI;
  const user = window.SabilAuth.getUser();
  const role = user.role;
  const data = window.SabilData.getDashboardData(role, user.client_id);
  const isClient = role === "client";

  const firstName = String(user.nom_complet || "").trim().split(/\s+/)[0];
  document.getElementById("dashboard-welcome").textContent = "Bienvenue, " + firstName + " !";
  document.getElementById("dashboard-role-chip").textContent = window.SabilConfig.getRoleLabel(role);
  const today = new Date();
  document.getElementById("dashboard-date").textContent = today.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric" });

  function setText(id, value) {
    const node = document.getElementById(id);
    if (node) node.textContent = value;
  }
  const clientContractsCard =
    "<article class='feature-card feature-card--blue' data-page-access='polices'>" +
      "<div class='relative z-[1] flex h-full flex-col items-start justify-between gap-5'>" +
        "<div><div class='flex flex-wrap items-center gap-3'><span class='eyebrow text-action'>Mon assurance</span><span class='badge-new text-action'>Mes contrats</span></div>" +
        "<h3 class='feature-card__title'>Mes contrats</h3>" +
        "<p class='feature-card__text'>Consultez vos contrats actifs, vérifiez vos garanties et imprimez votre attestation d'assurance.</p></div>" +
        "<a class='btn-skew' href='polices.html' aria-label='Voir mes contrats'><span class='btn-skew__label'>Voir mes contrats</span><span class='btn-skew__arrow'><svg xmlns='http://www.w3.org/2000/svg' width='17' height='17' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round' aria-hidden='true'><path d='M5 12h14M13 6l6 6-6 6'/></svg></span></a>" +
      "</div>" +
      "<div class='preview-panel relative z-[1]' aria-hidden='true'>" +
        "<div class='preview-head'><span class='preview-title'>Mes contrats</span><span class='preview-dots'><i></i><i></i><i></i></span></div>" +
        "<p class='preview-label'>Contrat actif</p>" +
        "<div class='preview-select'><span>Assurance auto — Tous risques</span><svg xmlns='http://www.w3.org/2000/svg' width='10' height='10' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' aria-hidden='true'><path d='m6 9 6 6 6-6'/></svg></div>" +
        "<div class='space-y-2'><div class='skeleton-row'><span class='skeleton skeleton--dark' style='width:38%'></span><span class='skeleton' style='width:18%'></span></div><div class='skeleton-row'><span class='skeleton' style='width:52%'></span><span class='skeleton' style='width:14%'></span></div><div class='skeleton-row'><span class='skeleton' style='width:44%'></span><span class='skeleton' style='width:22%'></span></div></div>" +
        "<div class='preview-footer'><span class='preview-label' style='margin:0'>Attestation disponible</span><span class='preview-mini-btn preview-mini-btn--blue'>Voir</span></div>" +
      "</div>" +
    "</article>";

  if (isClient) {
    document.title = "Mon tableau de bord — Sabil Assurance";
    setText("dashboard-subtitle", "Retrouvez vos contrats, vos échéances et l'avancement de vos sinistres au même endroit.");
    setText("actions-title", "Mes démarches");
    setText("actions-sub", "Consultez vos contrats et déclarez un sinistre en quelques clics.");
    setText("kpi-sub", "Votre couverture et vos dossiers, mis à jour en temps réel.");
    setText("stages-title", "Mes sinistres par étape");
    setText("stages-sub", "Suivez l'avancement de vos propres dossiers.");
    setText("stages-link", "Voir mes sinistres");
    setText("deadlines-title", "Mes prochaines échéances");
    setText("deadlines-sub", "Anticipez le renouvellement de vos contrats.");
  }

  const features = document.getElementById("dashboard-features");
  features.querySelectorAll("[data-page-access]").forEach(function (card) {
    if (!window.SabilAccess.can(role, card.getAttribute("data-page-access"))) card.remove();
  });
  if (isClient) features.insertAdjacentHTML("afterbegin", clientContractsCard);
  const visibleCards = features.querySelectorAll(".feature-card").length;
  if (visibleCards === 1) { features.classList.remove("lg:grid-cols-2"); features.classList.add("lg:grid-cols-1"); }
  document.getElementById("actions-count").textContent = visibleCards + (visibleCards > 1 ? " services" : " service");

  document.getElementById("kpi-policies").textContent = UI.formatNumber(data.stats.polices_actives);
  document.getElementById("kpi-prime").textContent = UI.formatMAD(data.stats.primes_encaissees);
  document.getElementById("kpi-claims").textContent = UI.formatNumber(data.stats.sinistres_ouverts);
  if (isClient) {
    const nextDeadline = data.echeances[0];
    document.getElementById("kpi-policies-label").textContent = "Mes contrats actifs";
    document.getElementById("kpi-prime-label").textContent = "Mes primes réglées";
    document.getElementById("kpi-claims-label").textContent = "Mes sinistres ouverts";
    document.getElementById("kpi-quotes-label").textContent = "Prochaine échéance";
    document.getElementById("kpi-quotes").textContent = nextDeadline ? UI.formatDate(nextDeadline.date_fin) : "—";
    document.getElementById("kpi-quotes-note").textContent = nextDeadline ? "Dans les 60 prochains jours" : "Aucune échéance proche";
    document.getElementById("kpi-policies-note").textContent = data.stats.polices_actives ? "En cours de couverture" : "Aucun contrat actif";
    document.getElementById("kpi-prime-note").textContent = data.stats.primes_encaissees ? "Paiements enregistrés" : "Aucun paiement";
    document.getElementById("kpi-claims-note").textContent = data.stats.sinistres_ouverts ? "Dossiers à suivre" : "Aucun dossier ouvert";
  } else {
    document.getElementById("kpi-quotes").textContent = UI.formatNumber(data.stats.devis_en_attente);
  }

  const stageBox = document.getElementById("claims-stages");
  const maxCount = Math.max.apply(null, data.stages.map(function (stage) { return stage.count; }).concat([1]));
  const tones = { "Réception": "coral", "Pièces vérifiées": "amber", "Expertise": "blue", "Clôturé": "green" };
  if (isClient && !data.total_sinistres) {
    stageBox.innerHTML = "<div class='empty-state'><span class='empty-state__icon'>" + UI.icon("sinistres", "h-4 w-4") + "</span><h3>Aucun dossier en cours</h3><p>Vos éventuelles déclarations apparaîtront ici avec leur étape de traitement.</p></div>";
  } else {
    stageBox.innerHTML = data.stages.map(function (stage) {
      const pct = stage.count ? Math.max(6, Math.round((stage.count / maxCount) * 100)) : 0;
      const tone = tones[stage.etape] || "blue";
      return "<div class='stage-row'><span class='stage-name'>" + UI.esc(stage.etape) + "</span><div class='bar-track' role='img' aria-label='" + UI.esc(stage.etape + " : " + stage.count + " dossier(s)") + "'><span class='bar-fill bar-fill--" + tone + "' style='width:" + pct + "%'></span></div><span class='stage-count'>" + stage.count + "</span></div>";
    }).join("");
  }
  document.getElementById("claims-total").textContent = data.total_sinistres + (data.total_sinistres > 1 ? " dossiers" : " dossier");

  const list = document.getElementById("deadlines-list");
  if (!data.echeances.length) {
    const emptyText = isClient ? "Aucun de vos contrats actifs n'arrive à terme dans les 60 prochains jours." : "Aucune police active n'arrive à terme dans les 60 prochains jours.";
    list.innerHTML = "<div class='empty-state'><span class='empty-state__icon'>" + UI.icon("calendar", "h-4 w-4") + "</span><h3>Aucune échéance proche</h3><p>" + UI.esc(emptyText) + "</p></div>";
  } else {
    list.innerHTML = data.echeances.map(function (police) {
      const title = isClient ? "Contrat " + police.numero_police : police.client_nom;
      const meta = isClient ? police.immatriculation + " · " + UI.formatDate(police.date_fin) : police.numero_police + " · " + UI.formatDate(police.date_fin);
      return "<a class='flex items-center justify-between gap-4 py-3 transition hover:bg-creme/60' href='polices.html' aria-label='Voir le contrat " + UI.esc(police.numero_police) + "'>" +
        "<span class='min-w-0'><span class='block truncate text-[13px] font-semibold'>" + UI.esc(title) + "</span><span class='mt-1 block font-mono text-[10px] uppercase tracking-[.05em] text-gris'>" + UI.esc(meta) + "</span></span>" +
        "<span class='shrink-0 text-right'><span class='block font-mono text-[12px] font-bold'>" + police.jours_restants + " j</span><span class='mt-0.5 block font-mono text-[9px] uppercase tracking-[.06em] text-gris'>restants</span></span>" +
        "</a>";
    }).join("");
  }
});