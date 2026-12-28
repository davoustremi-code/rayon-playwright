# Plan de test - Contact et newsletter Rayon

## Application Overview

Plan de test du formulaire de contact et de l'inscription à la newsletter (pied de page) de la boutique Rayon. Périmètre : envoi d'un message, e-mail d'accusé de réception, pré-remplissage pour un client connecté, messages d'erreur, numéro de commande obligatoire selon le sujet, longueur et compteur du message, inscription à la newsletter (réussie, adresse déjà inscrite, adresse invalide). Les cas viennent du module CTC de CAS-DE-TEST.md (même ID). Données : noms et e-mails générés avec Faker (e-mail unique en @rayon.test) ; le compte client du fichier .env pour le cas connecté. Les e-mails sont lus avec l'API de test du site. Hypothèse de départ : visiteur non connecté, cookies acceptés. Priorités : P1 = critique (bloque un achat, la connexion ou la sécurité), P2 = important, P3 = secondaire. Total : 13 scénarios (0 P1, 7 P2, 6 P3).

**Avancement :** 13 / 13 cas automatisés (P2 : 7/7, P3 : 6/6) dans `tests/contact.spec.ts`

## Test Scenarios

### 1. Formulaire de contact

#### CTC-01 – Envoyer un message de contact (P2) ✅

**File:** `tests/contact.spec.ts`

```gherkin
Scénario: Envoyer un message de contact
  Étant donné que je suis un visiteur non connecté
  Quand j'ouvre « Nous contacter » ✅
  Et que je remplis le nom, l'e-mail, le sujet « Question sur un produit » et un message ✅
  Et que je clique sur « Envoyer le message » ✅
  Alors le message « Merci, votre message a bien été envoyé. Nous vous répondons sous 48 h ouvrées… » s'affiche ✅
  Et un e-mail « Nous avons bien reçu votre message » est envoyé à l'adresse saisie ✅
```

#### CTC-02 – Le formulaire est pré-rempli pour un client connecté (P3) ✅

**File:** `tests/contact.spec.ts`

```gherkin
Scénario: Le formulaire est pré-rempli pour un client connecté
  Étant donné que je suis connecté avec le compte client
  Quand j'ouvre « Nous contacter » ✅
  Alors « Nom complet » vaut « Alex Martin » ✅
  Et « E-mail » vaut l'adresse du compte client ✅
```

#### CTC-03 – Formulaire de contact vide (P2) ✅

**File:** `tests/contact.spec.ts`

```gherkin
Scénario: Formulaire de contact vide
  Étant donné que je suis sur la page « Nous contacter »
  Quand j'envoie le formulaire sans rien remplir ✅
  Alors les messages suivants s'affichent :
  Et « Saisissez votre nom. » ✅
  Et « Saisissez une adresse e-mail valide. » ✅
  Et « Choisissez un sujet. » ✅
  Et « Votre message doit contenir au moins 20 caractères. » ✅
```

#### CTC-04 – Numéro de commande obligatoire pour le suivi de commande (P2) ✅

**File:** `tests/contact.spec.ts`

```gherkin
Scénario: Numéro de commande obligatoire pour le suivi de commande
  Étant donné que je suis sur la page « Nous contacter »
  Quand je choisis le sujet « Suivi de commande » ✅
  Et que je remplis les autres champs sans numéro de commande ✅
  Et que j'envoie ✅
  Alors le message « Indiquez votre numéro de commande (format RY-2026-0001). » s'affiche ✅
  Quand je saisis « RY2026 » et que je renvoie ✅
  Alors le même message s'affiche ✅
```

#### CTC-05 – Longueur minimale du message (P3) ✅

**File:** `tests/contact.spec.ts`

```gherkin
Scénario: Longueur minimale du message
  Étant donné que je suis sur la page « Nous contacter »
  Quand j'envoie un message de 19 caractères ✅
  Alors le message « Votre message doit contenir au moins 20 caractères. » s'affiche ✅
  Quand j'envoie un message de 20 caractères ✅
  Alors le message est envoyé ✅
```

#### CTC-06 – Compteur de caractères du message (P3) ✅

**File:** `tests/contact.spec.ts`

```gherkin
Scénario: Compteur de caractères du message
  Étant donné que je suis sur la page « Nous contacter »
  Quand je tape « Bonjour » dans « Message » ✅
  Alors le compteur affiche « 7 / 2000 caractères » ✅
```

#### CTC-10 – « Retour ou remboursement » avec un numéro valide est envoyé (P3) ✅

**File:** `tests/contact.spec.ts`

```gherkin
Scénario: « Retour ou remboursement » avec un numéro valide est envoyé
  Étant donné que je suis sur la page « Nous contacter »
  Quand je choisis le sujet « Retour ou remboursement » ✅
  Et que je remplis les champs avec le numéro RY-2026-0001 ✅
  Et que je clique sur « Envoyer le message » ✅
  Alors le message « Merci, votre message a bien été envoyé. Nous vous répondons sous 48 h ouvrées… » s'affiche ✅
```

#### CTC-11 – Contact avec un domaine qui ne reçoit pas d'e-mails (P2) ✅

**File:** `tests/contact.spec.ts`

```gherkin
Scénario: Contact avec un domaine qui ne reçoit pas d'e-mails
  Étant donné que je suis un visiteur non connecté
  Quand je remplis le formulaire de contact avec l'e-mail « alex@gmail.fr » ✅
  Et que je clique sur « Envoyer le message » ✅
  Alors le message « Saisissez une adresse e-mail valide. » s'affiche ✅
```

### 2. Newsletter

#### CTC-07 – S'inscrire à la newsletter (P2) ✅

**File:** `tests/contact.spec.ts`

```gherkin
Scénario: S'inscrire à la newsletter
  Étant donné que je suis un visiteur non connecté
  Quand je saisis une adresse dans le champ newsletter du pied de page ✅
  Et que je clique sur « S'inscrire » ✅
  Alors le message « Merci ! Votre inscription est confirmée. » s'affiche sous le champ ✅
  Et le champ est vidé ✅
  Et un e-mail « Inscription à la newsletter confirmée » est envoyé ✅
```

#### CTC-08 – Adresse déjà inscrite à la newsletter (P2) ✅

**File:** `tests/contact.spec.ts`

```gherkin
Scénario: Adresse déjà inscrite à la newsletter
  Étant donné que j'ai inscrit une adresse à la newsletter
  Quand j'inscris à nouveau la même adresse ✅
  Alors le message « Cette adresse est déjà inscrite à la newsletter. » s'affiche ✅
```

#### CTC-09 – Newsletter avec une adresse invalide (P3) ✅

**File:** `tests/contact.spec.ts`

```gherkin
Scénario: Newsletter avec une adresse invalide
  Étant donné que je suis un visiteur non connecté
  Quand je saisis « alex » dans le champ newsletter ✅
  Et que je clique sur « S'inscrire » ✅
  Alors le message « Saisissez une adresse e-mail valide. » s'affiche ✅
  Et le champ est signalé en erreur ✅
```

#### CTC-12 – Newsletter avec un domaine qui ne reçoit pas d'e-mails (P2) ✅

**File:** `tests/contact.spec.ts`

```gherkin
Scénario: Newsletter avec un domaine qui ne reçoit pas d'e-mails
  Étant donné que je suis un visiteur non connecté
  Quand je saisis « alex@gmail.fr » dans le champ newsletter ✅
  Et que je clique sur « S'inscrire » ✅
  Alors le message « Saisissez une adresse e-mail valide. » s'affiche ✅
```

#### CTC-13 – Newsletter avec un domaine qui n'existe pas (P3) ✅

**File:** `tests/contact.spec.ts`

```gherkin
Scénario: Newsletter avec un domaine qui n'existe pas
  Étant donné que je suis un visiteur non connecté
  Quand je saisis « alex@gmail.con » dans le champ newsletter ✅
  Et que je clique sur « S'inscrire » ✅
  Alors le message « Saisissez une adresse e-mail valide. » s'affiche ✅
```
