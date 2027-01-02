# Rayon – Tests automatisés Playwright / TypeScript

[![Tests Playwright](https://github.com/davoustremi-code/rayon-playwright/actions/workflows/playwright.yml/badge.svg)](https://github.com/davoustremi-code/rayon-playwright/actions/workflows/playwright.yml)

Suite de tests end-to-end et API de **Rayon**, un site e-commerce que j'ai développé et que j'héberge moi-même.
Contrairement à un site de démonstration, c'est une **application réelle en production** : les tests portent sur de vraies pages, un vrai back-office et de vraies commandes.

Ce projet me sert à appliquer à mon propre site la démarche que j'utilise en mission : analyser les parcours, prioriser les risques, rédiger les plans de test, puis automatiser.

---

## Ce qui est couvert

Les tests sont organisés module par module, chacun avec son plan de test rédigé en Gherkin :

| Module | Exemples de vérifications |
|---|---|
| Accueil | Affichage, navigation, liens principaux |
| Catalogue | Liste des produits, catégories, filtres et tri |
| Recherche | Résultats, suggestions, recherche sans résultat |
| Fiche produit | Informations, prix, stock, ajout au panier, avis clients |
| Panier | Ajout, modification des quantités, suppression, total, codes promo |
| Connexion | Identifiants valides et invalides, redirections |
| Inscription | Création de compte, contrôles de saisie |
| Mot de passe oublié | Demande de réinitialisation |
| Commande et paiement | Parcours d'achat complet, livraison, paiement accepté ou refusé |
| Compte client | Informations, adresses, favoris et historique des commandes |
| Contact et newsletter | Formulaires, contrôles de saisie, e-mails envoyés |
| Pages d'information | Affichage des pages, page d'erreur 404 |
| Bandeau cookies | Accepter, refuser, persistance du choix |
| Sécurité | Pages protégées, données d'un autre client, injection de script et SQL, blocage après 10 échecs de connexion |
| Back-office | Accès réservé à l'admin, commandes, produits, clients, thème du site |
| API REST | Produits, panier, connexion, compte, codes d'erreur |
| Responsive | Accueil, menu et achat complet sur un écran de téléphone |

L'accessibilité et l'utilisation au clavier ont aussi leurs cas de test, mais je les vérifie à la main pour le moment.

La liste complète des cas est dans [CAS-DE-TEST.md](CAS-DE-TEST.md), et l'avancement de chaque module est indiqué en haut de son plan dans [specs/](specs/).

---

## Stack et bonnes pratiques

- **Playwright / TypeScript**
- **Page Object Model** : une classe par page, les tests ne manipulent pas directement les sélecteurs
- **Fixtures** : elles fournissent les Page Objects aux tests
- **Préparation des données** : un projet `setup` remet les produits en stock via l'admin avant les tests, et les comptes clients sont créés avec Faker
- **Plans de test en Gherkin** (Étant donné / Quand / Alors) pour chaque module
- **Tags** : `@smoke` pour les tests essentiels, `@P1` à `@P3` pour la priorité
- **3 navigateurs** : Chromium, Firefox et WebKit (les tests API sont lancés une seule fois, sans navigateur)
- **Intégration continue GitHub Actions** à chaque pull request et après chaque fusion, rapport HTML publié en artefact
- **Secrets hors du dépôt** : identifiants stockés dans un fichier `env/.env.recette` local (ignoré par Git) et dans les GitHub Secrets pour la CI

---

## IA appliquée au test

La génération et la maintenance des tests sont assistées par les **Playwright Test Agents** :

- **Planner** : explore le site et propose un plan de test
- **Generator** : transforme le plan en tests Playwright
- **Healer** : analyse et répare les tests en échec

Les agents pilotent un vrai navigateur via le **serveur MCP Playwright**, utilisés avec Claude Code et GitHub Copilot.
Chaque proposition est relue et validée : l'IA accélère la rédaction, la stratégie de test reste humaine.

---

## Structure du projet

```
rayon-playwright/
├── .github/workflows/   # Pipeline CI GitHub Actions
├── env/                 # Modèle de configuration (.env.example)
├── fixtures/            # Fixtures Playwright (fournissent les Page Objects)
├── pages/               # Page Objects
├── specs/               # Plans de test en Gherkin
├── tests/               # Tests Playwright, par module
│   └── api/             # Tests de l'API REST
├── utils/               # Données de test générées avec Faker
├── .mcp.json            # Configuration du serveur MCP Playwright (agents)
├── CAS-DE-TEST.md       # Liste des cas de test
└── playwright.config.ts # Configuration Playwright (navigateurs, rapports)
```

---

## Lancer les tests en local

### Prérequis

- Node.js (version LTS)
- Les identifiants des comptes de test et le jeton de l'API de test (non fournis)

### Installation

```bash
git clone https://github.com/davoustremi-code/rayon-playwright.git
cd rayon-playwright
npm ci
npx playwright install
```

Copier `env/.env.example` en `env/.env.recette`, puis renseigner les valeurs.

### Exécution

```bash
npx playwright test --workers=4        # tous les tests
npx playwright test --grep @smoke      # tests smoke uniquement
npx playwright test --project=webkit   # un seul navigateur
npx playwright test --project=api      # tests API uniquement
npx playwright show-report             # ouvrir le rapport HTML
```

Pour les tests prioritaires, il faut préciser les projets, sinon le projet `admin-produit` relance toute la suite avant lui :

```bash
npx playwright test --grep @P1 --project=api --project=chromium --project=firefox --project=webkit --workers=4
```

Il manque alors PAY-21, qui se lance à part :

```bash
npx playwright test --grep @P1 --project=admin-produit --no-deps
```

Les tests tournent sur le vrai site, hébergé sur mon NAS : je reste à 4 tests en même temps pour ne pas le surcharger.
Les tests qui changent un produit ou le thème du site (projet `admin-produit`) sont lancés en dernier, pour ne pas gêner les autres.

---

## Auteur

**Rémi Davoust** – Ingénieur QA, 12 ans d'expérience dont 6 en tant que QA Lead, certifié ISTQB.
Test fonctionnel, recette, automatisation Playwright / TypeScript et IA appliquée au test.
[LinkedIn](https://www.linkedin.com/in/davoustremi/)
