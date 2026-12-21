<div align="center">

<img src="assets/logo-sabil.png" alt="Sabil Assurance" width="260">

### Roulez l'esprit tranquille, nous nous occupons du reste.

**Site vitrine + espace de gestion pour une agence d'assurance automobile à Berrechid (Maroc).**

[![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)](https://developer.mozilla.org/fr/docs/Web/HTML)
[![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)](https://developer.mozilla.org/fr/docs/Web/CSS)
[![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)](https://developer.mozilla.org/fr/docs/Web/JavaScript)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS_CDN-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Responsive](https://img.shields.io/badge/Responsive-Mobile--first-0066cc?style=for-the-badge)](#-design--expérience)
[![Vibe Coding](https://img.shields.io/badge/Conçu_en-Vibe_Coding_avec_l'IA-7c3aed?style=for-the-badge)](#-mon-premier-projet-en-vibe-coding)

</div>

---

## 📌 Présentation

**Sabil Assurance** est un projet web complet qui réunit deux univers :

1. **Un site vitrine** moderne pour présenter l'agence, ses services, ses formules d'assurance auto, ses garanties, les avis clients, l'agence et un formulaire de contact.
2. **Un espace de gestion interne** (application web) qui permet de suivre tout le cycle de vie d'un contrat d'assurance automobile :
   **Client → Véhicule → Devis → Police (contrat) → Paiement → Sinistre**.

Le projet est **100 % front-end** : HTML, CSS et JavaScript, sans framework ni étape de build. Les données sont enregistrées **localement dans le navigateur** (`localStorage`).

> **Statut :** version front-end fonctionnelle (prototype avancé). Le backend et la base de données seront ajoutés après la phase d'analyse **MERISE**.

---

## 🌟 Mon premier projet en Vibe Coding

**Sabil Assurance est mon premier projet réalisé en *vibe coding* avec l'intelligence artificielle.**

Le *vibe coding* est une nouvelle façon de développer : on décrit ce que l'on veut, l'IA génère le code, et on guide, teste, corrige et améliore le résultat jusqu'à obtenir un produit qui correspond exactement à l'idée de départ.

Ce projet montre comment un développeur peut, aujourd'hui, transformer une idée en application concrète en s'appuyant sur l'IA :

- **Une idée claire** : digitaliser l'expérience d'une agence d'assurance automobile.
- **Un dialogue continu avec l'IA** : chaque page, chaque fonction et chaque détail de design a été décrit, généré, testé puis affiné.
- **Une démarche moderne** : suivre de près les tendances actuelles du web (design épuré, mobile-first, mode sombre, accessibilité) et utiliser l'IA comme un véritable partenaire de développement.

Ce projet est la preuve que **l'IA ne remplace pas la réflexion** : elle amplifie la capacité à créer. L'important reste de savoir **quoi** construire, **pour qui**, et **pourquoi**.

---

## 🎯 Le rôle du projet

Le projet répond à un besoin réel d'une agence d'assurance automobile :

| Pour qui ? | Ce que le projet apporte |
|---|---|
| **Le visiteur** | Découvrir l'agence, comprendre les formules et garanties, demander un devis ou contacter l'agence. |
| **Le client** | Accéder à son espace personnel : ses voitures, ses contrats, ses sinistres. |
| **L'agent / conseiller** | Gérer les clients, les véhicules, les devis, les polices et les paiements. |
| **Le gestionnaire sinistres** | Suivre les déclarations de sinistres, les expertises et les étapes de traitement. |
| **L'administrateur** | Superviser toute l'activité, gérer les utilisateurs, la sécurité et les paramètres du site. |

---

## ✨ Fonctionnalités

### Site vitrine (`index.html`)
- Page d'accueil complète : services, formules, étapes, garanties, avis, agence, contact, FAQ.
- Design sobre et lisible, inspiré des standards actuels (type Apple).
- Mode clair / mode sombre.
- Menu mobile, navigation fluide, animations d'apparition au défilement.
- Formulaire de contact avec validation des champs en français.

### Espace de gestion
- **Authentification** : connexion, session avec expiration, blocage après plusieurs tentatives, option de vérification en deux étapes (2FA).
- **Tableau de bord** : indicateurs clés et activité récente.
- **Gestion complète (CRUD)** : clients, véhicules, devis, polices, paiements, sinistres, utilisateurs.
- **Devis & polices** : calcul des primes, garanties, taxes, total TTC, conversion d'un devis accepté en police.
- **Sinistres** : déclaration, constat amiable, pièces jointes, suivi par étapes, gestionnaire dédié.
- **Documents imprimables** : devis, attestation, déclaration de sinistre, constat amiable, reçu, accusé, fiche client, fiche véhicule (impression navigateur).
- **Recherche, filtres, tri et pagination** dans les tableaux.
- **Espace client** : mes voitures, mes contrats, mes sinistres.
- **Compte** : modification du profil, sécurité du compte, préférences d'affichage.
- **Super admin** : identité du site, coordonnées de l'agence, apparence, modules et annonces, politique de sécurité, permissions par rôle, sauvegardes des données, journal d'audit.

---

## 👥 Les rôles et les accès

| Rôle | Accès principaux |
|---|---|
| **Administrateur** | Tout l'espace : clients, véhicules, devis, polices, paiements, sinistres, utilisateurs, super admin, paramètres. |
| **Agent / Conseiller** | Clients, véhicules, devis, polices, paiements. |
| **Gestionnaire sinistres** | Sinistres uniquement. |
| **Client** | Mes voitures, mes contrats, mes sinistres. |

Chaque rôle voit un menu adapté et ne peut ouvrir que les pages auxquelles il a droit.

### 🔑 Comptes de démonstration

| Rôle | E-mail | Mot de passe |
|---|---|---|
| Administrateur | `admin@admin.com` | `admin` |
| Agent | `agent@sabil.ma` | `demo1234` |
| Gestionnaire sinistres | `sinistres@sabil.ma` | `demo1234` |
| Client | `client@sabil.ma` | `demo1234` |

> Ces comptes et ces données servent uniquement à la démonstration.

---

## 🗂️ Les pages du projet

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

## 🎨 Design & expérience

- **Style épuré** inspiré d'Apple : beaucoup d'espace, typographie claire, hiérarchie visuelle nette.
- **Une seule couleur d'accent** : `#0066cc` (liens sur fond sombre : `#2997ff`, focus : `#0071e3`).
- **Palette neutre** : blanc, papier `#f5f5f7`, presque noir.
- **Boutons en pilule**, une seule ombre de produit, aucune décoration inutile.
- **Mode clair et mode sombre**, avec logo adapté à chaque thème.
- **Mobile-first** et responsive sur tous les écrans (points de rupture : 1440, 1068, 834, 640, 480 px).
- **Accessibilité** : rôles ARIA, navigation au clavier, libellés en français, contrastes soignés.
- **SEO** : titres, descriptions, image de partage (Open Graph), favicon.
- **Barre latérale rétractable** en mode bureau : icônes seules ou menu complet, avec mémorisation du choix.

---

## 🛠️ Stack technique

| Élément | Choix |
|---|---|
| Structure | **HTML5** sémantique |
| Style | **CSS3** personnalisé + **Tailwind CSS** (via CDN) |
| Logique | **JavaScript** vanilla (modules organisés en `window.Sabil*`) |
| Stockage | **localStorage** du navigateur |
| Outils | Aucun framework, aucun bundler : le projet s'ouvre directement |

### Organisation du JavaScript

| Fichier | Responsabilité |
|---|---|
| `js/config.js` | Configuration : rôles, pages, droits d'accès, thème |
| `js/data.js` | Couche de données (données de démonstration + lecture/écriture locale) |
| `js/auth.js` | Session, connexion, 2FA, tentatives échouées |
| `js/settings.js` | Paramètres du site, identité, sécurité, thème |
| `js/ui.js` | Composants d'interface : icônes, dialogues, notifications, impression |
| `js/layout.js` | Coquille de l'application : barre latérale, barre supérieure, navigation |
| `js/landing.js` | Comportements du site vitrine |
| `js/<page>.js` | Logique propre à chaque page (clients, devis, sinistres, etc.) |

---

## 💾 État actuel : front-end et stockage local

À ce stade, le projet est **uniquement front-end** :

- **Technologies** : HTML, CSS et JavaScript (aucun serveur, aucune base de données).
- **Données** : stockées **localement dans le navigateur** avec `localStorage` (clients, véhicules, devis, polices, paiements, sinistres, utilisateurs, paramètres, journal d'audit).
- **Conséquence** : les données restent sur le poste et le navigateur utilisés. Elles ne sont pas partagées entre appareils.

> ⚠️ Ce n'est pas un système de production : les mots de passe de démonstration sont visibles dans le code et la sécurité réelle sera assurée par le backend.

---

## 🚀 Perspectives : backend, base de données et MERISE

À ce jour, je n'ai pas encore terminé la phase d'analyse du projet : l'étude MERISE et la création des tables de la base de données sont **en cours**. Voici les étapes que je vais réaliser par la suite :

1. **Analyse MERISE** : modélisation du système d'information avec le **MCD** (modèle conceptuel de données) et le **MLD** (modèle logique de données), pour définir les entités, les relations et les règles de gestion.
2. **Base de données** : création des tables de la base relationnelle à partir du MLD.
3. **Backend** : API et authentification sécurisée, remplacement de `localStorage` par une vraie base de données et de vrais appels réseau.
4. **Fonctions avancées** : gestion réelle des rôles, envoi d'e-mails, documents PDF, statistiques.

Une fois cette phase d'analyse terminée, je modifierai le projet pour lui ajouter une base de données et un stockage côté serveur.

---

## ▶️ Lancer le projet localement

Aucune installation n'est nécessaire.

**Option 1 — Ouvrir directement :**
double-cliquer sur `index.html`.

**Option 2 — Avec un petit serveur local (recommandé) :**

```bash
# Avec Python
python -m http.server 8080

# Ou avec Node.js
npx serve .
```

Puis ouvrir : <http://localhost:8080>

Le site vitrine s'affiche sur `index.html`. Pour entrer dans l'espace de gestion : ouvrir `login.html` et utiliser un compte de démonstration.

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

## 🧠 Ce que ce projet m'a appris

- **Concevoir** une expérience complète, du site vitrine à l'espace métier.
- **Structurer** une application en modules clairs et maintenables.
- **Penser produit** : rôles, parcours utilisateur, cohérence, accessibilité, responsive.
- **Collaborer avec l'IA** : formuler des demandes précises, tester, corriger, itérer.
- **Adopter une démarche professionnelle** : partitionner le travail, documenter, préparer la modélisation MERISE.

### 💼 Paragraphe prêt pour LinkedIn

> 🚀 Fier de vous présenter mon premier projet réalisé en **vibe coding** avec l'intelligence artificielle : **Sabil Assurance**, un site vitrine et un espace de gestion pour une agence d'assurance automobile à Berrechid.
>
> Le projet est 100 % front-end (HTML, CSS, JavaScript) et enregistre les données localement dans le navigateur. Il gère les clients, véhicules, devis, polices, paiements et sinistres, avec 4 profils (administrateur, agent, gestionnaire sinistres, client), mode clair/sombre, design responsive et documents imprimables.
>
> Ce projet est ma façon de suivre l'époque : utiliser l'IA comme partenaire de développement pour transformer une idée en application concrète. Prochaine étape : l'analyse **MERISE**, puis le backend et la base de données.
>
> 🔗 Code source : [github.com/1sMustapha/Sabil-Assurance](https://github.com/1sMustapha/Sabil-Assurance)

---

## 👤 Auteur

**Mustapha Kassimi**

- GitHub : [@1sMustapha](https://github.com/1sMustapha)

---

<div align="center">

**Sabil Assurance** — *Roulez l'esprit tranquille, nous nous occupons du reste.*

</div>
