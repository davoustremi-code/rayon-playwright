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
| Catalogue | Liste des produits, catégories |
| Recherche | Résultats, recherche sans résultat |
| Fiche produit | Informations, prix, stock, ajout au panier |
| Panier | Ajout, modification des quantités, suppression, total |
| Connexion | Identifiants valides et invalides, redirections |
| Inscription | Création de compte, contrôles de saisie |
| Mot de passe oublié | Demande de réinitialisation |
| Commande et paiement | Parcours d'achat complet |
| Compte client | Informations et historique des commandes |
| Contact | Formulaire et contrôles de saisie |
| Bandeau cookies | Accepter, refuser, persistance du choix |
| Sécurité | Pages protégées, redirections, codes retour |
| Responsive | Affichage sur mobile et tablette |

---

## Stack et bonnes pratiques

- **Playwright / TypeScript**
- **Page Object Model** : une classe par page, les tests ne manipulent pas directement les sélecteurs
- **Fixtures** : préparation et nettoyage des données (remise en stock des produits via l'admin avant les tests)
- **Plans de test en Gherkin** (Soit / Quand / Alors) pour chaque module
- **Tags** de type et de priorité : `@smoke`, `@regression`, `@P1` à `@P3`
- **3 navigateurs** : Chromium, Firefox et WebKit
- **Intégration continue GitHub Actions** à chaque pull request, rapport HTML publié en artefact
- **Secrets hors du dépôt** : identifiants stockés dans un fichier `.env` local (ignoré par Git) et dans les GitHub Secrets pour la CI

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
├── fixtures/            # Fixtures Playwright (données, préparation)
├── pages/               # Page Objects
├── specs/               # Plans de test en Gherkin
├── tests/               # Tests Playwright, par module
├── utils/               # Fonctions utilitaires
├── .mcp.json            # Configuration du serveur MCP Playwright (agents)
├── CAS-DE-TEST.md       # Liste des cas de test
└── playwright.config.ts # Configuration Playwright (navigateurs, rapports)
```

---

## Lancer les tests en local

### Prérequis

- Node.js (version LTS)
- Les identifiants d'un compte de test (non fournis)

### Installation

```bash
git clone https://github.com/davoustremi-code/rayon-playwright.git
cd rayon-playwright
npm ci
npx playwright install
```

Copier `env/.env.example` en `.env`, puis renseigner les valeurs.

### Exécution

```bash
npx playwright test                    # tous les tests
npx playwright test --grep @smoke      # tests smoke uniquement
npx playwright test --grep @P1         # tests prioritaires
npx playwright test --project=webkit   # un seul navigateur
npx playwright show-report             # ouvrir le rapport HTML
```

---

## Auteur

**Rémi Davoust** – Ingénieur QA, 12 ans d'expérience dont 6 en tant que QA Lead, certifié ISTQB.
Test fonctionnel, recette, automatisation Playwright / TypeScript et IA appliquée au test.
[LinkedIn](https://www.linkedin.com/in/davoustremi/)
