# Plan de test - Inscription Rayon

## Application Overview

Plan de test de la création de compte sur la boutique Rayon. Périmètre : création réussie, e-mail de bienvenue, messages d'erreur du formulaire (champs vides, e-mail déjà utilisé ou invalide, règles du mot de passe, conditions, âge minimum), aide à la saisie du mot de passe, newsletter et inscription pendant le tunnel de commande. Les cas viennent du module INS de CAS-DE-TEST.md (même ID). Données : chaque compte est un nouveau client généré avec Faker (e-mail unique en @rayon.test), le compte client du fichier .env sert seulement pour le cas « e-mail déjà utilisé ». Hypothèse de départ : visiteur non connecté, cookies acceptés. Priorités : P1 = critique (bloque un achat, la connexion ou la sécurité), P2 = important, P3 = secondaire. Total : 19 scénarios (4 P1, 8 P2, 7 P3).

**Avancement :** 18 / 19 cas automatisés (P1 : 4/4, P2 : 8/8, P3 : 6/7) dans `tests/register.spec.ts`. INS-17 se fait à la main.

## Test Scenarios

### 1. Créer un compte

#### INS-01 – Créer un compte (P1) ✅

**File:** `tests/register.spec.ts`

```gherkin
Scénario: Créer un compte
  Étant donné que je suis un visiteur non connecté
  Quand j'ouvre « Se connecter » puis « Créer mon compte » ✅
  Et que je choisis une civilité ✅
  Et que je remplis prénom, nom, e-mail, mot de passe et confirmation ✅
  Et que je coche l'acceptation des conditions ✅
  Et que je clique sur « Créer mon compte » ✅
  Alors la page « Mon compte » s'affiche avec le message « Bienvenue {prénom} ! Votre compte est créé. » ✅
  Et l'en-tête affiche « Bonjour {prénom} » ✅
```

#### INS-02 – L'e-mail de bienvenue est envoyé (P1) ✅

**File:** `tests/register.spec.ts`

```gherkin
Scénario: L'e-mail de bienvenue est envoyé
  Étant donné que je viens de créer un compte
  Quand je consulte les e-mails reçus par cette adresse ✅
  Alors un e-mail « Bienvenue chez Rayon » est présent ✅
  Et son texte contient le code BIENVENUE10 ✅
```

*Remarque : les e-mails sont lus avec l'API de test du site (aucun e-mail ne part vraiment vers une adresse @rayon.test).*

#### INS-08 – Mot de passe de 8 caractères accepté (P3) ✅

**File:** `tests/register.spec.ts`

```gherkin
Scénario: Mot de passe de 8 caractères accepté
  Étant donné que je suis sur la page « Créer mon compte »
  Quand je remplis le formulaire avec le mot de passe « Abcdefg1 » (8 caractères) ✅
  Et que je valide ✅
  Alors le compte est créé ✅
```

#### INS-16 – L'abonnement à la newsletter est enregistré (P3) ✅

**File:** `tests/register.spec.ts`

```gherkin
Scénario: L'abonnement à la newsletter est enregistré
  Étant donné que je suis sur la page « Créer mon compte »
  Quand je crée un compte en cochant la newsletter ✅
  Et que j'ouvre « Mon compte », rubrique « Mes informations » ✅
  Alors la case « Recevoir la newsletter » est cochée ✅
```

#### INS-17 – Un client d'exactement 15 ans peut créer son compte (P3) ⬜

**File:** `tests/register.spec.ts`

```gherkin
Scénario: Un client d'exactement 15 ans peut créer son compte
  Étant donné que je suis sur la page « Créer mon compte »
  Quand je remplis le formulaire avec une date de naissance d'il y a exactement 15 ans ⬜
  Et que je valide ⬜
  Alors la page « Mon compte » s'affiche avec le message « Bienvenue {prénom} ! Votre compte est créé. » ⬜
```

*Remarque : à vérifier à la main, car la date change tous les jours (exemple : le 3 décembre 2026, saisir le 3 décembre 2011).*

#### INS-18 – S'inscrire pendant le tunnel ramène à la commande (P2) ✅

**File:** `tests/register.spec.ts`

```gherkin
Scénario: S'inscrire pendant le tunnel ramène à la commande
  Étant donné que je suis un visiteur non connecté
  Et que j'ai ajouté un produit au panier ✅
  Quand j'ouvre le panier et que je clique sur « Passer la commande » ✅
  Et que je clique sur « Créer mon compte » sur la page « Se connecter » ✅
  Et que je remplis et valide le formulaire d'inscription ✅
  Alors l'étape « Adresse » de la commande s'affiche ✅
  Et la commande contient toujours le produit ✅
```

### 2. Erreurs du formulaire

#### INS-03 – Formulaire envoyé vide (P1) ✅

**File:** `tests/register.spec.ts`

```gherkin
Scénario: Formulaire envoyé vide
  Étant donné que je suis sur la page « Créer mon compte »
  Quand je clique sur « Créer mon compte » sans rien remplir ✅
  Alors le message « 6 champs sont à corriger. » s'affiche ✅
  Et les messages suivants s'affichent :
  Et « Choisissez une civilité. » ✅
  Et « Saisissez votre prénom. » ✅
  Et « Saisissez votre nom. » ✅
  Et « Saisissez votre adresse e-mail. » ✅
  Et « Le mot de passe doit contenir : 8 caractères minimum, une majuscule, un chiffre. » ✅
  Et « Vous devez accepter les conditions d'utilisation. » ✅
```

#### INS-04 – E-mail déjà utilisé (P1) ✅

**File:** `tests/register.spec.ts`

```gherkin
Scénario: E-mail déjà utilisé
  Étant donné que je suis sur la page « Créer mon compte »
  Quand je remplis le formulaire avec l'e-mail du compte client existant ✅
  Et que je valide ✅
  Alors le message « Un compte existe déjà avec cette adresse e-mail. » s'affiche sous le champ e-mail ✅
```

#### INS-05 – E-mail déjà utilisé écrit en majuscules (P2) ✅

**File:** `tests/register.spec.ts`

```gherkin
Scénario: E-mail déjà utilisé écrit en majuscules
  Étant donné que je suis sur la page « Créer mon compte »
  Quand je remplis le formulaire avec l'e-mail du compte client écrit en majuscules ✅
  Et que je valide ✅
  Alors le message « Un compte existe déjà avec cette adresse e-mail. » s'affiche ✅
```

#### INS-06 – E-mail au format invalide (P2) ✅

**File:** `tests/register.spec.ts`

```gherkin
Scénario: E-mail au format invalide
  Étant donné que je suis sur la page « Créer mon compte »
  Quand je remplis le formulaire avec l'e-mail « alex@ » ✅
  Et que je valide ✅
  Alors le message « Cette adresse e-mail n'est pas valide. » s'affiche ✅
```

#### INS-19 – E-mail avec un domaine qui ne reçoit pas d'e-mails (P2) ✅

**File:** `tests/register.spec.ts`

```gherkin
Scénario: E-mail avec un domaine qui ne reçoit pas d'e-mails
  Étant donné que je suis sur la page « Créer mon compte »
  Quand je remplis le formulaire avec l'e-mail « alex@gmail.fr » ✅
  Et que je valide ✅
  Alors le message « Cette adresse e-mail n'est pas valide. » s'affiche ✅
```

#### INS-07 – Mot de passe de 7 caractères refusé (P2) ✅

**File:** `tests/register.spec.ts`

```gherkin
Scénario: Mot de passe de 7 caractères refusé
  Étant donné que je suis sur la page « Créer mon compte »
  Quand je remplis le formulaire avec le mot de passe « Abcdef1 » (7 caractères) ✅
  Et que je valide ✅
  Alors le message « Le mot de passe doit contenir : 8 caractères minimum. » s'affiche ✅
```

#### INS-09 – Mot de passe sans majuscule ni chiffre (P2) ✅

**File:** `tests/register.spec.ts`

```gherkin
Scénario: Mot de passe sans majuscule ni chiffre
  Étant donné que je suis sur la page « Créer mon compte »
  Quand je remplis le formulaire avec le mot de passe « motdepasse » ✅
  Et que je valide ✅
  Alors le message « Le mot de passe doit contenir : une majuscule, un chiffre. » s'affiche ✅
```

#### INS-10 – Confirmation du mot de passe différente (P2) ✅

**File:** `tests/register.spec.ts`

```gherkin
Scénario: Confirmation du mot de passe différente
  Étant donné que je suis sur la page « Créer mon compte »
  Quand je saisis « Rayon2026! » comme mot de passe et « Rayon2026? » comme confirmation ✅
  Et que je valide ✅
  Alors le message « Les deux mots de passe ne sont pas identiques. » s'affiche ✅
```

#### INS-13 – Conditions d'utilisation non acceptées (P2) ✅

**File:** `tests/register.spec.ts`

```gherkin
Scénario: Conditions d'utilisation non acceptées
  Étant donné que je suis sur la page « Créer mon compte »
  Quand je remplis correctement le formulaire sans cocher les conditions ✅
  Et que je valide ✅
  Alors le message « Vous devez accepter les conditions d'utilisation. » s'affiche ✅
  Et le compte n'est pas créé ✅
```

#### INS-14 – Date de naissance de moins de 15 ans (P3) ✅

**File:** `tests/register.spec.ts`

```gherkin
Scénario: Date de naissance de moins de 15 ans
  Étant donné que je suis sur la page « Créer mon compte »
  Quand je remplis le formulaire avec la date de naissance du 1er janvier 2020 ✅
  Et que je valide ✅
  Alors le message « Vous devez avoir au moins 15 ans pour créer un compte. » s'affiche ✅
```

#### INS-15 – Les saisies sont conservées après une erreur (P3) ✅

**File:** `tests/register.spec.ts`

```gherkin
Scénario: Les saisies sont conservées après une erreur
  Étant donné que je suis sur la page « Créer mon compte »
  Quand je remplis le formulaire sans cocher les conditions ✅
  Et que je valide ✅
  Alors la civilité, le prénom, le nom et l'e-mail sont toujours remplis ✅
  Mais les deux champs de mot de passe sont vides ✅
```

*Remarque : vider les mots de passe après une erreur est normal (on ne renvoie jamais un mot de passe dans la page).*

### 3. Aide à la saisie du mot de passe

#### INS-11 – Les règles du mot de passe se valident en direct (P3) ✅

**File:** `tests/register.spec.ts`

```gherkin
Scénario: Les règles du mot de passe se valident en direct
  Étant donné que je suis sur la page « Créer mon compte »
  Quand je tape « abc » dans le mot de passe ✅
  Alors aucune des 3 règles (8 caractères minimum, 1 majuscule, 1 chiffre) n'est validée ✅
  Quand je complète jusqu'à « Abcdefg1 » ✅
  Alors les 3 règles passent en vert ✅
```

#### INS-12 – Afficher et masquer le mot de passe (P3) ✅

**File:** `tests/register.spec.ts`

```gherkin
Scénario: Afficher et masquer le mot de passe
  Étant donné que je suis sur la page « Créer mon compte »
  Et que j'ai tapé un mot de passe ✅
  Quand je clique sur « Afficher le mot de passe » ✅
  Alors le mot de passe devient lisible ✅
  Quand je clique à nouveau sur le bouton ✅
  Alors le mot de passe est à nouveau masqué ✅
```
