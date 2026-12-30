# Plan de test - Page d'accueil Rayon

## Application Overview

Plan de test de la page d'accueil (/) de la boutique en ligne Rayon. Périmètre : bandeau d'annonces, en-tête (logo, recherche, Mon espace), menu principal et sous-menus, hero, tuiles d'accès rapide, sections produits (La sélection du moment, Les plus fortes baisses, Nouveautés, Les mieux notés), bandeau code promo, engagements et pied de page. Pour les liens qui quittent l'accueil, on vérifie seulement le titre principal de la page cible. Hors périmètre : création de compte, commande, inscription réelle à la newsletter, application du code BIENVENUE10. Les cas déjà couverts dans CAS-DE-TEST.md par les modules COO (cookies), REC (recherche), PAN (panier), CPT (favoris), CTC (newsletter) et RES (responsive et accessibilité) ne sont pas repris ici. Hypothèse de départ : navigateur neuf, sans session, cookies acceptés par le seed (sauf le cas 1.6 qui part d'un contexte vierge sans passer par le seed). Priorités (mêmes règles que CAS-DE-TEST.md) : P1 = critique (bloque un achat, la connexion ou la sécurité), P2 = important, P3 = secondaire. Total : 55 scénarios (3 P1, 19 P2, 33 P3).

**Avancement :** 23 / 55 cas automatisés (P1 : 3/3, P2 : 19/19, P3 : 1/33) dans `tests/home.spec.ts`

## Test Scenarios

### 1. 1. Chargement de la page et bandeau cookies

**Seed:** `tests/seed.spec.ts`

#### 1.1. 1.1 Chargement de l'accueil (P1) ✅

**File:** `tests/home.spec.ts`

```gherkin
Scénario: Chargement de l'accueil
  Étant donné que je suis un visiteur non connecté
  Quand j'ouvre la page d'accueil ✅
  Alors le titre de l'onglet est « Rayon : la boutique en ligne pour toute la maison » ✅
  Et un seul titre principal est affiché : « Tout ce qu'il faut, rayon par rayon. » ✅
  Et le texte « 139 produits choisis dans huit rayons, de la cuisine au jardin. Livrés chez vous en 3 jours, ou demain en express. » est affiché ✅
  Et les boutons « Voir les promos » et « Les nouveautés » sont visibles ✅
  Et aucune erreur n'apparaît et aucune image n'est cassée ⬜ (non automatisé)
```

#### 1.6. 1.6 Bandeau cookies sans choix : touche Échap et rechargement (P3)

**File:** `tests/home.spec.ts`

```gherkin
Scénario: Bandeau cookies sans choix : touche Échap et rechargement
  Étant donné que je suis un nouveau visiteur qui n'a encore fait aucun choix sur les cookies
  Et que le bandeau cookies est affiché sur la page d'accueil
  Quand j'appuie sur la touche Échap
  Et que je recharge la page sans faire de choix
  Alors le bandeau cookies est toujours affiché
```

*Remarque : la touche Échap ne ferme pas le bandeau (constaté pendant l'exploration).*

### 2. 2. Bandeau d'annonces (topbar)

**Seed:** `tests/seed.spec.ts`

#### 2.1. 2.1 Messages du bandeau d'annonces (P3)

**File:** `tests/home.spec.ts`

```gherkin
Scénario: Messages du bandeau d'annonces
  Étant donné que je suis sur la page d'accueil
  Quand je regarde le bandeau d'annonces tout en haut de la page
  Alors les messages « Livraison offerte dès 50 € d'achat » et « Retours gratuits sous 30 jours » sont affichés
  Et le bandeau contient les liens « Aide », « Suivre ma commande » et « Contact »
```

#### 2.2. 2.2 Liens Aide et Contact du bandeau (P3)

**File:** `tests/home.spec.ts`

```gherkin
Scénario: Liens Aide et Contact du bandeau
  Étant donné que je suis sur la page d'accueil
  Quand je clique sur « Aide » dans le bandeau
  Alors la page « Questions fréquentes » s'affiche
  Quand je reviens à l'accueil et que je clique sur « Contact »
  Alors la page « Nous contacter » s'affiche
```

#### 2.3. 2.3 Lien « Suivre ma commande » pour un visiteur non connecté (P2) ✅

**File:** `tests/home.spec.ts`

```gherkin
Scénario: Lien « Suivre ma commande » pour un visiteur non connecté
  Étant donné que je suis un visiteur non connecté sur la page d'accueil
  Quand je clique sur « Suivre ma commande » dans le bandeau ✅
  Alors je suis renvoyé vers la page « Se connecter » ✅
  Et le message « Connectez-vous pour accéder à cette page. » est affiché ✅
```

### 3. 3. En-tête : logo, recherche, Mon espace

**Seed:** `tests/seed.spec.ts`

#### 3.1. 3.1 Le logo ramène à l'accueil (P2) ✅

**File:** `tests/home.spec.ts`

```gherkin
Scénario: Le logo ramène à l'accueil
  Étant donné que je suis sur la page du panier
  Quand je clique sur le logo « rayon. » ✅
  Alors la page d'accueil s'affiche avec le titre « Tout ce qu'il faut, rayon par rayon. » ✅
```

#### 3.4. 3.4 Recherche avec un champ vide (P3)

**File:** `tests/home.spec.ts`

```gherkin
Scénario: Recherche avec un champ vide
  Étant donné que je suis sur la page d'accueil
  Quand je clique sur « Lancer la recherche » sans rien saisir
  Alors la page « Tout le catalogue » s'affiche
  Et aucun message d'erreur n'est affiché
```

*Remarque : afficher tout le catalogue pour une recherche vide est le comportement constaté pendant l'exploration.*

#### 3.7. 3.7 Lien « Se connecter » (P2) ✅

**File:** `tests/home.spec.ts`

```gherkin
Scénario: Lien « Se connecter »
  Étant donné que je suis un visiteur non connecté sur la page d'accueil
  Quand je clique sur « Se connecter » dans l'en-tête ✅
  Alors la page « Se connecter » s'affiche ✅
  Mais le message « Connectez-vous pour accéder à cette page. » n'est pas affiché ✅
```

#### 3.8. 3.8 Lien « Mes favoris » pour un visiteur non connecté (P2) ✅

**File:** `tests/home.spec.ts`

```gherkin
Scénario: Lien « Mes favoris » pour un visiteur non connecté
  Étant donné que je suis un visiteur non connecté sur la page d'accueil
  Quand je clique sur l'icône « Mes favoris » ✅
  Alors je suis renvoyé vers la page « Se connecter » ✅
  Et le message « Connectez-vous pour accéder à cette page. » est affiché ✅
```

#### 3.9. 3.9 Le mode sombre reste après un rechargement (P2) ✅

**File:** `tests/home.spec.ts`

```gherkin
Scénario: Le mode sombre reste après un rechargement
  Étant donné que je suis sur la page d'accueil en mode clair
  Quand je clique sur la lune dans l'en-tête ✅
  Alors le site passe en mode sombre ✅
  Quand je recharge la page ✅
  Alors le site est toujours en mode sombre ✅
  Quand je clique sur le soleil ✅
  Alors le site revient en mode clair ✅
```

*Remarque : même cas que NAV-18 dans CAS-DE-TEST.md.*

### 4. 4. Menu principal et sous-menus

**Seed:** `tests/seed.spec.ts`

#### 4.1. 4.1 Les 9 entrées du menu principal sont présentes (P1) ✅

**File:** `tests/home.spec.ts`

```gherkin
Scénario: Les 9 entrées du menu principal sont présentes
  Étant donné que je suis sur la page d'accueil sur un écran d'ordinateur (1280 px de large)
  Quand je regarde le menu principal « Rayons » ✅
  Alors les entrées suivantes sont affichées dans cet ordre : High-tech, Maison & déco, Cuisine, Mode, Sport & outdoor, Beauté & bien-être, Jeux & loisirs, Jardin & bricolage et Promos ✅
```

#### 4.2. 4.2 Clic sur High-tech dans le menu (P2) ✅

**File:** `tests/home.spec.ts`

```gherkin
Scénario: Clic sur High-tech dans le menu
  Étant donné que je suis sur la page d'accueil
  Quand je clique sur « High-tech » dans le menu principal ✅
  Alors la page « High-tech » s'affiche ✅
```

#### 4.3. 4.3 Clic sur les 7 autres rayons du menu (P3)

**File:** `tests/home.spec.ts`

```gherkin
Scénario: Clic sur les 7 autres rayons du menu
  Étant donné que je suis sur la page d'accueil
  Quand je clique sur chaque rayon du menu principal, en revenant à l'accueil entre chaque
  Alors « Maison & déco » ouvre la page « Maison & déco »
  Et « Cuisine » ouvre la page « Cuisine »
  Et « Mode » ouvre la page « Mode »
  Et « Sport & outdoor » ouvre la page « Sport & outdoor »
  Et « Beauté & bien-être » ouvre la page « Beauté & bien-être »
  Et « Jeux & loisirs » ouvre la page « Jeux & loisirs »
  Et « Jardin & bricolage » ouvre la page « Jardin & bricolage »
```

#### 4.4. 4.4 Clic sur Promos (P3)

**File:** `tests/home.spec.ts`

```gherkin
Scénario: Clic sur Promos
  Étant donné que je suis sur la page d'accueil
  Quand je clique sur « Promos » dans le menu principal
  Alors la page « Promotions » s'affiche
```

#### 4.5. 4.5 Survol de High-tech : sous-menu (P1) ✅

**File:** `tests/home.spec.ts`

```gherkin
Scénario: Survol de High-tech : sous-menu
  Étant donné que je suis sur la page d'accueil
  Quand je passe la souris sur « High-tech » dans le menu principal ✅
  Alors un sous-menu s'affiche avec Smartphones, Ordinateurs, Audio, Photo & vidéo et « Tout le rayon high-tech » ✅
```

#### 4.6. 4.6 Survol des autres rayons : contenu des sous-menus (P3)

**File:** `tests/home.spec.ts`

```gherkin
Scénario: Survol des autres rayons : contenu des sous-menus
  Étant donné que je suis sur la page d'accueil
  Quand je passe la souris sur chaque rayon du menu principal, l'un après l'autre
  Alors le sous-menu « Maison & déco » contient Mobilier, Luminaires, Décoration
  Et le sous-menu « Cuisine » contient Petit électroménager, Ustensiles, Arts de la table
  Et le sous-menu « Mode » contient Vêtements homme, Vêtements femme, Chaussures, Sacs & accessoires
  Et le sous-menu « Sport & outdoor » contient Fitness, Running, Camping, Vélo
  Et le sous-menu « Beauté & bien-être » contient Soins, Parfums, Bien-être
  Et le sous-menu « Jeux & loisirs » contient Jeux de société, Jouets, Livres
  Et le sous-menu « Jardin & bricolage » contient Outillage, Jardinage, Extérieur
  Et chaque sous-menu se termine par un lien « Tout le rayon ... »
```

#### 4.7. 4.7 Clic sur une sous-catégorie (P2) ✅

**File:** `tests/home.spec.ts`

```gherkin
Scénario: Clic sur une sous-catégorie
  Étant donné que je suis sur la page d'accueil
  Quand je passe la souris sur « High-tech » et que je clique sur « Smartphones » ✅
  Alors la page « Smartphones » s'affiche ✅
  Quand je reviens à l'accueil, que je passe la souris sur « High-tech » et que je clique sur « Tout le rayon high-tech » ✅
  Alors la page « High-tech » s'affiche ✅
```

#### 4.8. 4.8 Fermeture des sous-menus et entrée Promos sans sous-menu (P3)

**File:** `tests/home.spec.ts`

```gherkin
Scénario: Fermeture des sous-menus et entrée Promos sans sous-menu
  Étant donné que je suis sur la page d'accueil
  Quand je passe la souris sur « Promos »
  Alors aucun sous-menu ne s'affiche
  Quand je passe la souris sur « High-tech » puis que je sors la souris du menu
  Alors le sous-menu se ferme et ne cache plus le contenu de la page
```

### 5. 5. Hero (boutons)

**Seed:** `tests/seed.spec.ts`

#### 5.2. 5.2 Bouton « Voir les promos » (P2) ✅

**File:** `tests/home.spec.ts`

```gherkin
Scénario: Bouton « Voir les promos »
  Étant donné que je suis sur la page d'accueil
  Quand je clique sur le bouton « Voir les promos » ✅
  Alors la page « Promotions » s'affiche ✅
```

#### 5.3. 5.3 Bouton « Les nouveautés » (P3) ✅

**File:** `tests/home.spec.ts`

```gherkin
Scénario: Bouton « Les nouveautés »
  Étant donné que je suis sur la page d'accueil
  Quand je clique sur le bouton « Les nouveautés » ✅
  Alors la page « Nouveautés » s'affiche ✅
  Et la liste « Trier par » indique « Nouveautés » ✅
```

*Remarque : même cas que NAV-09 dans CAS-DE-TEST.md.*

#### 5.4. 5.4 Cohérence du nombre de produits annoncé (P3)

**File:** `tests/home.spec.ts`

```gherkin
Scénario: Cohérence du nombre de produits annoncé
  Étant donné que je suis sur la page d'accueil
  Quand j'additionne le nombre de produits affiché sur chacune des 8 tuiles d'accès rapide
  Alors le total est égal aux 139 produits annoncés en haut de la page
```

*Remarque : 23 + 17 + 16 + 20 + 20 + 13 + 15 + 15 = 139.*

### 6. 6. Tuiles d'accès rapide

**Seed:** `tests/seed.spec.ts`

#### 6.1. 6.1 Affichage des 8 tuiles avec leur compteur (P2) ✅

**File:** `tests/home.spec.ts`

```gherkin
Scénario: Affichage des 8 tuiles avec leur compteur
  Étant donné que je suis sur la page d'accueil
  Quand je regarde la zone « Accès rapide » ✅
  Alors 8 tuiles sont affichées : 23 produits High-tech, 17 produits Maison & déco, 16 produits Cuisine, 20 produits Mode, 20 produits Sport & outdoor, 13 produits Beauté & bien-être, 15 produits Jeux & loisirs, 15 produits Jardin & bricolage ✅
  Et chaque tuile a une icône ✅
```

*Remarque : les icônes sont des dessins (svg), le test vérifie qu'il y a 8 icônes dans « Accès rapide ».*

#### 6.2. 6.2 Clic sur la tuile High-tech (P2) ✅

**File:** `tests/home.spec.ts`

```gherkin
Scénario: Clic sur la tuile High-tech
  Étant donné que je suis sur la page d'accueil
  Quand je clique sur la tuile « High-tech » ✅
  Alors la page « High-tech » s'affiche ✅
```

#### 6.3. 6.3 Clic sur les 7 autres tuiles (P3)

**File:** `tests/home.spec.ts`

```gherkin
Scénario: Clic sur les 7 autres tuiles
  Étant donné que je suis sur la page d'accueil
  Quand je clique sur chaque tuile, en revenant à l'accueil entre chaque
  Alors la tuile « Maison & déco » ouvre la page « Maison & déco »
  Et la tuile « Cuisine » ouvre la page « Cuisine »
  Et la tuile « Mode » ouvre la page « Mode »
  Et la tuile « Sport & outdoor » ouvre la page « Sport & outdoor »
  Et la tuile « Beauté & bien-être » ouvre la page « Beauté & bien-être »
  Et la tuile « Jeux & loisirs » ouvre la page « Jeux & loisirs »
  Et la tuile « Jardin & bricolage » ouvre la page « Jardin & bricolage »
```

*Remarque : chaque tuile mène au même rayon que l'entrée du même nom dans le menu principal.*

#### 6.4. 6.4 Le compteur d'une tuile correspond au rayon (P3)

**File:** `tests/home.spec.ts`

```gherkin
Scénario: Le compteur d'une tuile correspond au rayon
  Étant donné que je suis sur la page d'accueil
  Et que la tuile « Cuisine » annonce 16 produits
  Quand je clique sur la tuile « Cuisine »
  Alors la page « Cuisine » annonce aussi 16 produits
```

### 7. 7. Section « La sélection du moment »

**Seed:** `tests/seed.spec.ts`

#### 7.1. 7.1 Contenu de la section (P2) ✅

**File:** `tests/home.spec.ts`

```gherkin
Scénario: Contenu de la section « La sélection du moment »
  Étant donné que je suis sur la page d'accueil
  Quand je regarde la section « La sélection du moment » ✅
  Alors 8 produits sont affichés : Enceinte Bluetooth Pulse Mini, Balance de cuisine Précis, Sérum vitamine C, Pull col rond mérinos, Lampadaire Halo, Éclairage vélo USB (paire), Sécateur ergonomique, Jeu d'ambiance Mot Masqué ✅
  Et chaque produit affiche un badge de remise (entre -17 % et -25 %) ✅
```

#### 7.2. 7.2 Lien « Tout le catalogue » (P3)

**File:** `tests/home.spec.ts`

```gherkin
Scénario: Lien « Tout le catalogue »
  Étant donné que je suis sur la page d'accueil
  Quand je clique sur « Tout le catalogue » à côté du titre de la section
  Alors la page « Tout le catalogue » s'affiche
```

#### 7.3. 7.3 Cohérence prix, prix barré et remise (P2) ✅

**File:** `tests/home.spec.ts`

```gherkin
Scénario: Cohérence prix, prix barré et remise
  Étant donné que je suis sur la page d'accueil
  Quand je compare pour chaque produit le prix, l'ancien prix barré et la remise ✅
  Alors la remise affichée correspond à l'écart entre les deux prix (par exemple Enceinte : 59,00 € au lieu de 79,00 €, soit -25 %) ✅
  Et les prix sont écrits au format « 59,00 € » ✅
  Et l'ancien prix est bien barré ⬜ (non automatisé)
```

*Remarque : le test ne fait pas le calcul, il vérifie les prix, prix barrés et remises attendus pour les 8 produits.*

### 8. 8. Bandeau code promo

**Seed:** `tests/seed.spec.ts`

#### 8.1. 8.1 Affichage du bandeau « Première commande ? » (P3)

**File:** `tests/home.spec.ts`

```gherkin
Scénario: Affichage du bandeau « Première commande ? »
  Étant donné que je suis sur la page d'accueil
  Quand je regarde le bandeau entre « La sélection du moment » et « Les plus fortes baisses »
  Alors le titre « Première commande ? -10 % sur tout le panier. » est affiché
  Et le texte « Saisissez ce code dans votre panier. Valable une fois, sans minimum d'achat. » est affiché
  Et le code BIENVENUE10 est lisible et peut être sélectionné pour le copier
```

### 9. 9. Section « Les plus fortes baisses »

**Seed:** `tests/seed.spec.ts`

#### 9.1. 9.1 Contenu de la section (P2) ✅

**File:** `tests/home.spec.ts`

```gherkin
Scénario: Contenu de la section « Les plus fortes baisses »
  Étant donné que je suis sur la page d'accueil
  Quand je regarde la section « Les plus fortes baisses » ✅
  Alors 4 produits sont affichés : Sac cabas en toile (-26 %), Enceinte Bluetooth Pulse Mini (-25 %), Robe midi fluide Capri (-25 %), Balance de cuisine Précis (-24 %) ✅
  Et chaque produit affiche son prix, son ancien prix barré et sa remise ✅
```

#### 9.2. 9.2 Lien « Toutes les promos » (P3)

**File:** `tests/home.spec.ts`

```gherkin
Scénario: Lien « Toutes les promos »
  Étant donné que je suis sur la page d'accueil
  Quand je clique sur « Toutes les promos »
  Alors la page « Promotions » s'affiche
```

#### 9.3. 9.3 Les remises sont classées par ordre décroissant (P3)

**File:** `tests/home.spec.ts`

```gherkin
Scénario: Les remises sont classées par ordre décroissant
  Étant donné que je suis sur la page d'accueil
  Quand je lis les remises de la section « Les plus fortes baisses » de gauche à droite
  Alors elles vont de la plus forte à la plus faible : -26 %, -25 %, -25 %, -24 %
  Et aucun produit de « La sélection du moment » ou de la page « Promotions » n'a une remise plus forte que -26 %
```

*Remarque : le dernier point est encore à vérifier.*

### 10. 10. Section « Nouveautés »

**Seed:** `tests/seed.spec.ts`

#### 10.1. 10.1 Contenu de la section Nouveautés (P2) ✅

**File:** `tests/home.spec.ts`

```gherkin
Scénario: Contenu de la section « Nouveautés »
  Étant donné que je suis sur la page d'accueil
  Quand je regarde la section « Nouveautés » ✅
  Alors 10 produits sont affichés : Coffret découverte 5 miniatures, Bottines chelsea Daim, Échiquier en bois massif, Kit potager sur balcon, T-shirt coton bio Essentiel, Paire d'haltères réglables 20 kg, Lot de 6 verres à vin Cristal, Smartphone Kairo Lite, Carafe en verre Source, Balance de cuisine Précis ✅
  Et chaque produit affiche sa marque, son nom, son prix et un bouton d'action ✅
```

*Remarque : il y a 6 boutons « Ajouter » et 2 liens « Choisir » ; les 2 produits en rupture de stock n'ont pas de bouton.*

#### 10.2. 10.2 Lien « Voir toutes les nouveautés » (P3)

**File:** `tests/home.spec.ts`

```gherkin
Scénario: Lien « Voir toutes les nouveautés »
  Étant donné que je suis sur la page d'accueil
  Quand je clique sur « Voir toutes les nouveautés »
  Alors la page « Nouveautés » s'affiche
```

#### 10.3. 10.3 Défilement horizontal de la liste (P3)

**File:** `tests/home.spec.ts`

```gherkin
Scénario: Défilement horizontal de la liste des nouveautés
  Étant donné que je suis sur la page d'accueil
  Quand je fais défiler la liste « Nouveautés » vers la droite (molette latérale ou Maj + molette)
  Alors les produits suivants apparaissent jusqu'à « Balance de cuisine Précis »
  Mais le reste de la page ne défile pas sur le côté
```

#### 10.4. 10.4 Produits en rupture de stock (P2) ✅

**File:** `tests/home.spec.ts`

```gherkin
Scénario: Produits en rupture de stock
  Étant donné que je suis sur la page d'accueil
  Quand je regarde les produits « Smartphone Kairo Lite » et « Carafe en verre Source » ✅
  Alors la mention « Rupture de stock » est affichée à la place du bouton d'ajout au panier ✅
  Et je ne peux pas ajouter ces produits au panier depuis l'accueil ✅
  Quand je clique sur le nom « Smartphone Kairo Lite » ✅
  Alors la fiche du produit « Smartphone Kairo Lite » s'affiche ✅
```

#### 10.5. 10.5 Cohérence des badges « Nouveau » (P3)

**File:** `tests/home.spec.ts`

```gherkin
Scénario: Cohérence des badges « Nouveau »
  Étant donné que je suis sur la page d'accueil
  Quand je regarde les badges des 10 produits de la section « Nouveautés »
  Alors seuls Coffret découverte 5 miniatures, Bottines chelsea Daim et Échiquier en bois massif portent le badge « Nouveau »
  Et Paire d'haltères réglables 20 kg et Balance de cuisine Précis portent un badge de remise
  Et les autres produits n'ont pas de badge
```

*Remarque : c'est ce qui a été constaté pendant l'exploration. C'est peut-être une incohérence à signaler : des produits sont dans « Nouveautés » sans badge « Nouveau ».*

### 11. 11. Section « Les mieux notés par nos clients »

**Seed:** `tests/seed.spec.ts`

#### 11.1. 11.1 Contenu de la section (P2) ✅

**File:** `tests/home.spec.ts`

```gherkin
Scénario: Contenu de la section « Les mieux notés par nos clients »
  Étant donné que je suis sur la page d'accueil
  Quand je regarde la section « Les mieux notés par nos clients » ✅
  Alors 4 produits sont affichés : Cadre photo Duo (5,0), Baume à lèvres karité (x3) (5,0), Montre GPS Strida Run 5 (4,7), Ordinateur portable Voltix Pro 16 (4,7) ✅
  Et chaque produit affiche sa note sur 5 et son nombre d'avis : (3), (3), (6), (3) ✅
```

#### 11.2. 11.2 Lien « Voir le classement » (P3)

**File:** `tests/home.spec.ts`

```gherkin
Scénario: Lien « Voir le classement »
  Étant donné que je suis sur la page d'accueil
  Quand je clique sur « Voir le classement »
  Alors la page « Tout le catalogue » s'affiche
  Et la liste « Trier par » indique « Meilleures notes »
```

*Remarque : même comportement que dans NAV-17 du cahier de test.*

#### 11.3. 11.3 Ordre des notes (P3)

**File:** `tests/home.spec.ts`

```gherkin
Scénario: Ordre des notes
  Étant donné que je suis sur la page d'accueil
  Quand je lis les notes de la section « Les mieux notés par nos clients » de gauche à droite
  Alors elles vont de la plus haute à la plus basse : 5,0 / 5,0 / 4,7 / 4,7
```

### 12. 12. Cartes produit (comportements communs)

**Seed:** `tests/seed.spec.ts`

#### 12.1. 12.1 Clic sur le nom d'un produit (P2) ✅

**File:** `tests/home.spec.ts`

```gherkin
Scénario: Clic sur le nom d'un produit
  Étant donné que je suis sur la page d'accueil
  Quand je clique sur le nom « Enceinte Bluetooth Pulse Mini » dans « La sélection du moment » ✅
  Alors la fiche du produit « Enceinte Bluetooth Pulse Mini » s'affiche ✅
```

#### 12.2. 12.2 Clic sur l'image / le badge d'une carte (P3)

**File:** `tests/home.spec.ts`

```gherkin
Scénario: Clic sur l'image d'un produit
  Étant donné que je suis sur la page d'accueil
  Quand je clique sur l'image du produit « Enceinte Bluetooth Pulse Mini » (à l'endroit du badge -25 %)
  Alors la fiche du produit « Enceinte Bluetooth Pulse Mini » s'affiche, comme avec un clic sur son nom
```

#### 12.4. 12.4 Bouton « Choisir » (produit avec variantes) (P2) ✅

**File:** `tests/home.spec.ts`

```gherkin
Scénario: Bouton « Choisir » d'un produit avec des options
  Étant donné que je suis sur la page d'accueil
  Quand je clique sur « Choisir » pour le produit « Pull col rond mérinos » ✅
  Alors la fiche du produit « Pull col rond mérinos » s'affiche ✅
  Mais le produit n'est pas ajouté au panier ✅
```

*Remarque : le compteur du panier n'apparaît qu'à partir d'un article, donc ici il reste caché.*

#### 12.6. 12.6 Ajout du même produit plusieurs fois (P2) ✅

**File:** `tests/home.spec.ts`

```gherkin
Scénario: Ajout du même produit plusieurs fois
  Étant donné que je suis sur la page d'accueil
  Quand je clique deux fois sur « Ajouter » pour le produit « Sérum vitamine C » ✅
  Alors le compteur du panier indique 2 articles ✅
  Et aucun message d'erreur n'est affiché ✅
  Quand j'ouvre le panier ✅
  Alors il contient une seule ligne « Sérum vitamine C » avec la quantité 2 ✅
```

#### 12.7. 12.7 Produit présent dans plusieurs sections (P3)

**File:** `tests/home.spec.ts`

```gherkin
Scénario: Produit présent dans plusieurs sections
  Étant donné que je suis sur la page d'accueil
  Quand je compare le produit « Balance de cuisine Précis » dans les 3 sections où il apparaît
  Et que je compare le produit « Enceinte Bluetooth Pulse Mini » dans les 2 sections où il apparaît
  Alors la marque, le prix, la note et le badge sont les mêmes dans chaque section
  Et la balance affiche toujours 19,00 € au lieu de 25,00 €, avec la note 3,8 et 6 avis
```

*Remarque : la marque « Vapo » pour une balance de cuisine est surprenante (donnée à confirmer).*

### 13. 13. Section « Nos engagements »

**Seed:** `tests/seed.spec.ts`

#### 13.1. 13.1 Les 4 engagements (P3)

**File:** `tests/home.spec.ts`

```gherkin
Scénario: Les 4 engagements
  Étant donné que je suis sur la page d'accueil
  Quand je regarde la zone « Nos engagements » au-dessus du pied de page
  Alors l'engagement « Livraison offerte dès 50 € d'achat » est affiché
  Et l'engagement « 30 jours pour changer d'avis, retours gratuits » est affiché
  Et l'engagement « Paiement sécurisé, carte bancaire et PayPal » est affiché
  Et l'engagement « Une équipe à l'écoute, du lundi au samedi, 9 h – 19 h » est affiché
  Et chaque engagement a une icône
```

#### 13.2. 13.2 Cohérence avec le bandeau d'annonces (P3)

**File:** `tests/home.spec.ts`

```gherkin
Scénario: Cohérence des engagements avec le bandeau d'annonces
  Étant donné que je suis sur la page d'accueil
  Quand je compare les engagements avec le bandeau d'annonces et la page « Livraison et retours »
  Alors le seuil de 50 € et le délai de 30 jours sont les mêmes partout
```

*Remarque : le bandeau dit « Retours gratuits sous 30 jours » et l'engagement dit « 30 jours pour changer d'avis » : la formulation est différente mais l'information est la même.*

### 14. 14. Pied de page

**Seed:** `tests/seed.spec.ts`

#### 14.1. 14.1 Newsletter : champ vide (P3)

**File:** `tests/home.spec.ts`

```gherkin
Scénario: Inscription à la newsletter avec un champ vide
  Étant donné que je suis sur la page d'accueil
  Quand je clique sur « S'inscrire » sans saisir d'e-mail
  Alors le navigateur bloque l'envoi avec le message « Veuillez renseigner ce champ. »
  Et je reste sur la page d'accueil
```

#### 14.3. 14.3 Liens « Rayons » du pied de page (P3)

**File:** `tests/home.spec.ts`

```gherkin
Scénario: Liens « Rayons » du pied de page
  Étant donné que je suis sur la page d'accueil
  Quand je clique sur chaque lien de la colonne « Rayons » du pied de page, en revenant à l'accueil entre chaque
  Alors « High-tech » ouvre la page « High-tech »
  Et « Maison & déco » ouvre la page « Maison & déco »
  Et « Cuisine » ouvre la page « Cuisine »
  Et « Mode » ouvre la page « Mode »
  Et « Sport & outdoor » ouvre la page « Sport & outdoor »
  Et « Beauté & bien-être » ouvre la page « Beauté & bien-être »
  Et « Jeux & loisirs » ouvre la page « Jeux & loisirs »
  Et « Jardin & bricolage » ouvre la page « Jardin & bricolage »
```

*Remarque : ces liens mènent aux mêmes pages que le menu principal.*

#### 14.4. 14.4 Liens de la colonne « Aide » (P3)

**File:** `tests/home.spec.ts`

```gherkin
Scénario: Liens de la colonne « Aide » du pied de page
  Étant donné que je suis un visiteur non connecté sur la page d'accueil
  Quand je clique sur chaque lien de la colonne « Aide », en revenant à l'accueil entre chaque
  Alors « Questions fréquentes » ouvre la page « Questions fréquentes »
  Et « Livraison et retours » ouvre la page « Livraison et retours »
  Et « Suivre ma commande » me renvoie vers la page « Se connecter »
  Et « Nous contacter » ouvre la page « Nous contacter »
```

#### 14.5. 14.5 Liens de la colonne « Rayon » (à propos et légal) (P3)

**File:** `tests/home.spec.ts`

```gherkin
Scénario: Liens de la colonne « Rayon » du pied de page
  Étant donné que je suis sur la page d'accueil
  Quand je clique sur chaque lien de la colonne « Rayon », en revenant à l'accueil entre chaque
  Alors « Qui sommes-nous ? » ouvre la page « Qui sommes-nous ? »
  Et « Conditions générales de vente » ouvre la page « Conditions générales de vente »
  Et « Mentions légales » ouvre la page « Mentions légales »
  Et « Confidentialité » ouvre la page « Politique de confidentialité »
```

#### 14.6. 14.6 Icônes des réseaux sociaux (P3)

**File:** `tests/home.spec.ts`

```gherkin
Scénario: Icônes des réseaux sociaux
  Étant donné que je suis sur la page d'accueil
  Quand je regarde les icônes des réseaux sociaux en bas de page
  Alors 6 icônes sont affichées : Instagram, Facebook, TikTok, X, YouTube et Pinterest
  Et chaque icône est annoncée comme « Rayon sur ... (nouvel onglet) » pour les lecteurs d'écran
  Et chaque icône mène vers le site du réseau social
  Quand je clique sur l'icône Instagram
  Alors Instagram s'ouvre dans un nouvel onglet
  Et l'onglet de l'accueil reste ouvert
```

*Remarque : on ne teste pas la page du réseau social elle-même, seulement l'ouverture du nouvel onglet. Côté technique, les liens ont aussi target=_blank et rel=noopener noreferrer.*

#### 14.7. 14.7 Moyens de paiement acceptés (P3)

**File:** `tests/home.spec.ts`

```gherkin
Scénario: Moyens de paiement acceptés
  Étant donné que je suis sur la page d'accueil
  Quand je regarde la liste « Moyens de paiement acceptés »
  Alors 5 logos sont affichés : Visa, Mastercard, American Express, PayPal et Apple Pay
  Et les logos ne sont pas cliquables et sont bien alignés
```

*Remarque : cohérence à vérifier avec l'engagement « carte bancaire et PayPal », qui ne cite ni Apple Pay ni American Express.*

#### 14.8. 14.8 Mention légale de démonstration (P3)

**File:** `tests/home.spec.ts`

```gherkin
Scénario: Mention légale de démonstration
  Étant donné que je suis sur la page d'accueil
  Quand je lis la ligne tout en bas de la page
  Alors le texte « © 2026 Rayon. Boutique de démonstration pour l'entraînement aux tests : aucune commande n'est réelle. » est affiché et lisible
```

### 15. 15. Cohérence générale

**Seed:** `tests/seed.spec.ts`

#### 15.5. 15.5 / et /index.php affichent la même page (P3)

**File:** `tests/home.spec.ts`

```gherkin
Scénario: L'adresse du site avec ou sans /index.php affiche la même page
  Étant donné que j'ouvre l'adresse du site sans rien après le nom
  Quand j'ouvre ensuite la même adresse avec /index.php à la fin
  Alors les deux affichent la page d'accueil avec le même contenu et le même titre principal
```

*Remarque : le logo mène à /index.php alors que l'accueil est affiché à l'adresse du site sans rien après.*
