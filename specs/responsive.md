# Plan de test - Responsive et accessibilité Rayon

## Application Overview

Plan de test de l'affichage mobile et de l'utilisation au clavier de la boutique Rayon. Périmètre : mise en page de l'accueil sur un téléphone, menu mobile, panneau des filtres sur mobile, achat complet sur mobile, lien « Aller au contenu », onglets de la fiche produit au clavier, connexion sans souris et analyse d'accessibilité automatique. Les cas viennent du module RES de CAS-DE-TEST.md (même ID). Affichage mobile : écran de 390 × 844. Seul l'achat sur mobile modifie des données : il est fait avec un nouveau compte généré avec Faker. Priorités : P1 = critique (bloque un achat, la connexion ou la sécurité), P2 = important, P3 = secondaire. Total : 8 scénarios (3 P2, 5 P3).

**Avancement :** 7 / 8 cas automatisés (P2 : 3/3, P3 : 4/5) dans `tests/responsive.spec.ts`. RES-08 n'est pas automatisé (outil d'analyse non utilisé dans le projet).

## Test Scenarios

### 1. Affichage mobile

#### RES-01 – Mise en page mobile de l'accueil (P2) ✅

**File:** `tests/responsive.spec.ts`

```gherkin
Scénario: L'accueil s'adapte à un écran de téléphone
  Étant donné que j'utilise un écran de téléphone
  Quand j'ouvre l'accueil ✅
  Alors le bouton « Ouvrir le menu » est visible ✅
  Et la barre des rayons est masquée ✅
  Et la barre de recherche prend toute la largeur de l'écran ⬜
```

*Remarque : la largeur de la barre de recherche se vérifie à l'œil.*

#### RES-02 – Menu mobile (P2) ✅

**File:** `tests/responsive.spec.ts`

```gherkin
Scénario: Naviguer avec le menu mobile
  Étant donné que j'utilise un écran de téléphone
  Et que je suis sur l'accueil ✅
  Quand je clique sur « Ouvrir le menu » ✅
  Alors le menu affiche « High-tech » ✅
  Et le menu affiche « Maison & déco » ✅
  Et le menu affiche « Cuisine » ✅
  Et le menu affiche « Mode » ✅
  Et le menu affiche « Sport & outdoor » ✅
  Et le menu affiche « Beauté & bien-être » ✅
  Et le menu affiche « Jeux & loisirs » ✅
  Et le menu affiche « Jardin & bricolage » ✅
  Et le menu affiche « Promos » ✅
  Quand je déplie « Mode » ✅
  Alors ses sous-rayons s'affichent, dont « Chaussures » ✅
  Quand je clique sur « Chaussures » ✅
  Alors la page du rayon Chaussures s'affiche ✅
  Quand je rouvre le menu et que j'appuie sur Échap ✅
  Alors le menu se ferme ✅
```

#### RES-03 – Filtres sur mobile (P3) ✅

**File:** `tests/responsive.spec.ts`

```gherkin
Scénario: Ouvrir et fermer le panneau des filtres sur mobile
  Étant donné que j'utilise un écran de téléphone
  Et que j'ouvre le rayon High-tech ✅
  Alors le panneau des filtres n'est pas à l'écran ✅
  Quand je clique sur le bouton « Filtres » ✅
  Alors le panneau des filtres s'ouvre sur le côté ✅
  Quand je clique sur « Fermer les filtres » ✅
  Alors le panneau des filtres se ferme ✅
```

#### RES-04 – Achat complet sur mobile (P2) ✅

**File:** `tests/responsive.spec.ts`

```gherkin
Scénario: Passer une commande depuis un téléphone
  Étant donné que j'utilise un écran de téléphone
  Et que je suis connecté avec un nouveau compte client ✅
  Quand j'ajoute « Lampe de bureau Arco LED » au panier ✅
  Et que je passe la commande ✅
  Et que je remplis mon adresse, que je choisis la livraison standard et que je paie avec une carte acceptée ✅
  Alors la page « Merci {prénom}, votre commande est confirmée. » s'affiche ✅
  Et elle donne la référence de la commande ✅
```

*Remarque : le test utilise un nouveau compte créé avec Faker plutôt que celui d'Alex, pour ne pas ajouter de commande à ses 3 commandes. Il est lancé seulement sur Chromium, car chaque commande baisse le stock de la lampe.*

### 2. Utilisation au clavier

#### RES-05 – Lien d'évitement (P3) ✅

**File:** `tests/responsive.spec.ts`

```gherkin
Scénario: Passer directement au contenu avec le clavier
  Quand j'ouvre l'accueil ✅
  Et que j'appuie une fois sur Tab ✅
  Alors le lien « Aller au contenu » apparaît ✅
  Quand j'appuie sur Entrée ✅
  Alors j'arrive au contenu principal, sous l'en-tête ✅
```

*Remarque : vérifié sur Chromium et Firefox. Dans WebKit, comme dans Safari, la touche Tab ne s'arrête pas sur les liens par défaut.*

#### RES-06 – Onglets de la fiche produit au clavier (P3) ✅

**File:** `tests/responsive.spec.ts`

```gherkin
Scénario: Changer d'onglet avec les flèches du clavier
  Étant donné que j'ouvre la fiche « Lampe de bureau Arco LED » ✅
  Quand je clique sur l'onglet « Description » ✅
  Et que j'appuie sur Flèche droite ✅
  Alors l'onglet « Caractéristiques » est sélectionné ✅
  Et son contenu est affiché ✅
```

#### RES-07 – Connexion entièrement au clavier (P3) ✅

**File:** `tests/responsive.spec.ts`

```gherkin
Scénario: Se connecter sans utiliser la souris
  Étant donné que j'ouvre la page « Se connecter » ✅
  Quand j'atteins le champ e-mail avec Tab et que je le remplis ✅
  Et que je passe au mot de passe avec Tab et que je le remplis ✅
  Et que j'appuie sur Entrée ✅
  Alors je suis connecté et l'en-tête affiche « Bonjour Alex » ✅
```

*Remarque : pour atteindre le champ e-mail, le test passe par le lien « Aller au contenu » (Tab, Entrée, puis Tab). Vérifié sur Chromium et Firefox, pour la même raison que RES-05.*

#### RES-08 – Analyse d'accessibilité automatique (P3) ⬜

**File:** `tests/responsive.spec.ts`

```gherkin
Scénario: Aucun problème d'accessibilité critique sur les pages principales
  Quand je lance une analyse d'accessibilité sur l'accueil, une page rayon, une fiche produit et la page de connexion ⬜
  Alors aucune violation de niveau « critical » n'est remontée ⬜
```

*Remarque : pas automatisé. Ce cas demande l'outil @axe-core/playwright, qui n'est pas utilisé dans le projet. L'accessibilité est vérifiée en partie par les tests au clavier (RES-05 à RES-07).*
