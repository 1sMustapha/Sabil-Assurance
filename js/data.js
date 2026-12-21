/* طبقة البيانات الوهمية: لاحقاً تُستبدل هذه الدوال بنداءات fetch إلى PHP */
window.SabilData = (function () {
  "use strict";
  const CFG = window.SabilConfig;
  const DB_KEY = CFG.storage.db;
  let memoryDb = null;

  /* Une seule agence : Berrechid (les données historiques y sont rattachées) */
  const AGENCES = ["Berrechid"];

  const GARANTIES_CATALOGUE = [
    { code: "rc", libelle: "Responsabilité civile", plafond: "50 000 000 MAD", franchise: "Néant", franchise_montant: 0, prime: 1850, obligatoire: true },
    { code: "dta", libelle: "Dommages tous accidents", plafond: "Valeur vénale", franchise: "2 500 MAD", franchise_montant: 2500, prime: 2450, obligatoire: false },
    { code: "vol", libelle: "Vol", plafond: "Valeur vénale", franchise: "3 000 MAD", franchise_montant: 3000, prime: 980, obligatoire: false },
    { code: "incendie", libelle: "Incendie", plafond: "Valeur vénale", franchise: "2 000 MAD", franchise_montant: 2000, prime: 420, obligatoire: false },
    { code: "bris", libelle: "Bris de glaces", plafond: "Réel", franchise: "500 MAD", franchise_montant: 500, prime: 350, obligatoire: false },
    { code: "defense", libelle: "Défense & recours", plafond: "50 000 MAD", franchise: "Néant", franchise_montant: 0, prime: 180, obligatoire: false },
    { code: "assistance", libelle: "Assistance 24h/24", plafond: "Incluse", franchise: "Néant", franchise_montant: 0, prime: 220, obligatoire: false }
  ];

  function catalogueGaranties(primeOverrides) {
    return GARANTIES_CATALOGUE.map(function (g) {
      return Object.assign({}, g, { prime: primeOverrides && primeOverrides[g.code] != null ? primeOverrides[g.code] : g.prime, souscrite: true });
    });
  }

  /* بيانات أولية متناسقة عبر المسار: عميل ← مركبة ← عرض ← وثيقة ← أداء ← حادث */
  function seedData() {
    const clients = [
      { id: "CLI-001", numero_demande: "DEM-2025-00018", numero_client: "CLI-2025-00018", agence: "Berrechid", nom: "El Fassi", prenom: "Amina", cin_passeport: "AB123456", date_naissance: "1988-03-12", adresse: "24, rue Ibn Batouta, Maârif", ville: "Casablanca", code_postal: "20330", telephone_mobile: "0612345678", email: "amina.elfassi@example.ma", profession: "Architecte", situation_familiale: "Marié(e)", date_inscription: "2025-09-18", statut: "Actif", utilisateur_id: "USR-004" },
      { id: "CLI-002", numero_demande: "DEM-2025-00027", numero_client: "CLI-2025-00027", agence: "Berrechid", nom: "Benali", prenom: "Youssef", cin_passeport: "BK984210", date_naissance: "1985-11-04", adresse: "12, avenue Al Majd, Agdal", ville: "Rabat", code_postal: "10080", telephone_mobile: "0661452309", email: "youssef.benali@example.ma", profession: "Ingénieur logiciel", situation_familiale: "Marié(e)", date_inscription: "2025-10-03", statut: "Actif", utilisateur_id: null },
      { id: "CLI-003", numero_demande: "DEM-2026-00004", numero_client: "CLI-2026-00004", agence: "Berrechid", nom: "Ait Idir", prenom: "Salma", cin_passeport: "CD771902", date_naissance: "1991-06-21", adresse: "38, rue de la Liberté, Guéliz", ville: "Marrakech", code_postal: "40000", telephone_mobile: "0678129405", email: "salma.aitidir@example.ma", profession: "Médecin généraliste", situation_familiale: "Célibataire", date_inscription: "2026-01-08", statut: "Actif", utilisateur_id: null },
      { id: "CLI-004", numero_demande: "DEM-2025-00041", numero_client: "CLI-2025-00041", agence: "Berrechid", nom: "Mansouri", prenom: "Hicham", cin_passeport: "BE442178", date_naissance: "1979-02-16", adresse: "8, lotissement Al Amal, Sidi Maârouf", ville: "Casablanca", code_postal: "20250", telephone_mobile: "0645903127", email: "hicham.mansouri@example.ma", profession: "Commerçant", situation_familiale: "Marié(e)", date_inscription: "2025-12-11", statut: "Actif", utilisateur_id: null },
      { id: "CLI-005", numero_demande: "DEM-2026-00019", numero_client: "CLI-2026-00019", agence: "Berrechid", nom: "Zeroual", prenom: "Karim", cin_passeport: "DF339401", date_naissance: "1983-09-29", adresse: "17, avenue Hassan II, Ville nouvelle", ville: "Fès", code_postal: "30000", telephone_mobile: "0701336844", email: "karim.zeroual@example.ma", profession: "Enseignant", situation_familiale: "Marié(e)", date_inscription: "2026-03-22", statut: "Actif", utilisateur_id: null },
      { id: "CLI-006", numero_demande: "DEM-2026-00026", numero_client: "CLI-2026-00026", agence: "Berrechid", nom: "Chraibi", prenom: "Nadia", cin_passeport: "TG118730", date_naissance: "1994-12-08", adresse: "9, résidence Al Boughaz, Malabata", ville: "Tanger", code_postal: "90000", telephone_mobile: "0654771208", email: "nadia.chraibi@example.ma", profession: "Chef de projet", situation_familiale: "Célibataire", date_inscription: "2026-05-14", statut: "Actif", utilisateur_id: null },
      { id: "CLI-007", numero_demande: "DEM-2026-00029", numero_client: "CLI-2026-00029", agence: "Berrechid", nom: "Tazi", prenom: "Omar", cin_passeport: "AG882015", date_naissance: "1976-07-19", adresse: "31, boulevard du 20 Août, Founty", ville: "Agadir", code_postal: "80000", telephone_mobile: "0662309184", email: "omar.tazi@example.ma", profession: "Restaurateur", situation_familiale: "Marié(e)", date_inscription: "2026-07-02", statut: "Actif", utilisateur_id: null },
      { id: "CLI-008", numero_demande: "DEM-2026-00033", numero_client: "CLI-2026-00033", agence: "Berrechid", nom: "Bouzid", prenom: "Imane", cin_passeport: "BH652390", date_naissance: "1996-04-27", adresse: "45, rue de Bourgogne", ville: "Casablanca", code_postal: "20050", telephone_mobile: "0789912450", email: "imane.bouzid@example.ma", profession: "Pharmacienne", situation_familiale: "Célibataire", date_inscription: "2026-10-25", statut: "Actif", utilisateur_id: null }
    ];


    const vehicules = [
      { id: "VEH-001", client_id: "CLI-001", immatriculation: "45872-A-6", marque: "Dacia", modele: "Duster Essential", puissance_fiscale: 6, date_mise_circulation: "2021-05-12", carburant: "Diesel", num_chassis: "VF1HJD40X61234567", nombre_places: 5, usage: "Tourisme", valeur_neuf: 249000, valeur_actuelle: 185000, statut: "Assuré", conducteurs: [{ nom: "Amina El Fassi", numero_permis: "06/123456", date_permis: "2008-06-03" }] },
      { id: "VEH-002", client_id: "CLI-002", immatriculation: "75431-B-12", marque: "Peugeot", modele: "208 Allure", puissance_fiscale: 5, date_mise_circulation: "2019-09-18", carburant: "Essence", num_chassis: "VF3CBSHZRKT012458", nombre_places: 5, usage: "Tourisme", valeur_neuf: 179000, valeur_actuelle: 112000, statut: "Assuré", conducteurs: [{ nom: "Youssef Benali", numero_permis: "10/884210", date_permis: "2004-02-11" }] },
      { id: "VEH-003", client_id: "CLI-003", immatriculation: "62109-C-1", marque: "Renault", modele: "Clio Intens", puissance_fiscale: 5, date_mise_circulation: "2020-03-05", carburant: "Diesel", num_chassis: "VF1RJA00H61298745", nombre_places: 5, usage: "Tourisme", valeur_neuf: 168000, valeur_actuelle: 118000, statut: "Assuré", conducteurs: [{ nom: "Salma Ait Idir", numero_permis: "22/774190", date_permis: "2012-08-14" }] },
      { id: "VEH-004", client_id: "CLI-004", immatriculation: "91204-D-6", marque: "Toyota", modele: "Hilux Double Cabine", puissance_fiscale: 7, date_mise_circulation: "2022-01-27", carburant: "Diesel", num_chassis: "AHTBB3CD503145890", nombre_places: 5, usage: "Transport de marchandises", valeur_neuf: 428000, valeur_actuelle: 335000, statut: "Assuré", conducteurs: [{ nom: "Hicham Mansouri", numero_permis: "01/334178", date_permis: "1999-11-20" }, { nom: "Rachid Mansouri", numero_permis: "01/990214", date_permis: "2007-04-02" }] },
      { id: "VEH-005", client_id: "CLI-005", immatriculation: "30765-A-3", marque: "Hyundai", modele: "Tucson Hybrid", puissance_fiscale: 6, date_mise_circulation: "2023-06-16", carburant: "Hybride", num_chassis: "KM8J3CA46PU210934", nombre_places: 5, usage: "Tourisme", valeur_neuf: 389000, valeur_actuelle: 310000, statut: "Assuré", conducteurs: [{ nom: "Karim Zeroual", numero_permis: "18/401233", date_permis: "2006-10-09" }] },
      { id: "VEH-006", client_id: "CLI-006", immatriculation: "55128-A-6", marque: "Citroën", modele: "C3 Feel", puissance_fiscale: 5, date_mise_circulation: "2021-11-23", carburant: "Essence", num_chassis: "VF7SXHMRPKT509841", nombre_places: 5, usage: "Tourisme", valeur_neuf: 186000, valeur_actuelle: 132000, statut: "Assuré", conducteurs: [{ nom: "Nadia Chraibi", numero_permis: "44/902177", date_permis: "2014-03-27" }] },
      { id: "VEH-007", client_id: "CLI-007", immatriculation: "88420-A-1", marque: "Volkswagen", modele: "Golf 7", puissance_fiscale: 5, date_mise_circulation: "2018-04-10", carburant: "Diesel", num_chassis: "WVWZZZAUZJW118245", nombre_places: 5, usage: "Tourisme", valeur_neuf: 227000, valeur_actuelle: 145000, statut: "Assuré", conducteurs: [{ nom: "Omar Tazi", numero_permis: "33/128804", date_permis: "1998-05-15" }] },
      { id: "VEH-008", client_id: "CLI-008", immatriculation: "27641-A-6", marque: "Kia", modele: "Picanto GT-Line", puissance_fiscale: 4, date_mise_circulation: "2022-08-19", carburant: "Essence", num_chassis: "KNAB2511MNT427190", nombre_places: 5, usage: "Tourisme", valeur_neuf: 145000, valeur_actuelle: 105000, statut: "Assuré", conducteurs: [{ nom: "Imane Bouzid", numero_permis: "52/671028", date_permis: "2016-09-12" }] }
    ];

    const devis = [
      { id: "DEV-001", numero_devis: "DEV-2026-00094", client_id: "CLI-007", vehicule_id: "VEH-007", date_emission: "2026-07-15", date_validite: "2026-08-14", statut: "Expiré", date_acceptation: null, conseiller: "Mehdi Alaoui", agence: "Berrechid", valeur_venale: 145000, garanties: catalogueGaranties({ rc: 1750, dta: 2300, vol: 900, incendie: 410, bris: 330, defense: 180, assistance: 220 }), prime_nette: 6090, taxes: 760, total_ttc: 6850, police_id: null },
      { id: "DEV-002", numero_devis: "DEV-2026-00118", client_id: "CLI-003", vehicule_id: "VEH-003", date_emission: "2026-01-08", date_validite: "2026-02-07", statut: "Accepté", date_acceptation: "2026-01-20", conseiller: "Mehdi Alaoui", agence: "Berrechid", valeur_venale: 118000, garanties: catalogueGaranties({ rc: 1850, dta: 2050, vol: 860, incendie: 390, bris: 350, defense: 180, assistance: 220 }), prime_nette: 5900, taxes: 640, total_ttc: 6540, police_id: "POL-001" },
      { id: "DEV-003", numero_devis: "DEV-2026-00119", client_id: "CLI-004", vehicule_id: "VEH-004", date_emission: "2026-10-12", date_validite: "2026-11-11", statut: "Accepté", date_acceptation: "2026-10-20", conseiller: "Mustapha Kassimi", agence: "Berrechid", valeur_venale: 335000, garanties: catalogueGaranties({ rc: 2100, dta: 2780, vol: 1200, incendie: 520, bris: 390, defense: 180, assistance: 220 }), prime_nette: 7390, taxes: 860, total_ttc: 8250, police_id: "POL-002" },
      { id: "DEV-004", numero_devis: "DEV-2026-00124", client_id: "CLI-001", vehicule_id: "VEH-001", date_emission: "2026-11-05", date_validite: "2026-12-05", statut: "Accepté", date_acceptation: "2026-11-19", conseiller: "Mustapha Kassimi", agence: "Berrechid", valeur_venale: 185000, garanties: catalogueGaranties(), prime_nette: 6450, taxes: 845, total_ttc: 7295, police_id: "POL-003" },
      { id: "DEV-005", numero_devis: "DEV-2026-00127", client_id: "CLI-002", vehicule_id: "VEH-002", date_emission: "2026-11-20", date_validite: "2026-12-20", statut: "En attente", date_acceptation: null, conseiller: "Mehdi Alaoui", agence: "Berrechid", valeur_venale: 112000, garanties: catalogueGaranties({ rc: 1950, dta: 2600, vol: 1050, incendie: 460, bris: 380, defense: 180, assistance: 220 }), prime_nette: 6840, taxes: 780, total_ttc: 7620, police_id: null },
      { id: "DEV-006", numero_devis: "DEV-2026-00131", client_id: "CLI-005", vehicule_id: "VEH-005", date_emission: "2026-11-28", date_validite: "2026-12-28", statut: "Accepté", date_acceptation: "2026-11-29", conseiller: "Mehdi Alaoui", agence: "Berrechid", valeur_venale: 310000, garanties: catalogueGaranties({ rc: 2000, dta: 2500, vol: 1100, incendie: 480, bris: 370, defense: 180, assistance: 220 }), prime_nette: 6850, taxes: 830, total_ttc: 7680, police_id: "POL-005" },
      { id: "DEV-007", numero_devis: "DEV-2026-00133", client_id: "CLI-006", vehicule_id: "VEH-006", date_emission: "2026-11-25", date_validite: "2026-12-25", statut: "En attente", date_acceptation: null, conseiller: "Mustapha Kassimi", agence: "Berrechid", valeur_venale: 132000, garanties: catalogueGaranties({ rc: 1850, dta: 2280, vol: 980, incendie: 420, bris: 350, defense: 180, assistance: 220 }), prime_nette: 6280, taxes: 720, total_ttc: 7000, police_id: null },
      { id: "DEV-008", numero_devis: "DEV-2026-00135", client_id: "CLI-008", vehicule_id: "VEH-008", date_emission: "2026-11-29", date_validite: "2026-12-29", statut: "En attente", date_acceptation: null, conseiller: "Mehdi Alaoui", agence: "Berrechid", valeur_venale: 105000, garanties: catalogueGaranties({ rc: 1700, dta: 2150, vol: 820, incendie: 390, bris: 320, defense: 180, assistance: 220 }), prime_nette: 5780, taxes: 650, total_ttc: 6430, police_id: null }
    ];

    const utilisateurs = [
      { id: "USR-001", nom_complet: "Mustapha Kassimi", email: "admin@admin.com", mot_de_passe: "admin", role: "administrateur", telephone: "0522 00 11 22", agence: "Berrechid", statut: "Actif", dernier_acces: "2026-11-30 09:14", cree_le: "2025-01-12" },
      { id: "USR-002", nom_complet: "Mehdi Alaoui", email: "agent@sabil.ma", mot_de_passe: "demo1234", role: "agent", telephone: "0522 00 11 24", agence: "Berrechid", statut: "Actif", dernier_acces: "2026-11-30 08:47", cree_le: "2025-02-03" },
      { id: "USR-003", nom_complet: "Yassine Amrani", email: "sinistres@sabil.ma", mot_de_passe: "demo1234", role: "gestionnaire", telephone: "0522 45 67 89", agence: "Berrechid", statut: "Actif", dernier_acces: "2026-11-29 16:32", cree_le: "2025-03-18" },
      { id: "USR-004", nom_complet: "Amina El Fassi", email: "client@sabil.ma", mot_de_passe: "demo1234", role: "client", telephone: "0612 34 56 78", agence: "Berrechid", statut: "Actif", dernier_acces: "2026-11-28 19:05", cree_le: "2025-09-18", client_id: "CLI-001" },
      { id: "USR-005", nom_complet: "Rachid Ouali", email: "rachid.ouali@sabil.ma", mot_de_passe: "demo1234", role: "agent", telephone: "0537 77 21 04", agence: "Berrechid", statut: "Inactif", dernier_acces: "2026-08-14 11:20", cree_le: "2025-06-09" }
    ];

    const polices = [
      { id: "POL-001", numero_police: "POL-2026-000118", devis_id: "DEV-002", client_id: "CLI-003", vehicule_id: "VEH-003", date_emission: "2026-01-21", date_debut: "2026-01-26", date_fin: "2027-01-25", statut: "Active", prime_ttc: 6540, mode_reglement: "Virement", signataire: "Mustapha Kassimi", agence: "Berrechid", usage: "Tourisme", garanties: devis[1].garanties.map(function (g) { return Object.assign({}, g); }) },
      { id: "POL-002", numero_police: "POL-2026-000119", devis_id: "DEV-003", client_id: "CLI-004", vehicule_id: "VEH-004", date_emission: "2026-10-22", date_debut: "2026-11-01", date_fin: "2027-10-31", statut: "Active", prime_ttc: 8250, mode_reglement: "Chèque", signataire: "Mustapha Kassimi", agence: "Berrechid", usage: "Transport de marchandises", garanties: devis[2].garanties.map(function (g) { return Object.assign({}, g); }) },
      { id: "POL-003", numero_police: "POL-2026-000124", devis_id: "DEV-004", client_id: "CLI-001", vehicule_id: "VEH-001", date_emission: "2026-11-19", date_debut: "2026-11-20", date_fin: "2027-11-19", statut: "Active", prime_ttc: 7295, mode_reglement: "Virement", signataire: "Mustapha Kassimi", agence: "Berrechid", usage: "Tourisme", garanties: devis[3].garanties.map(function (g) { return Object.assign({}, g); }) },
      { id: "POL-004", numero_police: "POL-2025-000099", devis_id: null, client_id: "CLI-002", vehicule_id: "VEH-002", date_emission: "2025-11-10", date_debut: "2025-11-15", date_fin: "2026-11-14", statut: "Expirée", prime_ttc: 5880, mode_reglement: "Virement", signataire: "Mustapha Kassimi", agence: "Berrechid", usage: "Tourisme", garanties: catalogueGaranties({ rc: 1750, dta: 1900, vol: 780, incendie: 320, bris: 280, defense: 0, assistance: 220 }) },
      { id: "POL-005", numero_police: "POL-2026-000132", devis_id: "DEV-006", client_id: "CLI-005", vehicule_id: "VEH-005", date_emission: "2026-11-29", date_debut: "2026-11-30", date_fin: "2027-11-29", statut: "En attente de paiement", prime_ttc: 7680, mode_reglement: "Virement", signataire: "Mustapha Kassimi", agence: "Berrechid", usage: "Tourisme", garanties: devis[5].garanties.map(function (g) { return Object.assign({}, g); }) }
    ];

    const paiements = [
      { id: "PAY-001", numero_recu: "REC-2025-000143", police_id: "POL-004", client_id: "CLI-002", vehicule_id: "VEH-002", nature: "Prime annuelle", periode: "2025-11-15 au 2026-11-14", montant_ttc: 5880, mode: "Virement", reference: "VIR-771908", date_paiement: "2025-11-12", statut: "Payé", caissier: "Nadia Berrada", agence: "Berrechid" },
      { id: "PAY-002", numero_recu: "REC-2026-000196", police_id: "POL-001", client_id: "CLI-003", vehicule_id: "VEH-003", nature: "Prime annuelle", periode: "2026-01-26 au 2027-01-25", montant_ttc: 6540, mode: "Virement", reference: "VIR-802114", date_paiement: "2026-01-22", statut: "Payé", caissier: "Nadia Berrada", agence: "Berrechid" },
      { id: "PAY-003", numero_recu: "REC-2026-000198", police_id: "POL-002", client_id: "CLI-004", vehicule_id: "VEH-004", nature: "Prime annuelle", periode: "2026-11-01 au 2027-10-31", montant_ttc: 8250, mode: "Chèque", reference: "CHQ-441290", date_paiement: "2026-10-27", statut: "Payé", caissier: "Nadia Berrada", agence: "Berrechid" },
      { id: "PAY-004", numero_recu: "REC-2026-000201", police_id: "POL-003", client_id: "CLI-001", vehicule_id: "VEH-001", nature: "Prime annuelle", periode: "2026-11-20 au 2027-11-19", montant_ttc: 7295, mode: "Virement", reference: "VIR-883421", date_paiement: "2026-11-20", statut: "Payé", caissier: "Nadia Berrada", agence: "Berrechid" }
    ];

    function constatAmiable(data) {
      return Object.assign({ tiers_nom: "", tiers_cin: "", tiers_adresse: "", tiers_vehicule: "", tiers_immatriculation: "", tiers_police: "", tiers_compagnie: "", tiers_conducteur: "", tiers_permis: "", tiers_point_choc: "", circonstances: "", croquis: "", signature_assure: "", signature_tiers: "" }, data || {});
    }

    const sinistres = [
      { id: "SIN-001", numero_sinistre: "SIN-2026-000087", date_declaration: "2026-11-24", premiere_declaration: "Oui", client_id: "CLI-001", police_id: "POL-003", vehicule_id: "VEH-001", conducteur_nom: "Amina El Fassi", conducteur_permis: "06/123456", permis_validite: "2030-06-03", conducteur_telephone: "0612345678", date_sinistre: "2026-11-23", heure_sinistre: "18:40", lieu: "Boulevard Zerktouni, à hauteur du croisement avec la rue Jean Jaurès, Casablanca", nature: "Collision avec un tiers", points_de_choc: "Aile avant droite et porte avant droite", vehicule_roulant: "Oui", blesses: "Non", ivresse: "Non", constat_amiable_joint: "Oui", pv_police: "Non", assistance_remorquage: "Oui", description: "Circulant sur le boulevard Zerktouni en direction du centre-ville, j'ai été percutée sur le flanc droit par un véhicule qui effectuait un dépassement par la droite. Aucun blessé n'est à déplorer. Le véhicule a été remorqué au garage partenaire de Casablanca.", engagement: true, constat: constatAmiable({ tiers_nom: "Rachid El Hariri", tiers_cin: "BJ118940", tiers_adresse: "18, rue Oum Rabia, Casablanca", tiers_vehicule: "Renault Kangoo", tiers_immatriculation: "72840-A-6", tiers_police: "POL-2026-7781", tiers_compagnie: "Wafa Assurance", tiers_conducteur: "Rachid El Hariri", tiers_permis: "01/448290", tiers_point_choc: "Porte avant gauche", circonstances: "Le véhicule B a effectué un dépassement par la droite au moment où le véhicule A changeait de file.", croquis: "Croisement Zerktouni / Jean Jaurès — véhicule A en voie de gauche, véhicule B en voie de droite.", signature_assure: "Amina El Fassi", signature_tiers: "Rachid El Hariri" }), pieces_jointes: ["Constat amiable", "Photos des dégâts", "Carte grise", "Attestation d'assurance"], etape: "Expertise", statut: "En cours", gestionnaire: "Yassine Amrani", gestionnaire_telephone: "0522 45 67 89", prochaine_etape: "Expertise contradictoire au garage partenaire", date_prochaine_etape: "2026-12-04", suivi: [{ etape: "Réception", date: "2026-11-24", note: "Dossier enregistré et accusé généré." }, { etape: "Pièces vérifiées", date: "2026-11-26", note: "Constat et photos conformes." }, { etape: "Expertise", date: "2026-11-29", note: "Expertise en cours." }] },
      { id: "SIN-002", numero_sinistre: "SIN-2026-000085", date_declaration: "2026-09-06", premiere_declaration: "Oui", client_id: "CLI-003", police_id: "POL-001", vehicule_id: "VEH-003", conducteur_nom: "Salma Ait Idir", conducteur_permis: "22/774190", permis_validite: "2029-08-14", conducteur_telephone: "0678129405", date_sinistre: "2026-09-05", heure_sinistre: "09:15", lieu: "Avenue Mohammed VI, Marrakech", nature: "Bris de glace", points_de_choc: "Pare-brise avant", vehicule_roulant: "Oui", blesses: "Non", ivresse: "Non", constat_amiable_joint: "Non", pv_police: "Non", assistance_remorquage: "Non", description: "Projection de gravillons sur le pare-brise sur l'avenue Mohammed VI. Le véhicule est resté roulant et a été examiné le jour même.", engagement: true, constat: constatAmiable(), pieces_jointes: ["Photos des dégâts", "Carte grise"], etape: "Clôturé", statut: "Clôturé", gestionnaire: "Yassine Amrani", gestionnaire_telephone: "0522 45 67 89", prochaine_etape: "Dossier clôturé — remboursement effectué", date_prochaine_etape: null, suivi: [{ etape: "Réception", date: "2026-09-06", note: "Dossier enregistré." }, { etape: "Pièces vérifiées", date: "2026-09-07", note: "Photos et carte grise conformes." }, { etape: "Expertise", date: "2026-09-09", note: "Expertise validée." }, { etape: "Clôturé", date: "2026-09-15", note: "Remboursement de 4 200 MAD effectué." }] },
      { id: "SIN-003", numero_sinistre: "SIN-2026-000090", date_declaration: "2026-11-28", premiere_declaration: "Oui", client_id: "CLI-004", police_id: "POL-002", vehicule_id: "VEH-004", conducteur_nom: "Hicham Mansouri", conducteur_permis: "01/334178", permis_validite: "2028-11-20", conducteur_telephone: "0645903127", date_sinistre: "2026-11-27", heure_sinistre: "21:05", lieu: "Zone industrielle Sidi Bernoussi, Casablanca", nature: "Vol de véhicule", points_de_choc: "Aucun", vehicule_roulant: "Non", blesses: "Non", ivresse: "Non", constat_amiable_joint: "Non", pv_police: "Oui", assistance_remorquage: "Non", description: "Le véhicule stationné devant l'entrepôt a été retrouvé ouvert et sans autoradio le matin du 27 novembre. Une plainte a été déposée au commissariat de Sidi Bernoussi.", engagement: true, constat: constatAmiable(), pieces_jointes: ["PV de police", "Photos des dégâts", "Carte grise"], etape: "Réception", statut: "En cours", gestionnaire: "Yassine Amrani", gestionnaire_telephone: "0522 45 67 89", prochaine_etape: "Vérification du procès-verbal de police", date_prochaine_etape: "2026-12-03", suivi: [{ etape: "Réception", date: "2026-11-28", note: "Accusé de réception émis." }] },
      { id: "SIN-004", numero_sinistre: "SIN-2026-000080", date_declaration: "2026-06-21", premiere_declaration: "Oui", client_id: "CLI-003", police_id: "POL-001", vehicule_id: "VEH-003", conducteur_nom: "Salma Ait Idir", conducteur_permis: "22/774190", permis_validite: "2029-08-14", conducteur_telephone: "0678129405", date_sinistre: "2026-06-20", heure_sinistre: "14:30", lieu: "Rond-point du Grand Poste, Guéliz, Marrakech", nature: "Collision avec un tiers", points_de_choc: "Aile arrière gauche", vehicule_roulant: "Oui", blesses: "Non", ivresse: "Non", constat_amiable_joint: "Oui", pv_police: "Non", assistance_remorquage: "Non", description: "Le véhicule a été percuté à l'arrière gauche par un taxi lors d'un changement de voie. Constat amiable signé sur place.", engagement: true, constat: constatAmiable({ tiers_nom: "Abdellah Nait", tiers_cin: "BH990112", tiers_adresse: "Marrakech", tiers_vehicule: "Dacia Logan", tiers_immatriculation: "33410-C-1", tiers_police: "POL-2026-5521", tiers_compagnie: "AXA Maroc", tiers_conducteur: "Abdellah Nait", tiers_permis: "22/118820", tiers_point_choc: "Pare-chocs avant droit", circonstances: "Le tiers a heurté le véhicule assuré à l'arrière gauche.", croquis: "Rond-point, véhicule A sur la voie intérieure, véhicule B sur la voie extérieure.", signature_assure: "Salma Ait Idir", signature_tiers: "Abdellah Nait" }), pieces_jointes: ["Constat amiable", "Photos des dégâts"], etape: "Pièces vérifiées", statut: "En cours", gestionnaire: "Yassine Amrani", gestionnaire_telephone: "0522 45 67 89", prochaine_etape: "Convocation de l'expert", date_prochaine_etape: "2026-12-08", suivi: [{ etape: "Réception", date: "2026-06-21", note: "Dossier enregistré." }, { etape: "Pièces vérifiées", date: "2026-06-24", note: "Constat signé par les deux parties." }] },
      { id: "SIN-005", numero_sinistre: "SIN-2026-000075", date_declaration: "2026-07-13", premiere_declaration: "Oui", client_id: "CLI-004", police_id: "POL-002", vehicule_id: "VEH-004", conducteur_nom: "Rachid Mansouri", conducteur_permis: "01/990214", permis_validite: "2027-04-02", conducteur_telephone: "0645903127", date_sinistre: "2026-07-12", heure_sinistre: "08:20", lieu: "Autoroute Casablanca–Rabat, PK 24", nature: "Collision avec un tiers", points_de_choc: "Pare-chocs avant et capot", vehicule_roulant: "Non", blesses: "Non", ivresse: "Non", constat_amiable_joint: "Oui", pv_police: "Non", assistance_remorquage: "Oui", description: "Le véhicule a été percuté à l'arrière lors d'un ralentissement. Le conducteur n'a pas été blessé. Remorquage vers le garage agréé de Casablanca.", engagement: true, constat: constatAmiable({ tiers_nom: "Mounir Bakkali", tiers_cin: "BJ443289", tiers_adresse: "Rabat", tiers_vehicule: "Ford Transit", tiers_immatriculation: "90122-B-12", tiers_police: "POL-2026-8890", tiers_compagnie: "Saham Assurance", tiers_conducteur: "Mounir Bakkali", tiers_permis: "10/772190", tiers_point_choc: "Pare-chocs avant", circonstances: "Le véhicule B n'a pas respecté la distance de sécurité.", croquis: "Voie de droite, véhicule A arrêté, véhicule B à l'arrière.", signature_assure: "Rachid Mansouri", signature_tiers: "Mounir Bakkali" }), pieces_jointes: ["Constat amiable", "Photos des dégâts", "Carte grise", "Attestation d'assurance"], etape: "Expertise", statut: "En cours", gestionnaire: "Yassine Amrani", gestionnaire_telephone: "0522 45 67 89", prochaine_etape: "Rapport d'expertise attendu", date_prochaine_etape: "2026-12-10", suivi: [{ etape: "Réception", date: "2026-07-13", note: "Dossier enregistré." }, { etape: "Pièces vérifiées", date: "2026-07-15", note: "Constat et photos conformes." }, { etape: "Expertise", date: "2026-07-20", note: "Expertise en cours." }] },
      { id: "SIN-006", numero_sinistre: "SIN-2026-000072", date_declaration: "2026-09-03", premiere_declaration: "Oui", client_id: "CLI-002", police_id: "POL-004", vehicule_id: "VEH-002", conducteur_nom: "Youssef Benali", conducteur_permis: "10/884210", permis_validite: "2029-02-11", conducteur_telephone: "0661452309", date_sinistre: "2026-09-02", heure_sinistre: "17:50", lieu: "Avenue Al Majd, Agdal, Rabat", nature: "Bris de glace", points_de_choc: "Vitre latérale arrière gauche", vehicule_roulant: "Oui", blesses: "Non", ivresse: "Non", constat_amiable_joint: "Non", pv_police: "Non", assistance_remorquage: "Non", description: "Bris de la vitre latérale arrière gauche lors d'une tentative de vol. Aucun objet de valeur n'a été dérobé.", engagement: true, constat: constatAmiable(), pieces_jointes: ["Photos des dégâts", "Carte grise"], etape: "Clôturé", statut: "Clôturé", gestionnaire: "Yassine Amrani", gestionnaire_telephone: "0522 45 67 89", prochaine_etape: "Dossier clôturé", date_prochaine_etape: null, suivi: [{ etape: "Réception", date: "2026-09-03", note: "Dossier enregistré." }, { etape: "Pièces vérifiées", date: "2026-09-04", note: "Photos conformes." }, { etape: "Expertise", date: "2026-09-06", note: "Expertise validée." }, { etape: "Clôturé", date: "2026-09-12", note: "Remboursement de 1 800 MAD effectué." }] }
    ];

    return { clients: clients, vehicules: vehicules, devis: devis, polices: polices, paiements: paiements, sinistres: sinistres, utilisateurs: utilisateurs, registration_requests: [] };
  }

  /*@@DATA2@@*/

  function clone(value) { return JSON.parse(JSON.stringify(value)); }
  function pad(n, size) { return String(n).padStart(size, "0"); }
  function todayISO() {
    const d = new Date();
    return d.getFullYear() + "-" + pad(d.getMonth() + 1, 2) + "-" + pad(d.getDate(), 2);
  }
  function nowStamp() {
    const d = new Date();
    return todayISO() + " " + pad(d.getHours(), 2) + ":" + pad(d.getMinutes(), 2);
  }
  function addDaysISO(iso, days) {
    const parts = String(iso).split("-").map(Number);
    const d = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2]));
    d.setUTCDate(d.getUTCDate() + days);
    return d.getUTCFullYear() + "-" + pad(d.getUTCMonth() + 1, 2) + "-" + pad(d.getUTCDate(), 2);
  }
  function addYearsISO(iso, years) {
    const parts = String(iso).split("-").map(Number);
    return addDaysISO((parts[0] + years) + "-" + pad(parts[1], 2) + "-" + pad(parts[2], 2), 0);
  }
  function daysBetween(fromISO, toISO) {
    const a = String(fromISO).split("-").map(Number);
    const b = String(toISO).split("-").map(Number);
    return Math.round((Date.UTC(b[0], b[1] - 1, b[2]) - Date.UTC(a[0], a[1] - 1, a[2])) / 86400000);
  }
  function effectiveDevisStatut(d) {
    if (d.statut === "En attente" && d.date_validite && d.date_validite < todayISO()) return "Expiré";
    return d.statut;
  }
  function publicUser(user) {
    if (!user) return null;
    const copy = Object.assign({}, user);
    delete copy.mot_de_passe;
    if (copy.preferences) {
      copy.preferences = Object.assign({}, copy.preferences);
      delete copy.preferences.twoFactorCode;
    }
    return copy;
  }
  function normalizeAgences(db) {
    let changed = false;
    ["utilisateurs", "clients", "devis", "polices", "paiements", "sinistres", "registration_requests"].forEach(function (key) {
      (db[key] || []).forEach(function (item) {
        if (item && Object.prototype.hasOwnProperty.call(item, "agence") && item.agence !== AGENCES[0]) {
          item.agence = AGENCES[0];
          changed = true;
        }
      });
    });
    if (!Array.isArray(db.registration_requests)) {
      db.registration_requests = [];
      changed = true;
    }
    const admin = (db.utilisateurs || []).find(function (user) {
      return user && (String(user.email || "").toLowerCase() === "admin@sabil.ma" || (user.id === "USR-001" && user.role === "administrateur"));
    });
    if (admin) {
      const email = String(admin.email || "").toLowerCase();
      if (email === "admin@sabil.ma") {
        admin.email = "admin@admin.com";
        admin.mot_de_passe = "admin";
        changed = true;
      } else if (email === "admin@admin.com" && admin.mot_de_passe === "demo1234") {
        admin.mot_de_passe = "admin";
        changed = true;
      }
    }
    if (admin && admin.nom_complet === "Sara Bennani") {
      admin.nom_complet = "Mustapha Kassimi";
      changed = true;
    }
    /* Les anciens devis et polices signés par l'ancienne responsable restent cohérents. */
    (db.devis || []).forEach(function (item) {
      if (item && item.conseiller === "Sara Bennani") { item.conseiller = "Mustapha Kassimi"; changed = true; }
    });
    (db.polices || []).forEach(function (item) {
      if (item && item.signataire === "Sara Bennani") { item.signataire = "Mustapha Kassimi"; changed = true; }
    });
    return changed;
  }
  function loadDb() {
    try {
      const raw = window.localStorage.getItem(DB_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.clients) {
          if (normalizeAgences(parsed)) persist(parsed);
          return parsed;
        }
      }
    } catch (error) { /* التخزين غير متاح: نستعمل نسخة في الذاكرة */ }
    if (!memoryDb) { memoryDb = seedData(); normalizeAgences(memoryDb); }
    return clone(memoryDb);
  }
  const AUDIT_COLLECTIONS = [
    { key: "clients", label: "Client" },
    { key: "vehicules", label: "Véhicule" },
    { key: "devis", label: "Devis" },
    { key: "polices", label: "Police" },
    { key: "paiements", label: "Paiement" },
    { key: "sinistres", label: "Sinistre" },
    { key: "utilisateurs", label: "Utilisateur" },
    { key: "registration_requests", label: "Demande d'inscription" }
  ];
  const AUDIT_FIELD_LABELS = {
    nom: "nom", prenom: "prénom", nom_complet: "nom complet", email: "e-mail",
    telephone: "téléphone", telephone_mobile: "téléphone mobile", adresse: "adresse",
    ville: "ville", statut: "statut", role: "rôle", agence: "agence",
    cin_passeport: "CIN / passeport", date_naissance: "date de naissance",
    immatriculation: "immatriculation", marque: "marque", modele: "modèle",
    client_id: "client", vehicule_id: "véhicule", police_id: "police", devis_id: "devis",
    date_debut: "date de début", date_fin: "date de fin", date_emission: "date d'émission",
    date_paiement: "date de paiement", montant_ttc: "montant TTC", prime_ttc: "prime TTC",
    prime_nette: "prime nette", total_ttc: "total TTC", mode: "mode", reference: "référence",
    statut_police: "statut de la police", etape: "étape", date_sinistre: "date du sinistre",
    nature: "nature", description: "description", gestionnaire: "gestionnaire",
    pieces_jointes: "pièces jointes", suivi: "suivi", garanties: "garanties",
    conducteurs: "conducteurs", utilisateur_id: "compte lié"
  };
  function auditReadStoredDb() {
    try {
      const raw = window.localStorage.getItem(DB_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      return parsed && parsed.clients ? parsed : null;
    } catch (error) { return null; }
  }
  function auditMap(items) {
    const map = {};
    (Array.isArray(items) ? items : []).forEach(function (item, index) {
      const key = item && item.id ? String(item.id) : "__index_" + index;
      map[key] = item;
    });
    return map;
  }
  function auditLabel(collection, item) {
    if (!item) return "—";
    if (collection === "clients") {
      return [item.prenom, item.nom].filter(Boolean).join(" ") + (item.numero_client ? " · " + item.numero_client : "");
    }
    if (collection === "vehicules") {
      return [item.marque, item.modele].filter(Boolean).join(" ") + (item.immatriculation ? " · " + item.immatriculation : "");
    }
    if (collection === "devis") return (item.numero_devis || item.id || "—") + (item.total_ttc != null ? " · " + item.total_ttc + " MAD" : "");
    if (collection === "polices") return (item.numero_police || item.id || "—") + (item.statut ? " · " + item.statut : "");
    if (collection === "paiements") return (item.numero_recu || item.id || "—") + (item.montant_ttc != null ? " · " + item.montant_ttc + " MAD" : "");
    if (collection === "sinistres") return (item.numero_sinistre || item.id || "—") + (item.nature ? " · " + item.nature : "");
    if (collection === "utilisateurs") return [item.nom_complet, item.email].filter(Boolean).join(" · ");
    if (collection === "registration_requests") return [item.prenom, item.nom].filter(Boolean).join(" ") + (item.email ? " · " + item.email : "");
    return String(item.id || "—");
  }
  function auditFieldLabel(key) {
    return AUDIT_FIELD_LABELS[key] || String(key || "").replace(/_/g, " ");
  }
  function auditChanges(before, after) {
    const keys = Object.keys(Object.assign({}, before || {}, after || {}));
    const changed = keys.filter(function (key) {
      return JSON.stringify(before ? before[key] : undefined) !== JSON.stringify(after ? after[key] : undefined);
    });
    if (!changed.length) return "";
    if (changed.length === 1 && changed[0] === "dernier_acces") return "";
    const sensitive = changed.some(function (key) { return /mot_de_passe|password|secret|token/i.test(key); });
    const visible = changed.filter(function (key) { return !/mot_de_passe|password|secret|token/i.test(key); }).map(auditFieldLabel);
    let text = visible.length ? "Champs modifiés : " + visible.slice(0, 6).join(", ") : "";
    if (visible.length > 6) text += " (+" + (visible.length - 6) + ")";
    if (sensitive) text += (text ? " · " : "") + "mot de passe modifié";
    return text;
  }
  function auditRecordChange(action, collection, item, detail) {
    if (!window.SabilAudit || !window.SabilAudit.record) return;
    window.SabilAudit.record({
      action: action,
      entity: (AUDIT_COLLECTIONS.find(function (entry) { return entry.key === collection; }) || {}).label || "Données",
      entity_id: item && item.id ? item.id : "",
      label: auditLabel(collection, item),
      detail: detail || ""
    });
  }
  function auditStoredChanges(previous, next) {
    if (!previous || !next) return;
    AUDIT_COLLECTIONS.forEach(function (entry) {
      const before = auditMap(previous[entry.key]);
      const after = auditMap(next[entry.key]);
      Object.keys(after).forEach(function (id) {
        if (!before[id]) {
          auditRecordChange("Création", entry.key, after[id], "Nouvel enregistrement");
        } else if (JSON.stringify(before[id]) !== JSON.stringify(after[id])) {
          const detail = auditChanges(before[id], after[id]);
          if (detail) auditRecordChange("Modification", entry.key, after[id], detail);
        }
      });
      Object.keys(before).forEach(function (id) {
        if (!after[id]) auditRecordChange("Suppression", entry.key, before[id], "Enregistrement supprimé");
      });
    });
  }
  function persist(db, options) {
    const silent = !!(options && options.silent);
    const previous = silent ? null : auditReadStoredDb();
    memoryDb = clone(db);
    try { window.localStorage.setItem(DB_KEY, JSON.stringify(db)); } catch (error) { /* نسخة الذاكرة كافية للعرض */ }
    if (previous) auditStoredChanges(previous, db);
    return db;
  }
  function ensure() {
    try {
      const raw = window.localStorage.getItem(DB_KEY);
      if (raw) { const parsed = JSON.parse(raw); if (parsed && parsed.clients) { if (normalizeAgences(parsed)) persist(parsed); memoryDb = parsed; return parsed; } }
    } catch (error) { /* ignore */ }
    if (!memoryDb) { memoryDb = seedData(); normalizeAgences(memoryDb); }
    persist(memoryDb);
    return memoryDb;
  }

  const REFS = {
    demande: { prefix: "DEM", size: 5, collection: "clients", field: "numero_demande" },
    devis: { prefix: "DEV", size: 5, collection: "devis", field: "numero_devis" },
    police: { prefix: "POL", size: 6, collection: "polices", field: "numero_police" },
    recu: { prefix: "REC", size: 6, collection: "paiements", field: "numero_recu" },
    sinistre: { prefix: "SIN", size: 6, collection: "sinistres", field: "numero_sinistre" }
  };

  function nextReference(type, dbArg) {
    const config = REFS[type];
    if (!config) throw new Error("Type de référence inconnu.");
    const db = dbArg || loadDb();
    const year = new Date().getFullYear();
    const start = config.prefix + "-" + year + "-";
    let max = 0;
    (db[config.collection] || []).forEach(function (item) {
      const value = item[config.field] || "";
      if (value.indexOf(start) === 0) {
        const n = parseInt(value.slice(start.length), 10);
        if (!isNaN(n) && n > max) max = n;
      }
    });
    return start + pad(max + 1, config.size);
  }

  function getAgences() { return clone(AGENCES); }
  function getGarantiesCatalogue() { return clone(GARANTIES_CATALOGUE); }

  /*===== المستخدمون والتحقق من الدخول =====*/
  function getUtilisateurs() {
    return loadDb().utilisateurs.map(publicUser).sort(function (a, b) { return a.id.localeCompare(b.id); });
  }
  function getUtilisateur(id) {
    const user = loadDb().utilisateurs.find(function (u) { return u.id === id; });
    return user ? publicUser(user) : null;
  }
  function authenticate(email, motDePasse) {
    const db = loadDb();
    const normalized = String(email || "").trim().toLowerCase();
    const user = db.utilisateurs.find(function (u) { return String(u.email).toLowerCase() === normalized; });
    if (!user || user.mot_de_passe !== motDePasse) {
      return { ok: false, message: "E-mail ou mot de passe incorrect. Vérifiez vos identifiants." };
    }
    if (user.statut !== "Actif") {
      return { ok: false, message: "Ce compte est désactivé. Contactez l'administrateur." };
    }
    user.dernier_acces = nowStamp();
    persist(db);
    return { ok: true, user: publicUser(user) };
  }
  function saveUtilisateur(payload) {
    const db = loadDb();
    const email = String(payload.email || "").trim().toLowerCase();
    if (!email) throw new Error("L'adresse e-mail est obligatoire.");
    const duplicate = db.utilisateurs.find(function (u) { return String(u.email).toLowerCase() === email && u.id !== payload.id; });
    if (duplicate) throw new Error("Cette adresse e-mail est déjà utilisée par un autre compte.");
    if (payload.id) {
      const user = db.utilisateurs.find(function (u) { return u.id === payload.id; });
      if (!user) throw new Error("Compte introuvable.");
      Object.assign(user, payload, { email: email });
      if (!user.mot_de_passe) user.mot_de_passe = user.role === "administrateur" ? "admin" : "demo1234";
      persist(db);
      return publicUser(user);
    }
    let max = 0;
    db.utilisateurs.forEach(function (u) { const n = parseInt(String(u.id).replace("USR-", ""), 10); if (!isNaN(n) && n > max) max = n; });
    const user = Object.assign({}, payload, {
      id: "USR-" + pad(max + 1, 3),
      email: email,
      mot_de_passe: payload.mot_de_passe || (payload.role === "administrateur" ? "admin" : "demo1234"),
      statut: payload.statut || "Actif",
      cree_le: todayISO(),
      dernier_acces: "Jamais"
    });
    delete user.confirmation;
    db.utilisateurs.push(user);
    persist(db);
    return publicUser(user);
  }
  function toggleUtilisateur(id) {
    const db = loadDb();
    const user = db.utilisateurs.find(function (u) { return u.id === id; });
    if (!user) throw new Error("Compte introuvable.");
    user.statut = user.statut === "Actif" ? "Inactif" : "Actif";
    persist(db);
    return publicUser(user);
  }

  /*===== طلبات إنشاء الحساب =====*/
  function publicDemande(req) {
    const copy = Object.assign({}, req);
    delete copy.mot_de_passe;
    return copy;
  }
  function getDemandesInscription() {
    return loadDb().registration_requests.map(publicDemande).sort(function (a, b) {
      return String(b.date_demande).localeCompare(String(a.date_demande));
    });
  }
  function createDemandeInscription(payload) {
    const db = loadDb();
    const prenom = String(payload.prenom || "").trim();
    const nom = String(payload.nom || "").trim();
    const email = String(payload.email || "").trim().toLowerCase();
    const telephone = String(payload.telephone || "").trim();
    const cin = String(payload.cin_passeport || "").trim().toUpperCase();
    const ville = String(payload.ville || "").trim();
    const adresse = String(payload.adresse || "").trim();
    const motDePasse = String(payload.mot_de_passe || "");
    if (!prenom || !nom) throw new Error("Le prénom et le nom sont obligatoires.");
    if (!/^\S+@\S+\.\S+$/.test(email)) throw new Error("L'adresse e-mail est invalide.");
    if (!telephone) throw new Error("Le numéro de téléphone est obligatoire.");
    if (!cin) throw new Error("Le numéro CIN ou passeport est obligatoire.");
    if (!ville) throw new Error("La ville est obligatoire.");
    if (!adresse) throw new Error("L'adresse est obligatoire.");
    if (motDePasse.length < 8) throw new Error("Le mot de passe doit contenir au moins 8 caractères.");
    if (db.utilisateurs.some(function (u) { return String(u.email).toLowerCase() === email; })) {
      throw new Error("Un compte existe déjà avec cette adresse e-mail.");
    }
    if (db.registration_requests.some(function (r) { return String(r.email).toLowerCase() === email && r.statut === "En attente"; })) {
      throw new Error("Une demande est déjà en attente pour cette adresse e-mail.");
    }
    let max = 0;
    db.registration_requests.forEach(function (r) {
      const n = parseInt(String(r.id).replace("REQ-", ""), 10);
      if (!isNaN(n) && n > max) max = n;
    });
    const demande = {
      id: "REQ-" + pad(max + 1, 3),
      prenom: prenom,
      nom: nom,
      nom_complet: prenom + " " + nom,
      email: email,
      telephone: telephone,
      cin_passeport: cin,
      ville: ville,
      adresse: adresse,
      agence: AGENCES[0],
      mot_de_passe: motDePasse,
      statut: "En attente",
      date_demande: nowStamp(),
      date_traitement: null,
      traite_par: null,
      client_id: null,
      utilisateur_id: null
    };
    db.registration_requests.push(demande);
    persist(db);
    return publicDemande(demande);
  }
  function traiterDemandeInscription(id, decision, adminName) {
    const db = loadDb();
    const demande = db.registration_requests.find(function (r) { return r.id === id; });
    if (!demande) throw new Error("Demande introuvable.");
    if (demande.statut !== "En attente") throw new Error("Cette demande a déjà été traitée.");
    if (decision === "refuser") {
      demande.statut = "Refusée";
      demande.date_traitement = nowStamp();
      demande.traite_par = adminName || "Administrateur";
      persist(db);
      return { demande: publicDemande(demande) };
    }
    if (decision !== "accepter") throw new Error("Décision inconnue.");
    const email = String(demande.email || "").trim().toLowerCase();
    if (db.utilisateurs.some(function (u) { return String(u.email).toLowerCase() === email; })) {
      throw new Error("Un compte utilise déjà cette adresse e-mail.");
    }

    let client = db.clients.find(function (c) {
      return String(c.cin_passeport || "").toUpperCase() === String(demande.cin_passeport || "").toUpperCase() ||
        String(c.email || "").toLowerCase() === email;
    });
    if (client && client.utilisateur_id) {
      const linked = db.utilisateurs.find(function (u) { return u.id === client.utilisateur_id; });
      if (linked) throw new Error("Un compte est déjà rattaché au client " + (client.prenom + " " + client.nom).trim() + ". Vérifiez le CIN ou l'e-mail de la demande.");
      client.utilisateur_id = null;
    }
    if (!client) {
      let clientSeq = 1;
      db.clients.forEach(function (c) {
        const n = parseInt(String(c.id).replace("CLI-", ""), 10);
        if (!isNaN(n) && n >= clientSeq) clientSeq = n + 1;
      });
      const numero = nextReference("demande", db);
      client = {
        id: "CLI-" + pad(clientSeq, 3),
        numero_demande: numero,
        numero_client: numero.replace("DEM", "CLI"),
        agence: AGENCES[0],
        nom: demande.nom,
        prenom: demande.prenom,
        cin_passeport: demande.cin_passeport,
        date_naissance: "",
        adresse: demande.adresse,
        ville: demande.ville,
        code_postal: "",
        telephone_mobile: demande.telephone,
        telephone_fixe: "",
        email: demande.email,
        profession: "",
        situation_familiale: "",
        date_inscription: todayISO(),
        statut: "Actif",
        utilisateur_id: null
      };
      db.clients.push(client);
    }

    let userSeq = 1;
    db.utilisateurs.forEach(function (u) {
      const n = parseInt(String(u.id).replace("USR-", ""), 10);
      if (!isNaN(n) && n >= userSeq) userSeq = n + 1;
    });
    const utilisateur = {
      id: "USR-" + pad(userSeq, 3),
      nom_complet: demande.prenom + " " + demande.nom,
      email: email,
      mot_de_passe: demande.mot_de_passe || "demo1234",
      role: "client",
      telephone: demande.telephone,
      agence: AGENCES[0],
      statut: "Actif",
      dernier_acces: "Jamais",
      cree_le: todayISO(),
      client_id: client.id
    };
    db.utilisateurs.push(utilisateur);
    client.utilisateur_id = utilisateur.id;
    demande.statut = "Acceptée";
    demande.date_traitement = nowStamp();
    demande.traite_par = adminName || "Administrateur";
    demande.client_id = client.id;
    demande.utilisateur_id = utilisateur.id;
    persist(db);
    return { demande: publicDemande(demande), client: enrichClient(client, db), utilisateur: publicUser(utilisateur) };
  }

  /*===== العملاء =====*/
  function enrichClient(client, db) {
    const data = db || loadDb();
    const vehicles = data.vehicules.filter(function (v) { return v.client_id === client.id; });
    const account = data.utilisateurs.find(function (u) { return u.id === client.utilisateur_id; }) ||
      data.utilisateurs.find(function (u) { return u.client_id === client.id; }) || null;
    return Object.assign({}, client, {
      nom_complet: client.prenom + " " + client.nom,
      nombre_vehicules: vehicles.length,
      compte: account ? publicUser(account) : null
    });
  }
  function getClients() {
    const db = loadDb();
    return db.clients.map(function (client) { return enrichClient(client, db); }).sort(function (a, b) { return a.nom_complet.localeCompare(b.nom_complet, "fr"); });
  }
  function getClient(id) {
    const db = loadDb();
    const client = db.clients.find(function (c) { return c.id === id; });
    return client ? enrichClient(client, db) : null;
  }
  function saveClient(payload) {
    const db = loadDb();
    if (!payload.nom || !payload.prenom) throw new Error("Le nom et le prénom du souscripteur sont obligatoires.");
    if (!payload.cin_passeport) throw new Error("Le numéro CIN ou passeport est obligatoire.");
    const duplicate = db.clients.find(function (c) {
      return c.id !== payload.id && String(c.cin_passeport).toLowerCase() === String(payload.cin_passeport).toLowerCase();
    });
    if (duplicate) throw new Error("Un client possède déjà ce numéro CIN / passeport.");
    if (payload.id) {
      const client = db.clients.find(function (c) { return c.id === payload.id; });
      if (!client) throw new Error("Client introuvable.");
      Object.assign(client, payload);
      persist(db);
      return enrichClient(client, db);
    }
    const numero = nextReference("demande", db);
    let seq = 1;
    db.clients.forEach(function (c) { const n = parseInt(String(c.id).replace("CLI-", ""), 10); if (!isNaN(n) && n >= seq) seq = n + 1; });
    const client = Object.assign({}, payload, {
      id: "CLI-" + pad(seq, 3),
      numero_demande: numero,
      numero_client: numero.replace("DEM", "CLI"),
      date_inscription: payload.date_inscription || todayISO(),
      statut: payload.statut || "Actif",
      utilisateur_id: payload.utilisateur_id || null
    });
    db.clients.push(client);
    persist(db);
    return enrichClient(client, db);
  }

  /*===== المركبات والسائقون =====*/
  function enrichVehicule(vehicle, db) {
    const data = db || loadDb();
    const client = data.clients.find(function (c) { return c.id === vehicle.client_id; });
    return Object.assign({}, vehicle, {
      client_nom: client ? client.prenom + " " + client.nom : "—",
      conducteurs: vehicle.conducteurs || []
    });
  }
  function getVehicules() {
    const db = loadDb();
    return db.vehicules.map(function (v) { return enrichVehicule(v, db); });
  }
  function getVehicule(id) {
    const db = loadDb();
    const vehicle = db.vehicules.find(function (v) { return v.id === id; });
    return vehicle ? enrichVehicule(vehicle, db) : null;
  }
  function getVehiculesByClient(clientId) {
    const db = loadDb();
    return db.vehicules.filter(function (v) { return v.client_id === clientId; }).map(function (v) { return enrichVehicule(v, db); });
  }
  function saveVehicule(payload) {
    const db = loadDb();
    if (!payload.client_id) throw new Error("Veuillez sélectionner le client propriétaire.");
    if (!payload.immatriculation) throw new Error("L'immatriculation est obligatoire.");
    const duplicate = db.vehicules.find(function (v) {
      return v.id !== payload.id && String(v.immatriculation).toUpperCase() === String(payload.immatriculation).toUpperCase();
    });
    if (duplicate) throw new Error("Cette immatriculation est déjà enregistrée.");
    if (payload.id) {
      const vehicle = db.vehicules.find(function (v) { return v.id === payload.id; });
      if (!vehicle) throw new Error("Véhicule introuvable.");
      Object.assign(vehicle, payload);
      persist(db);
      return enrichVehicule(vehicle, db);
    }
    let max = 0;
    db.vehicules.forEach(function (v) { const n = parseInt(String(v.id).replace("VEH-", ""), 10); if (!isNaN(n) && n > max) max = n; });
    const vehicle = Object.assign({}, payload, { id: "VEH-" + pad(max + 1, 3), statut: payload.statut || "Assuré", conducteurs: payload.conducteurs || [] });
    db.vehicules.push(vehicle);
    persist(db);
    return enrichVehicule(vehicle, db);
  }

  /*===== العروض =====*/
  function enrichDevis(item, db) {
    const data = db || loadDb();
    const client = data.clients.find(function (c) { return c.id === item.client_id; });
    const vehicle = data.vehicules.find(function (v) { return v.id === item.vehicule_id; });
    return Object.assign({}, item, {
      statut: effectiveDevisStatut(item),
      client_nom: client ? client.prenom + " " + client.nom : "—",
      client: client || null,
      vehicule: vehicle || null,
      vehicule_libelle: vehicle ? vehicle.marque + " " + vehicle.modele : "—",
      immatriculation: vehicle ? vehicle.immatriculation : "—",
      jours_restants: Math.max(0, daysBetween(todayISO(), item.date_validite))
    });
  }
  function getDevis() {
    const db = loadDb();
    return db.devis.map(function (d) { return enrichDevis(d, db); }).sort(function (a, b) { return String(b.date_emission).localeCompare(String(a.date_emission)); });
  }
  function getDevisById(id) {
    const db = loadDb();
    const item = db.devis.find(function (d) { return d.id === id; });
    return item ? enrichDevis(item, db) : null;
  }
  function saveDevis(payload) {
    const db = loadDb();
    if (!payload.client_id) throw new Error("Veuillez sélectionner un client.");
    if (!payload.vehicule_id) throw new Error("Veuillez sélectionner un véhicule.");
    const garanties = (payload.garanties || []).filter(function (g) { return g && g.souscrite !== false; }).map(function (g) {
      return Object.assign({}, g, { prime: Number(g.prime) || 0 });
    });
    if (!garanties.some(function (g) { return g.code === "rc"; })) throw new Error("La garantie Responsabilité civile est obligatoire.");
    const primeNette = garanties.reduce(function (sum, g) { return sum + (Number(g.prime) || 0); }, 0);
    const taxes = Number(payload.taxes) || 0;
    if (taxes < 0) throw new Error("Le montant des taxes ne peut pas être négatif.");
    const emission = payload.date_emission || todayISO();
    const total = primeNette + taxes;
    if (payload.id) {
      const item = db.devis.find(function (d) { return d.id === payload.id; });
      if (!item) throw new Error("Devis introuvable.");
if (effectiveDevisStatut(item) !== "En attente") throw new Error("Un devis accepté ou expiré ne peut plus être modifié.");
      Object.assign(item, payload, { garanties: garanties, prime_nette: primeNette, taxes: taxes, total_ttc: total });
      persist(db);
      return enrichDevis(item, db);
    }
    let max = 0;
    db.devis.forEach(function (d) { const n = parseInt(String(d.id).replace("DEV-", ""), 10); if (!isNaN(n) && n > max) max = n; });
    const item = Object.assign({}, payload, {
      id: "DEV-" + pad(max + 1, 3),
      numero_devis: nextReference("devis", db),
      date_emission: emission,
      date_validite: payload.date_validite || addDaysISO(emission, 30),
      date_acceptation: null,
      statut: "En attente",
      prime_nette: primeNette,
      taxes: taxes,
      total_ttc: total,
      garanties: garanties,
      police_id: null
    });
    db.devis.push(item);
    persist(db);
    return enrichDevis(item, db);
  }
  function accepterDevis(id) {
    const db = loadDb();
    const item = db.devis.find(function (d) { return d.id === id; });
    if (!item) throw new Error("Devis introuvable.");
    if (effectiveDevisStatut(item) === "Expiré") throw new Error("Ce devis a expiré et ne peut plus être accepté.");
    if (item.statut !== "En attente") throw new Error("Seul un devis en attente peut être accepté.");
    item.statut = "Accepté";
    item.date_acceptation = todayISO();
    persist(db);
    return enrichDevis(item, db);
  }
  function updateDevisStatut(id, statut) {
    const db = loadDb();
    const item = db.devis.find(function (d) { return d.id === id; });
    if (!item) throw new Error("Devis introuvable.");
    item.statut = statut;
    persist(db);
    return enrichDevis(item, db);
  }

  /*===== الوثائق =====*/
  function enrichPolice(item, db) {
    const data = db || loadDb();
    const client = data.clients.find(function (c) { return c.id === item.client_id; });
    const vehicle = data.vehicules.find(function (v) { return v.id === item.vehicule_id; });
    const devis = data.devis.find(function (d) { return d.id === item.devis_id; });
    return Object.assign({}, item, {
      client: client || null,
      client_nom: client ? client.prenom + " " + client.nom : "—",
      vehicule: vehicle || null,
      vehicule_libelle: vehicle ? vehicle.marque + " " + vehicle.modele : "—",
      immatriculation: vehicle ? vehicle.immatriculation : "—",
      devis: devis || null,
      jours_restants: daysBetween(todayISO(), item.date_fin),
      garanties: item.garanties || (devis ? devis.garanties : [])
    });
  }
  function getPolices() {
    const db = loadDb();
    return db.polices.map(function (p) { return enrichPolice(p, db); }).sort(function (a, b) { return String(b.date_emission).localeCompare(String(a.date_emission)); });
  }
  function getPoliceById(id) {
    const db = loadDb();
    const item = db.polices.find(function (p) { return p.id === id; });
    return item ? enrichPolice(item, db) : null;
  }
  function creerPoliceDepuisDevis(devisId, options) {
    const db = loadDb();
    const devis = db.devis.find(function (d) { return d.id === devisId; });
    if (!devis) throw new Error("Devis introuvable.");
    if (effectiveDevisStatut(devis) !== "Accepté") throw new Error("Le devis doit être accepté avant de créer une police.");
    if (db.polices.some(function (p) { return p.devis_id === devisId; })) throw new Error("Une police existe déjà pour ce devis.");
    const start = (options && options.date_debut) || todayISO();
    if (!/^\d{4}-\d{2}-\d{2}$/.test(start)) throw new Error("La date de début de police est invalide.");
    const vehicle = db.vehicules.find(function (v) { return v.id === devis.vehicule_id; });
    let max = 0;
    db.polices.forEach(function (p) { const n = parseInt(String(p.id).replace("POL-", ""), 10); if (!isNaN(n) && n > max) max = n; });
    const police = {
      id: "POL-" + pad(max + 1, 3),
      numero_police: nextReference("police", db),
      devis_id: devis.id,
      client_id: devis.client_id,
      vehicule_id: devis.vehicule_id,
      date_emission: todayISO(),
      date_debut: start,
      date_fin: addDaysISO(addYearsISO(start, 1), -1),
      statut: "En attente de paiement",
      prime_ttc: devis.total_ttc,
      mode_reglement: (options && options.mode_reglement) || "Virement",
      signataire: (options && options.signataire) || "Mustapha Kassimi",
      agence: devis.agence,
      usage: vehicle ? vehicle.usage : "Tourisme",
      garanties: devis.garanties.map(function (g) { return Object.assign({}, g); })
    };
    db.polices.push(police);
    devis.police_id = police.id;
    persist(db);
    return enrichPolice(police, db);
  }

  function updatePolice(id, payload) {
const db = loadDb();
const item = db.polices.find(function (p) { return p.id === id; });
if (!item) throw new Error("Police introuvable.");
if (item.statut !== "En attente de paiement") throw new Error("Une police payée ou active ne peut plus être modifiée.");
const start = String(payload.date_debut || item.date_debut || "").slice(0, 10);
if (!/^\d{4}-\d{2}-\d{2}$/.test(start)) throw new Error("La date de début de police est invalide.");
if (!payload.mode_reglement) throw new Error("Le mode de règlement est obligatoire.");
if (!payload.signataire) throw new Error("Le signataire est obligatoire.");
item.date_debut = start;
item.date_fin = addDaysISO(addYearsISO(start, 1), -1);
item.mode_reglement = payload.mode_reglement;
item.signataire = payload.signataire;
persist(db);
return enrichPolice(item, db);
}
function deleteDevis(id) {
const db = loadDb();
const index = db.devis.findIndex(function (d) { return d.id === id; });
if (index === -1) throw new Error("Devis introuvable.");
const item = db.devis[index];
if (effectiveDevisStatut(item) !== "En attente" && effectiveDevisStatut(item) !== "Expiré") throw new Error("Un devis accepté ne peut pas être supprimé.");
if (item.police_id) throw new Error("Ce devis est déjà rattaché à une police.");
db.devis.splice(index, 1);
persist(db);
return { id: id };
}
function deletePolice(id) {
const db = loadDb();
const index = db.polices.findIndex(function (p) { return p.id === id; });
if (index === -1) throw new Error("Police introuvable.");
const item = db.polices[index];
if (item.statut !== "En attente de paiement") throw new Error("Une police active, payée ou expirée ne peut pas être supprimée.");
db.polices.splice(index, 1);
db.devis.forEach(function (d) { if (d.police_id === id) d.police_id = null; });
persist(db);
return { id: id };
}

/*===== الأداءات والوصولات =====*/
  function enrichPaiement(item, db) {
    const data = db || loadDb();
    const police = data.polices.find(function (p) { return p.id === item.police_id; });
    const client = data.clients.find(function (c) { return c.id === item.client_id; });
    const vehicle = data.vehicules.find(function (v) { return v.id === item.vehicule_id; });
    return Object.assign({}, item, {
      police: police || null,
      numero_police: police ? police.numero_police : "—",
      client: client || null,
      client_nom: client ? client.prenom + " " + client.nom : "—",
      vehicule: vehicle || null,
      vehicule_libelle: vehicle ? vehicle.marque + " " + vehicle.modele : "—",
      immatriculation: vehicle ? vehicle.immatriculation : "—"
    });
  }
  function getPaiements() {
    const db = loadDb();
    return db.paiements.map(function (p) { return enrichPaiement(p, db); }).sort(function (a, b) { return String(b.date_paiement).localeCompare(String(a.date_paiement)); });
  }
  function getPaiementById(id) {
    const db = loadDb();
    const item = db.paiements.find(function (p) { return p.id === id; });
    return item ? enrichPaiement(item, db) : null;
  }
  function savePaiement(payload) {
    const db = loadDb();
    const police = db.polices.find(function (p) { return p.id === payload.police_id; });
    if (!police) throw new Error("Veuillez sélectionner une police.");
    if (police.statut === "Expirée") throw new Error("Cette police est expirée et ne peut plus être réglée.");
    const amount = Number(payload.montant_ttc);
    if (!amount || amount <= 0) throw new Error("Le montant du paiement doit être supérieur à zéro.");
    const mode = payload.mode || "Virement";
    const reference = payload.reference || (mode === "Espèces" ? "Caisse " + pad(new Date().getHours(), 2) : "");
    if (mode === "Virement" && !reference) throw new Error("La référence du virement est obligatoire.");
    let max = 0;
    db.paiements.forEach(function (p) { const n = parseInt(String(p.id).replace("PAY-", ""), 10); if (!isNaN(n) && n > max) max = n; });
    const paiement = {
      id: "PAY-" + pad(max + 1, 3),
      numero_recu: nextReference("recu", db),
      police_id: police.id,
      client_id: police.client_id,
      vehicule_id: police.vehicule_id,
      nature: payload.nature || "Prime annuelle",
      periode: police.date_debut + " au " + police.date_fin,
      montant_ttc: amount,
      mode: mode,
      reference: reference,
      date_paiement: payload.date_paiement || todayISO(),
      statut: "Payé",
      caissier: payload.caissier || "Nadia Berrada",
      agence: police.agence
    };
    db.paiements.push(paiement);
    if (police.statut === "En attente de paiement") {
      police.statut = "Active";
      police.date_activation = paiement.date_paiement;
    }
    persist(db);
    return enrichPaiement(paiement, db);
  }

  /*===== الحوادث =====*/
  const ETAPES_SINISTRE = ["Réception", "Pièces vérifiées", "Expertise", "Clôturé"];
  function enrichSinistre(item, db) {
    const data = db || loadDb();
    const client = data.clients.find(function (c) { return c.id === item.client_id; });
    const vehicle = data.vehicules.find(function (v) { return v.id === item.vehicule_id; });
    const police = data.polices.find(function (p) { return p.id === item.police_id; });
    return Object.assign({}, item, {
      client: client || null,
      client_nom: client ? client.prenom + " " + client.nom : "—",
      vehicule: vehicle || null,
      vehicule_libelle: vehicle ? vehicle.marque + " " + vehicle.modele : "—",
      immatriculation: vehicle ? vehicle.immatriculation : "—",
      police: police || null,
      numero_police: police ? police.numero_police : "—",
      etape_index: Math.max(0, ETAPES_SINISTRE.indexOf(item.etape)),
      etapes: ETAPES_SINISTRE.slice(),
      pieces_jointes: item.pieces_jointes || []
    });
  }
  function getSinistres() {
    const db = loadDb();
    return db.sinistres.map(function (s) { return enrichSinistre(s, db); }).sort(function (a, b) { return String(b.date_declaration).localeCompare(String(a.date_declaration)); });
  }
  function getSinistreById(id) {
    const db = loadDb();
    const item = db.sinistres.find(function (s) { return s.id === id; });
    return item ? enrichSinistre(item, db) : null;
  }
  function saveSinistre(payload) {
    const db = loadDb();
    const police = db.polices.find(function (p) { return p.id === payload.police_id; });
    if (!police) throw new Error("Veuillez sélectionner une police active.");
    if (police.statut !== "Active") throw new Error("Le sinistre doit être rattaché à une police active.");
    if (!payload.date_sinistre) throw new Error("La date du sinistre est obligatoire.");
    if (payload.date_sinistre < police.date_debut || payload.date_sinistre > police.date_fin) {
      throw new Error("La date du sinistre doit être comprise dans la période de la police sélectionnée.");
    }
    if (payload.date_sinistre > todayISO()) throw new Error("La date du sinistre ne peut pas être dans le futur.");
    if (!payload.engagement) throw new Error("Vous devez certifier l'exactitude des informations sur l'honneur.");
    let max = 0;
    db.sinistres.forEach(function (s) { const n = parseInt(String(s.id).replace("SIN-", ""), 10); if (!isNaN(n) && n > max) max = n; });
    const sinistre = Object.assign({}, payload, {
      id: "SIN-" + pad(max + 1, 3),
      numero_sinistre: nextReference("sinistre", db),
      date_declaration: todayISO(),
      client_id: police.client_id,
      vehicule_id: police.vehicule_id,
      statut: "En cours",
      etape: "Réception",
      gestionnaire: payload.gestionnaire || "Yassine Amrani",
      gestionnaire_telephone: payload.gestionnaire_telephone || "0600000000",
      prochaine_etape: "Vérification des pièces justificatives",
      date_prochaine_etape: addDaysISO(todayISO(), 5),
      constat: payload.constat || {},
      pieces_jointes: payload.pieces_jointes || [],
      suivi: [{ etape: "Réception", date: todayISO(), note: "Dossier enregistré et accusé de réception généré." }]
    });
    db.sinistres.push(sinistre);
    persist(db);
    return enrichSinistre(sinistre, db);
  }
  function updateSinistreEtape(id, etape, note) {
    if (!ETAPES_SINISTRE.includes(etape)) throw new Error("Étape de sinistre invalide.");
    const db = loadDb();
    const item = db.sinistres.find(function (s) { return s.id === id; });
    if (!item) throw new Error("Sinistre introuvable.");
    item.etape = etape;
    item.suivi = item.suivi || [];
    const exists = item.suivi.some(function (step) { return step.etape === etape; });
    if (!exists) item.suivi.push({ etape: etape, date: todayISO(), note: note || "Étape mise à jour par le gestionnaire." });
    if (etape === "Clôturé") {
      item.statut = "Clôturé";
      item.prochaine_etape = "Dossier clôturé";
      item.date_prochaine_etape = null;
    } else {
      item.statut = "En cours";
      item.prochaine_etape = "Poursuite du traitement du dossier";
    }
    persist(db);
    return enrichSinistre(item, db);
  }

  /*===== الحذف مع الحفاظ على تماسك البيانات =====*/
function deletePaiement(id) {
const db = loadDb();
const index = db.paiements.findIndex(function (p) { return p.id === id; });
if (index === -1) throw new Error("Paiement introuvable.");
const item = db.paiements[index];
db.paiements.splice(index, 1);
const remaining = db.paiements.some(function (p) { return p.police_id === item.police_id; });
if (!remaining) {
const police = db.polices.find(function (p) { return p.id === item.police_id; });
if (police && police.statut === "Active") {
police.statut = "En attente de paiement";
delete police.date_activation;
}
}
persist(db);
return { id: id };
}
function deleteSinistre(id) {
const db = loadDb();
const index = db.sinistres.findIndex(function (s) { return s.id === id; });
if (index === -1) throw new Error("Sinistre introuvable.");
db.sinistres.splice(index, 1);
persist(db);
return { id: id };
}
function deleteUtilisateur(id) {
const db = loadDb();
const index = db.utilisateurs.findIndex(function (u) { return u.id === id; });
if (index === -1) throw new Error("Compte introuvable.");
const user = db.utilisateurs[index];
if (user.role === "administrateur" && user.statut === "Actif") {
const admins = db.utilisateurs.filter(function (u) { return u.role === "administrateur" && u.statut === "Actif"; }).length;
if (admins <= 1) throw new Error("Le dernier administrateur actif ne peut pas être supprimé.");
}
db.clients.forEach(function (c) { if (c.utilisateur_id === id) c.utilisateur_id = null; });
db.utilisateurs.splice(index, 1);
persist(db);
return { id: id };
}
function deleteVehicule(id) {
const db = loadDb();
const index = db.vehicules.findIndex(function (v) { return v.id === id; });
if (index === -1) throw new Error("Véhicule introuvable.");
const devis = db.devis.filter(function (d) { return d.vehicule_id === id; });
const devisIds = devis.map(function (d) { return d.id; });
const polices = db.polices.filter(function (p) { return p.vehicule_id === id || devisIds.indexOf(p.devis_id) !== -1; });
const policeIds = polices.map(function (p) { return p.id; });
const paiements = db.paiements.filter(function (p) { return p.vehicule_id === id || policeIds.indexOf(p.police_id) !== -1; });
const sinistres = db.sinistres.filter(function (s) { return s.vehicule_id === id || policeIds.indexOf(s.police_id) !== -1; });
db.paiements = db.paiements.filter(function (p) { return paiements.indexOf(p) === -1; });
db.sinistres = db.sinistres.filter(function (s) { return sinistres.indexOf(s) === -1; });
db.polices = db.polices.filter(function (p) { return polices.indexOf(p) === -1; });
db.devis = db.devis.filter(function (d) { return d.vehicule_id !== id; });
db.vehicules.splice(index, 1);
persist(db);
return { id: id, devis: devis.length, polices: polices.length, paiements: paiements.length, sinistres: sinistres.length };
}
function deleteClient(id) {
const db = loadDb();
const index = db.clients.findIndex(function (c) { return c.id === id; });
if (index === -1) throw new Error("Client introuvable.");
const vehicules = db.vehicules.filter(function (v) { return v.client_id === id; });
const vehiculeIds = vehicules.map(function (v) { return v.id; });
const devis = db.devis.filter(function (d) { return d.client_id === id || vehiculeIds.indexOf(d.vehicule_id) !== -1; });
const devisIds = devis.map(function (d) { return d.id; });
const polices = db.polices.filter(function (p) { return p.client_id === id || vehiculeIds.indexOf(p.vehicule_id) !== -1 || devisIds.indexOf(p.devis_id) !== -1; });
const policeIds = polices.map(function (p) { return p.id; });
const paiements = db.paiements.filter(function (p) { return p.client_id === id || vehiculeIds.indexOf(p.vehicule_id) !== -1 || policeIds.indexOf(p.police_id) !== -1; });
const sinistres = db.sinistres.filter(function (s) { return s.client_id === id || vehiculeIds.indexOf(s.vehicule_id) !== -1 || policeIds.indexOf(s.police_id) !== -1; });
db.utilisateurs.forEach(function (u) { if (u.client_id === id) u.client_id = null; });
db.clients.forEach(function (c) { if (c.utilisateur_id && db.utilisateurs.every(function (u) { return u.id !== c.utilisateur_id; })) c.utilisateur_id = null; });
db.paiements = db.paiements.filter(function (p) { return paiements.indexOf(p) === -1; });
db.sinistres = db.sinistres.filter(function (s) { return sinistres.indexOf(s) === -1; });
db.polices = db.polices.filter(function (p) { return polices.indexOf(p) === -1; });
db.devis = db.devis.filter(function (d) { return devis.indexOf(d) === -1; });
db.vehicules = db.vehicules.filter(function (v) { return vehiculeIds.indexOf(v.id) === -1; });
db.clients.splice(index, 1);
persist(db);
return { id: id, vehicules: vehicules.length, devis: devis.length, polices: polices.length, paiements: paiements.length, sinistres: sinistres.length };
}

/*===== لوحة القيادة والإحصاءات =====*/
  function getDashboardData(role, clientId) {
    const db = loadDb();
    const scoped = role === "client";
    const polices = db.polices.filter(function (p) { return !scoped || p.client_id === clientId; });
    const paiements = db.paiements.filter(function (p) { return !scoped || p.client_id === clientId; });
    const devis = db.devis.filter(function (d) { return !scoped || d.client_id === clientId; });
    const sinistres = db.sinistres.filter(function (s) { return !scoped || s.client_id === clientId; });
    const activePolicies = polices.filter(function (p) { return p.statut === "Active" && p.date_fin >= todayISO(); });
    const openClaims = sinistres.filter(function (s) { return s.etape !== "Clôturé"; });
    const pendingDevis = devis.filter(function (d) { return effectiveDevisStatut(d) === "En attente"; });
    const primes = paiements.reduce(function (sum, p) { return sum + (Number(p.montant_ttc) || 0); }, 0);
    const stages = ETAPES_SINISTRE.map(function (step) {
      return { etape: step, count: sinistres.filter(function (s) { return s.etape === step; }).length };
    });
    const limit = addDaysISO(todayISO(), 60);
    const echeances = activePolicies.filter(function (p) { return p.date_fin <= limit; })
      .map(function (p) { return enrichPolice(p, db); })
      .sort(function (a, b) { return String(a.date_fin).localeCompare(String(b.date_fin)); });
    return {
      stats: {
        polices_actives: activePolicies.length,
        primes_encaissees: primes,
        sinistres_ouverts: openClaims.length,
        devis_en_attente: pendingDevis.length
      },
      stages: stages,
      echeances: echeances,
      total_sinistres: sinistres.length
    };
  }
  function getEcheances(days, clientId) {
    const db = loadDb();
    const limit = addDaysISO(todayISO(), days || 60);
    return db.polices.filter(function (p) {
      return p.statut === "Active" && p.date_fin >= todayISO() && p.date_fin <= limit && (!clientId || p.client_id === clientId);
    }).map(function (p) { return enrichPolice(p, db); }).sort(function (a, b) { return String(a.date_fin).localeCompare(String(b.date_fin)); });
  }

  function updateProfil(id, payload) {
    const db = loadDb();
    const user = db.utilisateurs.find(function (u) { return u.id === id; });
    if (!user) throw new Error("Compte introuvable.");
    const email = String(payload.email || "").trim().toLowerCase();
    if (!email) throw new Error("L'adresse e-mail est obligatoire.");
    const duplicate = db.utilisateurs.find(function (u) { return String(u.email).toLowerCase() === email && u.id !== id; });
    if (duplicate) throw new Error("Cette adresse e-mail est déjà utilisée par un autre compte.");
    user.nom_complet = String(payload.nom_complet || user.nom_complet).trim();
    user.email = email;
    user.telephone = String(payload.telephone || "").trim();
    if (payload.agence) user.agence = payload.agence;
    if (payload.fonction !== undefined) user.fonction = String(payload.fonction || "").trim();
    if (payload.avatar !== undefined) user.avatar = String(payload.avatar || "");
    persist(db);
    return publicUser(user);
  }

  /*===== تفضيلات الحساب والأمان =====*/
  function updatePreferences(id, payload) {
    const db = loadDb();
    const user = db.utilisateurs.find(function (u) { return u.id === id; });
    if (!user) throw new Error("Compte introuvable.");
    const prefs = Object.assign({ theme: "light", accent: "blue", emailAlerts: true, twoFactor: false }, user.preferences || {});
    if (payload && (payload.theme === "light" || payload.theme === "dark")) prefs.theme = payload.theme;
    if (payload && ["blue", "green", "red", "amber", "violet"].includes(payload.accent)) prefs.accent = payload.accent;
    if (payload && payload.emailAlerts !== undefined) prefs.emailAlerts = !!payload.emailAlerts;
    user.preferences = prefs;
    persist(db);
    return publicUser(user);
  }

  function verifyPassword(id, motDePasse) {
    const user = loadDb().utilisateurs.find(function (u) { return u.id === id; });
    if (!user) return false;
    return String(user.mot_de_passe) === String(motDePasse || "");
  }

  function setTwoFactor(id, code) {
    const db = loadDb();
    const user = db.utilisateurs.find(function (u) { return u.id === id; });
    if (!user) throw new Error("Compte introuvable.");
    const prefs = Object.assign({ theme: "light", accent: "blue", emailAlerts: true, twoFactor: false }, user.preferences || {});
    if (code) {
      if (!/^\d{6}$/.test(String(code))) throw new Error("Le code de sécurité doit contenir exactement 6 chiffres.");
      prefs.twoFactor = true;
      prefs.twoFactorCode = String(code);
    } else {
      prefs.twoFactor = false;
      delete prefs.twoFactorCode;
    }
    user.preferences = prefs;
    persist(db);
    return publicUser(user);
  }

  function verifyTwoFactor(id, code) {
    const db = loadDb();
    const user = db.utilisateurs.find(function (u) { return u.id === id; });
    if (!user) return { ok: false, message: "Compte introuvable." };
    const prefs = user.preferences || {};
    if (!prefs.twoFactor) return { ok: false, message: "La double authentification n'est pas active sur ce compte." };
    if (String(prefs.twoFactorCode || "") !== String(code || "")) {
      return { ok: false, message: "Code de sécurité incorrect. Vérifiez les 6 chiffres saisis." };
    }
    user.dernier_acces = nowStamp();
    persist(db);
    return { ok: true, user: publicUser(user) };
  }

  function changerMotDePasse(id, actuel, nouveau) {
    const db = loadDb();
    const user = db.utilisateurs.find(function (u) { return u.id === id; });
    if (!user) throw new Error("Compte introuvable.");
    if (String(user.mot_de_passe) !== String(actuel || "")) throw new Error("Le mot de passe actuel est incorrect.");
    const min = (window.SabilSettings && window.SabilSettings.get("securite.motDePasseMin", 8)) || 8;
    if (!nouveau || String(nouveau).length < min) throw new Error("Le nouveau mot de passe doit contenir au moins " + min + " caractères.");
    user.mot_de_passe = String(nouveau);
    persist(db);
    return true;
  }

  function exportData() { return clone(loadDb()); }

  function importData(payload) {
    if (!payload || typeof payload !== "object" || !payload.clients || !payload.utilisateurs) {
      throw new Error("Fichier invalide : les collections clients et utilisateurs sont requises.");
    }
    const next = {
      clients: payload.clients || [], vehicules: payload.vehicules || [], devis: payload.devis || [],
      polices: payload.polices || [], paiements: payload.paiements || [], sinistres: payload.sinistres || [],
      utilisateurs: payload.utilisateurs || [], registration_requests: payload.registration_requests || []
    };
    normalizeAgences(next);
    persist(next, { silent: true });
    if (window.SabilAudit && window.SabilAudit.record) {
      window.SabilAudit.record({
        action: "Importation",
        entity: "Données",
        label: "Sauvegarde JSON",
        detail: "Restauration complète de la base depuis un fichier."
      });
    }
    return true;
  }

  function reset() {
    memoryDb = seedData();
    normalizeAgences(memoryDb);
    try { window.localStorage.setItem(DB_KEY, JSON.stringify(memoryDb)); } catch (error) { /* ignore */ }
    if (window.SabilAudit && window.SabilAudit.record) {
      window.SabilAudit.record({
        action: "Réinitialisation",
        entity: "Données",
        label: "Base de démonstration",
        detail: "Toutes les données ont été remplacées par le jeu de démonstration."
      });
    }
    return true;
  }

  const API = {
    getAgences: getAgences,
    getGarantiesCatalogue: getGarantiesCatalogue,
    getUtilisateurs: getUtilisateurs,
    getUtilisateur: getUtilisateur,
    authenticate: authenticate,
    saveUtilisateur: saveUtilisateur,
    updateProfil: updateProfil,
    changerMotDePasse: changerMotDePasse,
    updatePreferences: updatePreferences,
    verifyPassword: verifyPassword,
    setTwoFactor: setTwoFactor,
    verifyTwoFactor: verifyTwoFactor,
    exportData: exportData,
    importData: importData,
    toggleUtilisateur: toggleUtilisateur,
    getDemandesInscription: getDemandesInscription,
    createDemandeInscription: createDemandeInscription,
    traiterDemandeInscription: traiterDemandeInscription,
  deleteUtilisateur: deleteUtilisateur,
    getClients: getClients,
    getClient: getClient,
    saveClient: saveClient,
  deleteClient: deleteClient,
    getVehicules: getVehicules,
    getVehicule: getVehicule,
    getVehiculesByClient: getVehiculesByClient,
    saveVehicule: saveVehicule,
  deleteVehicule: deleteVehicule,
    getDevis: getDevis,
    getDevisById: getDevisById,
    saveDevis: saveDevis,
    accepterDevis: accepterDevis,
    updateDevisStatut: updateDevisStatut,
  deleteDevis: deleteDevis,
    getPolices: getPolices,
    getPoliceById: getPoliceById,
    creerPoliceDepuisDevis: creerPoliceDepuisDevis,
  updatePolice: updatePolice,
  deletePolice: deletePolice,
    getPaiements: getPaiements,
    getPaiementById: getPaiementById,
    savePaiement: savePaiement,
  deletePaiement: deletePaiement,
    getSinistres: getSinistres,
    getSinistreById: getSinistreById,
    saveSinistre: saveSinistre,
    updateSinistreEtape: updateSinistreEtape,
  deleteSinistre: deleteSinistre,
    getDashboardData: getDashboardData,
    getEcheances: getEcheances,
    getEtapesSinistre: function () { return ETAPES_SINISTRE.slice(); },
    nextReference: nextReference,
    todayISO: todayISO,
    addDaysISO: addDaysISO,
    reset: reset
  };

  ensure();
  return API;
})();
