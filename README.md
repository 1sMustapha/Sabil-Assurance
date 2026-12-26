<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/logo-sabil-white.png">
  <img src="assets/logo-sabil.png" alt="Sabil Assurance" width="260">
</picture>

### Roulez l'esprit tranquille, nous nous occupons du reste.

**Site vitrine + espace de gestion pour une agence d'assurance automobile à Berrechid (Maroc).**

[![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)](https://developer.mozilla.org/fr/docs/Web/HTML)
[![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)](https://developer.mozilla.org/fr/docs/Web/CSS)
[![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)](https://developer.mozilla.org/fr/docs/Web/JavaScript)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS_CDN-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Vibe Coding](https://img.shields.io/badge/Conçu_en-Vibe_Coding_avec_l'IA-7c3aed?style=for-the-badge)](#-mon-premier-projet-en-vibe-coding)

</div>

---

## 🎥 Démonstration vidéo

<p align="center">
  <img src="assets/video/demo-sabil-assurance.webp" alt="Démonstration vidéo de Sabil Assurance" width="900">
</p>

<p align="center">
  <a href="assets/video/demo-sabil-assurance.mp4"><b>▶ Vidéo complète avec son (MP4)</b></a>
</p>

---

## 📌 Présentation

**Sabil Assurance** réunit deux parties :

1. **Un site vitrine** : présentation de l'agence, services, formules d'assurance auto, garanties, avis clients, agence et formulaire de contact.
2. **Un espace de gestion** : suivi du cycle de vie d'un contrat auto : **Client → Véhicule → Devis → Police → Paiement → Sinistre**.

Le projet est **100 % front-end** (HTML, CSS, JavaScript, sans framework ni étape de build). Les données sont enregistrées **localement dans le navigateur** (`localStorage`).

> **Statut :** version front-end fonctionnelle. Le backend et la base de données seront ajoutés après la phase d'analyse **MERISE**.

---

## 🌟 Mon premier projet en Vibe Coding

**Sabil Assurance est mon premier projet réalisé en *vibe coding* avec l'intelligence artificielle.**

Le *vibe coding* consiste à décrire ce que l'on veut, laisser l'IA générer le code, puis tester, corriger et améliorer le résultat. Ce projet montre comment une idée claire peut devenir une application concrète quand on utilise l'IA comme partenaire de développement : l'important reste de savoir **quoi** construire, **pour qui** et **pourquoi**.

---

## 🎯 Le rôle du projet

| Pour qui ? | Ce que le projet apporte |
|---|---|
| **Le visiteur** | Découvrir l'agence, les formules et les garanties, demander un devis ou contacter l'agence. |
| **Le client** | Accéder à son espace : ses voitures, ses contrats, ses sinistres. |
| **L'agent** | Gérer les clients, véhicules, devis, polices et paiements. |
| **Le gestionnaire sinistres** | Suivre les déclarations, les expertises et les étapes de traitement. |
| **L'administrateur** | Superviser l'activité, les utilisateurs, la sécurité et les paramètres. |

---

## ✨ Fonctionnalités

### Site vitrine (`index.html`)
- Présentation complète : services, formules, étapes, garanties, avis, agence, contact, FAQ.
- Mode clair / mode sombre, menu mobile, animations au défilement.
- Formulaire de contact avec validation des champs.

### Espace de gestion
- **Authentification** : session avec expiration, blocage après plusieurs tentatives, vérification en deux étapes (2FA).
- **Tableau de bord** : indicateurs clés et activité récente.
- **Gestion complète (CRUD)** : clients, véhicules, devis, polices, paiements, sinistres, utilisateurs.
- **Devis & polices** : calcul des primes, garanties, taxes, total TTC, conversion d'un devis en police.
- **Sinistres** : déclaration, constat amiable, pièces jointes, suivi par étapes.
- **Documents imprimables** : devis, attestation, déclaration, constat, reçu, accusé, fiche client, fiche véhicule.
- **Recherche, filtres, tri et pagination** dans les tableaux.
- **Super admin** : identité du site, coordonnées, apparence, modules, sécurité, permissions, sauvegardes, journal d'audit.

---

## 👥 Rôles et accès

| Rôle | Accès principaux |
|---|---|
| **Administrateur** | Tout l'espace, plus utilisateurs, super admin et paramètres. |
| **Agent** | Clients, véhicules, devis, polices, paiements. |
| **Gestionnaire sinistres** | Sinistres uniquement. |
| **Client** | Mes voitures, mes contrats, mes sinistres. |

### 🔑 Comptes de démonstration

| Rôle | E-mail | Mot de passe |
|---|---|---|
| Administrateur | `admin@admin.com` | `admin` |
| Agent | `agent@sabil.ma` | `demo1234` |
| Gestionnaire sinistres | `sinistres@sabil.ma` | `demo1234` |
| Client | `client@sabil.ma` | `demo1234` |

> Ces comptes et ces données servent uniquement à la démonstration.

---

## 🗂️ Pages du projet

| Page | Rôle |
|---|---|
| `index.html` | Site vitrine de l'agence |
| `login.html` | Connexion à l'espace |
| `dashboard.html` | Tableau de bord |
| `clients.html` | Gestion des clients |
| `vehicules.html` | Gestion des véhicules |
| `mes-vehicules.html` | Véhicules du client |
| `devis.html` | Devis d'assurance |
| `polices.html` | Polices (contrats) |
| `paiements.html` | Paiements et reçus |
| `sinistres.html` | Déclarations et suivi des sinistres |
| `utilisateurs.html` | Comptes utilisateurs (admin) |
| `profil.html` | Modifier mon profil |
| `securite.html` | Sécurité du compte |
| `preferences.html` | Préférences d'affichage |
| `super-admin.html` | Administration avancée du site |

---

## 🎨 Design

- Style épuré inspiré d'Apple : espace, typographie claire, hiérarchie nette.
- Une seule couleur d'accent : `#0066cc` (liens sur fond sombre : `#2997ff`, focus : `#0071e3`).
- Palette neutre : blanc, papier `#f5f5f7`, presque noir. Boutons en pilule, une seule ombre.
- Mode clair / sombre, mobile-first, responsive (1440, 1068, 834, 640, 480 px).
- Accessible : rôles ARIA, navigation au clavier, contrastes soignés.
- Barre latérale rétractable en mode bureau, avec mémorisation du choix.

---

## 🛠️ Stack technique

| Élément | Choix |
|---|---|
| Structure | **HTML5** sémantique |
| Style | **CSS3** personnalisé + **Tailwind CSS** (via CDN) |
| Logique | **JavaScript** vanilla, organisé en modules |
| Stockage | **localStorage** du navigateur |
| Outils | Aucun framework, aucun bundler |

Les modules principaux : `config.js` (rôles, pages, droits), `data.js` (données locales), `auth.js` (session, 2FA), `settings.js` (paramètres), `ui.js` (interface, impression), `layout.js` (coquille de l'application), `landing.js` (site vitrine), puis un fichier par page (`clients.js`, `devis.js`, `sinistres.js`…).

---

## 💾 État actuel : front-end et stockage local

- **Technologies** : HTML, CSS et JavaScript, sans serveur ni base de données.
- **Données** : stockées localement dans le navigateur (`localStorage`) : clients, véhicules, devis, polices, paiements, sinistres, utilisateurs, paramètres, journal d'audit.
- **Conséquence** : les données restent sur le poste et le navigateur utilisés.

> ⚠️ Ce n'est pas un système de production : les mots de passe de démonstration sont visibles dans le code, la sécurité réelle sera assurée par le backend.

---

## 🚀 Perspectives : backend, base de données et MERISE

À ce jour, je n'ai pas encore terminé la phase d'analyse du projet : l'étude MERISE et la création des tables de la base de données sont **en cours**. Voici les étapes que je vais réaliser par la suite :

1. **Analyse MERISE** : modélisation du système d'information avec le **MCD** (modèle conceptuel de données) et le **MLD** (modèle logique de données).
2. **Base de données** : création des tables de la base relationnelle à partir du MLD.
3. **Backend** : API et authentification sécurisée, remplacement de `localStorage` par une vraie base de données.
4. **Fonctions avancées** : gestion réelle des rôles, envoi d'e-mails, documents PDF, statistiques.

Une fois cette phase terminée, je modifierai le projet pour lui ajouter une base de données et un stockage côté serveur.

---

## ▶️ Lancer le projet localement

Aucune installation n'est nécessaire.

- **Option 1** : double-cliquer sur `index.html`.
- **Option 2** : lancer un petit serveur local :

```bash
python -m http.server 8080
# ou
npx serve .
```

Puis ouvrir <http://localhost:8080>. Pour l'espace de gestion : ouvrir `login.html` et utiliser un compte de démonstration.

---

## 📁 Arborescence

```text
Sabil-Assurance/
├── index.html            # Site vitrine
├── login.html            # Connexion
├── dashboard.html        # Tableau de bord
├── clients.html          # Clients
├── vehicules.html        # Véhicules
├── mes-vehicules.html    # Mes voitures (client)
├── devis.html            # Devis
├── polices.html          # Polices
├── paiements.html        # Paiements
├── sinistres.html        # Sinistres
├── utilisateurs.html     # Utilisateurs
├── profil.html           # Mon profil
├── securite.html         # Sécurité du compte
├── preferences.html      # Préférences d'affichage
├── super-admin.html      # Super admin
├── css/
│   ├── style.css         # Styles de l'application
│   └── landing.css       # Styles du site vitrine
├── js/                   # Logique (config, data, auth, ui, pages…)
├── assets/               # Logos (couleur, blanc, impression)
└── README.md
```

---

## 👤 Auteur

**Mustapha Kassimi** — GitHub : [@1sMustapha](https://github.com/1sMustapha)

---

<div align="center">

**Sabil Assurance** — *Roulez l'esprit tranquille, nous nous occupons du reste.*

</div>
