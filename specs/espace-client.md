# Plan de test - Espace client Rayon

## Application Overview

Plan de test de la page « Mon compte » de la boutique Rayon. Périmètre : tableau de bord, liste et détail des commandes, annulation d'une commande, informations personnelles, changement de mot de passe, adresses et favoris. Les cas viennent du module CPT de CAS-DE-TEST.md (même ID). Données : les cas qui regardent seulement utilisent le compte client (Alex) ou le compte de Marie du fichier .env ; tous les cas qui modifient quelque chose (informations, mot de passe, adresses, favoris, annulation) utilisent un nouveau client créé avec Faker, pour qu'Alex garde toujours ses 3 commandes, ses 2 adresses et ses 3 favoris. Hypothèse de départ : cookies acceptés. Priorités : P1 = critique (bloque un achat, la connexion ou la sécurité), P2 = important, P3 = secondaire. Total : 26 scénarios (2 P1, 13 P2, 11 P3).

**Avancement :** 26 / 26 cas automatisés (P1 : 2/2, P2 : 13/13, P3 : 11/11) dans `tests/account.spec.ts`

## Test Scenarios

### 1. Tableau de bord et commandes

#### CPT-01 – Tableau de bord du client (P2) ✅

**File:** `tests/account.spec.ts`

```gherkin
Scénario: Tableau de bord du client
  Étant donné que je suis connecté avec le compte client
  Quand j'ouvre « Mon compte » ✅
  Alors le titre « Bonjour Alex » est visible ✅
  Et les chiffres indiquent 3 commandes, 1 148,80 € d'achats et 3 favoris ✅
  Et « Ma dernière commande » affiche RY-2026-0003 « En préparation » ✅
```

#### CPT-02 – Liste des commandes (P1) ✅

**File:** `tests/account.spec.ts`

```gherkin
Scénario: Liste des commandes
  Étant donné que je suis connecté avec le compte client
  Quand j'ouvre « Mes commandes » ✅
  Alors le tableau contient 3 commandes :
  Et RY-2026-0003 « En préparation » à 142,90 € ✅
  Et RY-2026-0002 « Expédiée » à 358,90 € ✅
  Et RY-2026-0001 « Livrée » à 647,00 € ✅
```

#### CPT-03 – Détail d'une commande livrée (P2) ✅

**File:** `tests/account.spec.ts`

```gherkin
Scénario: Détail d'une commande livrée
  Étant donné que je suis sur « Mes commandes » avec le compte client
  Quand je clique sur « Détail » de RY-2026-0001 ✅
  Alors le titre « Commande RY-2026-0001 » et le statut « Livrée » s'affichent ✅
  Et les 4 étapes du suivi sont affichées ✅
  Et elles sont toutes validées (en couleur) ⬜
  Et les articles sont « Smartphone Orbe A54 » (Stockage : 128 Go / Couleur : Noir) et 2 « Enceinte connectée Pulse Home » ✅
  Et le total est de 647,00 € avec la livraison offerte ✅
  Mais le bouton « Annuler la commande » n'est pas affiché ✅
```

#### CPT-04 – Annuler une commande en préparation (P1) ✅

**File:** `tests/account.spec.ts`

```gherkin
Scénario: Annuler une commande en préparation
  Étant donné que je viens de passer une commande
  Et que j'ouvre le détail de cette commande ✅
  Quand je clique sur « Annuler la commande » ✅
  Alors une fenêtre demande « Voulez-vous vraiment annuler la commande {référence} ? » ✅
  Quand j'accepte ✅
  Alors le message « Votre commande {référence} a été annulée. Vous serez remboursé sous 5 jours ouvrés. » s'affiche ✅
  Et le statut devient « Annulée » ✅
  Et le bouton « Annuler la commande » disparaît ✅
```

*Remarque : le cahier annule RY-2026-0003 d'Alex. On passe d'abord une commande avec un compte neuf et on annule celle-là : sinon la commande d'Alex resterait annulée et CPT-01, CPT-02 et CPT-05 échoueraient au lancement suivant.*

#### CPT-05 – Renoncer à l'annulation (P3) ✅

**File:** `tests/account.spec.ts`

```gherkin
Scénario: Renoncer à l'annulation
  Étant donné que je suis connecté avec le compte client
  Et que j'ouvre le détail de RY-2026-0003 ✅
  Quand je clique sur « Annuler la commande » ✅
  Et que je refuse la confirmation ✅
  Alors le statut reste « En préparation » ✅
```

#### CPT-06 – L'annulation envoie un e-mail (P2) ✅

**File:** `tests/account.spec.ts`

```gherkin
Scénario: L'annulation envoie un e-mail
  Étant donné que je viens de passer une commande
  Quand j'annule cette commande ✅
  Alors je reçois un e-mail « Votre commande {référence} est annulée » ✅
```

*Remarque : fait avec un compte neuf, comme CPT-04.*

#### CPT-07 – L'annulation remet les produits en stock (P3) ✅

**File:** `tests/account.spec.ts`

```gherkin
Scénario: L'annulation remet les produits en stock
  Étant donné que je viens de commander une « Glacière rigide 25 L »
  Et que je note le stock de la glacière ✅
  Quand j'annule la commande ✅
  Alors le stock de la glacière a repris 1 ✅
```

*Remarque : le cahier annule RY-2026-0003 d'Alex (stock de 18 à 19). Ici on commande puis on annule une glacière avec un compte neuf : le stock revient à sa valeur de départ. Lancé seulement sur Chromium pour que deux navigateurs ne commandent pas la glacière en même temps.*

#### CPT-24 – Une commande expédiée ne peut plus être annulée (P2) ✅

**File:** `tests/account.spec.ts`

```gherkin
Scénario: Une commande expédiée ne peut plus être annulée
  Étant donné que je suis sur « Mes commandes » avec le compte client
  Quand je clique sur « Détail » de RY-2026-0002 ✅
  Alors le statut « Expédiée » est affiché ✅
  Mais le bouton « Annuler la commande » n'est pas affiché ✅
```

#### CPT-25 – Les commandes annulées ne comptent pas dans le total des achats (P3) ✅

**File:** `tests/account.spec.ts`

```gherkin
Scénario: Les commandes annulées ne comptent pas dans le total des achats
  Étant donné que je suis connecté avec le compte de Marie
  Quand j'ouvre « Mon compte » ✅
  Alors les chiffres indiquent 2 commandes et 206,00 € d'achats ✅
```

*Remarque : la commande annulée RY-2026-0005 (1 899,00 €) n'est pas comptée.*

#### CPT-23 – Compte sans favori ni commande (P3) ✅

**File:** `tests/account.spec.ts`

```gherkin
Scénario: Compte sans favori ni commande
  Étant donné que je viens de créer un compte
  Quand j'ouvre « Mes favoris » ✅
  Alors « Aucun favori » s'affiche avec « Touchez le cœur d'un produit pour le retrouver ici. » ✅
  Quand j'ouvre « Mes commandes » ✅
  Alors « Aucune commande pour le moment » s'affiche avec le bouton « Commencer mes achats » ✅
```

#### CPT-26 – Le sous-menu du compte reste ouvert quand la souris descend (P2) ✅

**File:** `tests/account.spec.ts`

```gherkin
Scénario: Le sous-menu du compte reste ouvert quand la souris descend
  Étant donné que je suis connecté avec le compte client
  Quand je survole « Bonjour Alex » ✅
  Et que je descends la souris petit à petit jusqu'à « Mes commandes » ✅
  Alors le sous-menu est toujours ouvert ✅
  Quand je clique sur « Mes commandes » ✅
  Alors mes 3 commandes sont affichées ✅
```

### 2. Mes informations

#### CPT-08 – Modifier ses informations (P2) ✅

**File:** `tests/account.spec.ts`

```gherkin
Scénario: Modifier ses informations
  Étant donné que je suis connecté avec un compte créé pour le test
  Quand j'ouvre « Mes informations » ✅
  Et que je remplace mon prénom par « Alexandre » ✅
  Et que je clique sur « Enregistrer » ✅
  Alors le message « Vos informations ont été enregistrées. » s'affiche ✅
  Et l'en-tête affiche « Bonjour Alexandre » ✅
```

#### CPT-09 – Informations invalides (P3) ✅

**File:** `tests/account.spec.ts`

```gherkin
Scénario: Informations invalides
  Étant donné que je suis sur « Mes informations » avec le compte client
  Quand je vide le prénom et que je saisis le téléphone « 12345 » ✅
  Et que j'enregistre ✅
  Alors les messages « Saisissez votre prénom. » et « Numéro de téléphone invalide. » s'affichent ✅
```

#### CPT-10 – L'e-mail n'est pas modifiable (P3) ✅

**File:** `tests/account.spec.ts`

```gherkin
Scénario: L'e-mail n'est pas modifiable
  Étant donné que je suis connecté avec le compte client
  Quand j'ouvre « Mes informations » ✅
  Alors le champ « Adresse e-mail » est en lecture seule ✅
  Et l'aide « Pour changer d'adresse e-mail, contactez le service client. » s'affiche ✅
```

#### CPT-11 – Changer son mot de passe (P2) ✅

**File:** `tests/account.spec.ts`

```gherkin
Scénario: Changer son mot de passe
  Étant donné que je suis connecté avec un compte créé pour le test
  Quand j'ouvre « Mes informations » ✅
  Et que je saisis mon mot de passe actuel puis « Rayon2027! » deux fois ✅
  Et que je clique sur « Modifier le mot de passe » ✅
  Alors le message « Votre mot de passe a été modifié. » s'affiche ✅
  Et je reçois un e-mail « Votre mot de passe a été modifié » ✅
  Quand je me déconnecte puis que je me reconnecte avec « Rayon2027! » ✅
  Alors la connexion réussit ✅
```

#### CPT-12 – Mot de passe actuel incorrect (P2) ✅

**File:** `tests/account.spec.ts`

```gherkin
Scénario: Mot de passe actuel incorrect
  Étant donné que je suis sur « Mes informations » avec le compte client
  Quand je saisis « Faux2026! » comme mot de passe actuel et un nouveau mot de passe conforme ✅
  Et que je valide ✅
  Alors le message « Mot de passe actuel incorrect. » s'affiche ✅
```

#### CPT-13 – Nouveau mot de passe identique à l'actuel (P3) ✅

**File:** `tests/account.spec.ts`

```gherkin
Scénario: Nouveau mot de passe identique à l'actuel
  Étant donné que je suis sur « Mes informations » avec le compte client
  Quand je saisis le mot de passe actuel dans les 3 champs ✅
  Et que je valide ✅
  Alors le message « Le nouveau mot de passe doit être différent de l'actuel. » s'affiche ✅
```

### 3. Mes adresses

#### CPT-14 – Liste des adresses (P2) ✅

**File:** `tests/account.spec.ts`

```gherkin
Scénario: Liste des adresses
  Étant donné que je suis connecté avec le compte client
  Quand j'ouvre « Mes adresses » ✅
  Alors 2 adresses sont affichées ✅
  Et « Domicile » porte le badge « Par défaut » ✅
  Et « Bureau » est affichée sans badge ✅
```

#### CPT-15 – Ajouter une adresse (P2) ✅

**File:** `tests/account.spec.ts`

```gherkin
Scénario: Ajouter une adresse
  Étant donné que je suis connecté avec un compte créé pour le test
  Quand je clique sur « Ajouter une adresse » ✅
  Et que je remplis le formulaire avec le nom « Vacances » ✅
  Et que je clique sur « Enregistrer l'adresse » ✅
  Alors le message « Adresse ajoutée. » s'affiche ✅
  Et l'adresse « Vacances » apparaît dans la liste ✅
```

*Remarque : avec un compte neuf, la liste contient 1 adresse (3 dans le cahier, car Alex en a déjà 2).*

#### CPT-16 – Ajouter une adresse vide (P3) ✅

**File:** `tests/account.spec.ts`

```gherkin
Scénario: Ajouter une adresse vide
  Étant donné que je suis connecté avec le compte client
  Quand je clique sur « Ajouter une adresse » ✅
  Et que j'enregistre sans rien remplir ✅
  Alors le message « Donnez un nom à cette adresse (ex. Domicile). » s'affiche ✅
  Et les messages du prénom, du nom, de l'adresse, du code postal et de la ville s'affichent ✅
```

#### CPT-17 – Modifier une adresse (P3) ✅

**File:** `tests/account.spec.ts`

```gherkin
Scénario: Modifier une adresse
  Étant donné que j'ai les adresses « Domicile » et « Bureau »
  Quand je clique sur « Modifier » sur l'adresse Bureau ✅
  Et que je change la ville en « Lyon » ✅
  Et que j'enregistre ✅
  Alors le message « Adresse modifiée. » s'affiche ✅
  Et l'adresse Bureau indique Lyon ✅
```

#### CPT-18 – Changer l'adresse par défaut (P3) ✅

**File:** `tests/account.spec.ts`

```gherkin
Scénario: Changer l'adresse par défaut
  Étant donné que j'ai les adresses « Domicile » (par défaut) et « Bureau »
  Quand je clique sur « Définir par défaut » sur l'adresse Bureau ✅
  Alors le message « Adresse par défaut modifiée. » s'affiche ✅
  Et le badge « Par défaut » est sur Bureau ✅
```

#### CPT-19 – Supprimer l'adresse par défaut (P3) ✅

**File:** `tests/account.spec.ts`

```gherkin
Scénario: Supprimer l'adresse par défaut
  Étant donné que j'ai les adresses « Domicile » (par défaut) et « Bureau »
  Quand je clique sur « Supprimer » sur l'adresse Domicile ✅
  Et que j'accepte la confirmation « Supprimer l'adresse « Domicile » ? » ✅
  Alors le message « Adresse supprimée. » s'affiche ✅
  Et seule l'adresse Bureau reste, avec le badge « Par défaut » ✅
```

*Remarque : CPT-17, CPT-18 et CPT-19 se font avec un compte neuf, à qui le test ajoute d'abord les adresses « Domicile » et « Bureau » (les adresses d'Alex ne sont jamais modifiées).*

### 4. Mes favoris

#### CPT-20 – Liste des favoris (P2) ✅

**File:** `tests/account.spec.ts`

```gherkin
Scénario: Liste des favoris
  Étant donné que je suis connecté avec le compte client
  Quand j'ouvre « Mes favoris » ✅
  Alors 3 produits sont affichés : Smartphone Nexo 15 Pro, Écouteurs Sonora Buds 3, Planche à découper en noyer ✅
```

#### CPT-21 – Ajouter et retirer un favori (P2) ✅

**File:** `tests/account.spec.ts`

```gherkin
Scénario: Ajouter et retirer un favori
  Étant donné que je suis connecté avec un compte créé pour le test
  Quand j'ouvre le sous-rayon Décoration ✅
  Et que je clique sur le cœur de « Vase en grès Terra » ✅
  Alors le message « Ajouté à vos favoris. » s'affiche ✅
  Et le cœur devient plein ✅
  Quand j'ouvre « Mes favoris » ✅
  Alors le vase apparaît ✅
  Quand je reclique sur le cœur du vase ✅
  Alors le message « Retiré de vos favoris. » s'affiche ✅
```

#### CPT-22 – Ajouter un favori sans être connecté (P2) ✅

**File:** `tests/account.spec.ts`

```gherkin
Scénario: Ajouter un favori sans être connecté
  Étant donné que je suis un visiteur non connecté
  Quand je clique sur le cœur d'une carte produit ✅
  Alors le message « Connectez-vous pour enregistrer vos favoris. » s'affiche ✅
  Et il contient un lien « Se connecter » ✅
```
