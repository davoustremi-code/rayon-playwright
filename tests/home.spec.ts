import { test, expect } from '../fixtures/fixtures';

// Tests rangés dans l'ordre du plan specs/accueil.md (même numéro que le cas du plan).
// La priorité est dans le titre de chaque test (@P1, @P2, @P3).
// Pas d'URL dans les vérifications : on vérifie ce qui s'affiche (titre de la page, message).
test.describe('Accueil', () => {
  test.beforeEach(async ({ homePage, cookieBanner }) => {
    await test.step("Ouvrir l'accueil et accepter les cookies", async () => {
      await homePage.goto();
      await cookieBanner.acceptAll();
      await expect(homePage.mainTitle).toHaveText("Tout ce qu'il faut, rayon par rayon.");
    });
  });

  test.describe('Chargement', () => {
    test("1.1 - Chargement de l'accueil @P1", async ({ page, homePage }) => {
      await test.step("Vérifier le titre de l'onglet et le titre principal", async () => {
        await expect(page).toHaveTitle('Rayon : la boutique en ligne pour toute la maison');
        await expect(homePage.mainTitle).toHaveCount(1);
        await expect(homePage.mainTitle).toHaveText("Tout ce qu'il faut, rayon par rayon.");
      });

      await test.step('Vérifier le texte du hero et les deux boutons', async () => {
        await expect(homePage.heroText).toHaveText(
          '139 produits choisis dans huit rayons, de la cuisine au jardin. Livrés chez vous en 3 jours, ou demain en express.'
        );
        await expect(homePage.promosButton).toBeVisible();
        await expect(homePage.newProductsButton).toBeVisible();
      });
    });
  });

  test.describe("Bandeau d'annonces", () => {
    test('2.3 - Lien « Suivre ma commande » pour un visiteur non connecté @P2', async ({ header, loginPage }) => {
      await test.step('1. Cliquer sur « Suivre ma commande » dans le bandeau', async () => {
        await header.goToTrackOrder();
      });

      await test.step('Vérifier la redirection vers la page de connexion', async () => {
        await expect(loginPage.redirectMessage).toBeVisible();
        await expect(loginPage.title).toHaveText('Se connecter');
      });
    });
  });

  test.describe('En-tête', () => {
    test("3.1 - Le logo ramène à l'accueil @P2", async ({ header, cartPage, homePage }) => {
      await test.step('1. Aller sur le panier puis cliquer sur le logo', async () => {
        await cartPage.goto();
        await header.clickLogo();
      });

      await test.step("Vérifier qu'on est revenu sur l'accueil", async () => {
        await expect(homePage.mainTitle).toHaveText("Tout ce qu'il faut, rayon par rayon.");
      });
    });

    test('3.7 - Lien « Se connecter » @P2', async ({ header, loginPage }) => {
      await test.step("1. Cliquer sur « Se connecter » dans l'en-tête", async () => {
        await header.goToLogin();
      });

      await test.step("Vérifier que la page de connexion s'affiche, sans message de redirection", async () => {
        await expect(loginPage.title).toHaveText('Se connecter');
        await expect(loginPage.redirectMessage).toBeHidden();
      });
    });

    test('3.8 - Lien « Mes favoris » pour un visiteur non connecté @P2', async ({ header, loginPage }) => {
      await test.step("1. Cliquer sur « Mes favoris » dans l'en-tête", async () => {
        await header.goToFavorites();
      });

      await test.step('Vérifier la redirection vers la page de connexion', async () => {
        await expect(loginPage.redirectMessage).toBeVisible();
        await expect(loginPage.title).toHaveText('Se connecter');
      });
    });

    test('3.9 - Le mode sombre reste après un rechargement @P2', async ({ page, header }) => {
      await test.step('1. Cliquer sur la lune', async () => {
        await header.clickThemeButton();
      });

      await test.step('Vérifier que le site est en mode sombre', async () => {
        await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
        await expect(header.themeButton).toHaveAttribute('aria-label', 'Passer en mode clair');
      });

      await test.step('2. Recharger la page', async () => {
        await page.reload();
      });

      await test.step('Vérifier que le site est toujours en mode sombre', async () => {
        await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
      });

      await test.step('3. Cliquer sur le soleil', async () => {
        await header.clickThemeButton();
      });

      await test.step('Vérifier que le site est revenu en mode clair', async () => {
        await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
        await expect(header.themeButton).toHaveAttribute('aria-label', 'Passer en mode sombre');
      });
    });
  });

  test.describe('Menu principal', () => {
    test('4.1 - Les 9 entrées du menu principal sont présentes @P1', async ({ header }) => {
      await test.step('Vérifier les 9 entrées du menu dans le bon ordre', async () => {
        await expect(header.rayonsLinks).toHaveText([
          'High-tech',
          'Maison & déco',
          'Cuisine',
          'Mode',
          'Sport & outdoor',
          'Beauté & bien-être',
          'Jeux & loisirs',
          'Jardin & bricolage',
          'Promos',
        ]);
      });
    });

    test('4.2 - Clic sur High-tech dans le menu @P2', async ({ header, catalogPage }) => {
      await test.step('1. Cliquer sur « High-tech » dans le menu principal', async () => {
        await header.goToRayon('High-tech');
      });

      await test.step("Vérifier que la page High-tech s'affiche", async () => {
        await expect(catalogPage.title).toHaveText('High-tech');
      });
    });

    test('4.5 - Survol de High-tech : sous-menu @P1', async ({ header }) => {
      await test.step('1. Survoler « High-tech » dans la barre des rayons', async () => {
        await header.hoverRayon('High-tech');
      });

      await test.step('Vérifier les liens du sous-menu High-tech', async () => {
        await expect(header.smartphonesLink).toBeVisible();
        await expect(header.computersLink).toBeVisible();
        await expect(header.audioLink).toBeVisible();
        await expect(header.photoVideoLink).toBeVisible();
        await expect(header.allHighTechLink).toBeVisible();
      });
    });

    test('4.7 - Clic sur une sous-catégorie @P2', async ({ header, homePage, catalogPage }) => {
      await test.step('1. Survoler « High-tech » puis cliquer sur « Smartphones »', async () => {
        await header.hoverRayon('High-tech');
        await header.goToSmartphones();
      });

      await test.step("Vérifier que la page Smartphones s'affiche", async () => {
        await expect(catalogPage.title).toHaveText('Smartphones');
      });

      await test.step("2. Revenir à l'accueil, survoler « High-tech » puis cliquer sur « Tout le rayon high-tech »", async () => {
        await homePage.goto();
        await header.hoverRayon('High-tech');
        await header.goToAllHighTech();
      });

      await test.step("Vérifier que la page High-tech s'affiche", async () => {
        await expect(catalogPage.title).toHaveText('High-tech');
      });
    });
  });

  test.describe('Hero', () => {
    test('5.2 - Bouton « Voir les promos » @P2', async ({ homePage, catalogPage }) => {
      await test.step('1. Cliquer sur « Voir les promos »', async () => {
        await homePage.goToPromos();
      });

      await test.step("Vérifier que la page Promotions s'affiche", async () => {
        await expect(catalogPage.title).toHaveText('Promotions');
      });
    });

    // même cas que NAV-09 dans CAS-DE-TEST.md
    test('5.3 - Bouton « Les nouveautés » @P3', async ({ homePage, catalogPage }) => {
      await test.step('1. Cliquer sur « Les nouveautés »', async () => {
        await homePage.goToNewProducts();
      });

      await test.step("Vérifier que la page Nouveautés s'affiche, triée par nouveauté", async () => {
        await expect(catalogPage.title).toHaveText('Nouveautés');
        await expect(catalogPage.sortSelect).toHaveValue('nouveautes');
      });
    });
  });

  test.describe("Tuiles d'accès rapide", () => {
    test('6.1 - Affichage des 8 tuiles avec leur compteur @P2', async ({ homePage }) => {
      await test.step('Vérifier les 8 tuiles et leur compteur dans le bon ordre', async () => {
        await expect(homePage.quickAccessTiles).toHaveText([
          '23 produits High-tech',
          '17 produits Maison & déco',
          '16 produits Cuisine',
          '20 produits Mode',
          '20 produits Sport & outdoor',
          '13 produits Beauté & bien-être',
          '15 produits Jeux & loisirs',
          '15 produits Jardin & bricolage',
        ]);
      });

      await test.step('Vérifier que chaque tuile a une icône', async () => {
        await expect(homePage.quickAccessIcons).toHaveCount(8);
      });
    });

    test('6.2 - Clic sur la tuile High-tech @P2', async ({ homePage, catalogPage }) => {
      await test.step('1. Cliquer sur la tuile « High-tech »', async () => {
        await homePage.goToHighTechTile();
      });

      await test.step("Vérifier que la page High-tech s'affiche", async () => {
        await expect(catalogPage.title).toHaveText('High-tech');
      });
    });
  });

  test.describe('La sélection du moment', () => {
    test('7.1 - Contenu de la section @P2', async ({ homePage }) => {
      await test.step('Vérifier les 8 produits de la section', async () => {
        await expect(homePage.selectionNames).toHaveText([
          'Enceinte Bluetooth Pulse Mini',
          'Balance de cuisine Précis',
          'Sérum vitamine C',
          'Pull col rond mérinos',
          'Lampadaire Halo',
          'Éclairage vélo USB (paire)',
          'Sécateur ergonomique',
          "Jeu d'ambiance Mot Masqué",
        ]);
      });

      await test.step('Vérifier que chaque carte a un badge de remise', async () => {
        await expect(homePage.selectionBadges).toHaveCount(8);
      });
    });

    test('7.3 - Cohérence prix, prix barré et remise @P2', async ({ homePage }) => {
      await test.step('Vérifier les prix des 8 cartes', async () => {
        await expect(homePage.selectionPrices).toHaveText([
          '59,00 €',
          '19,00 €',
          '32,00 €',
          '79,00 €',
          '139,00 €',
          '29,00 €',
          '24,00 €',
          '19,00 €',
        ]);
      });

      await test.step('Vérifier les prix barrés', async () => {
        await expect(homePage.selectionOldPrices).toHaveText([
          '79,00 €',
          '25,00 €',
          '39,00 €',
          '99,00 €',
          '169,00 €',
          '35,00 €',
          '29,00 €',
          '24,00 €',
        ]);
      });

      await test.step('Vérifier les badges de remise', async () => {
        await expect(homePage.selectionBadges).toHaveText([
          '-25 %',
          '-24 %',
          '-18 %',
          '-20 %',
          '-18 %',
          '-17 %',
          '-17 %',
          '-21 %',
        ]);
      });
    });
  });

  test.describe('Les plus fortes baisses', () => {
    test('9.1 - Contenu de la section @P2', async ({ homePage }) => {
      await test.step('Vérifier les 4 produits de la section', async () => {
        await expect(homePage.biggestDropsNames).toHaveText([
          'Sac cabas en toile',
          'Enceinte Bluetooth Pulse Mini',
          'Robe midi fluide Capri',
          'Balance de cuisine Précis',
        ]);
      });

      await test.step('Vérifier les badges, les prix et les prix barrés', async () => {
        await expect(homePage.biggestDropsBadges).toHaveText(['-26 %', '-25 %', '-25 %', '-24 %']);
        await expect(homePage.biggestDropsPrices).toHaveText(['29,00 €', '59,00 €', '59,00 €', '19,00 €']);
        await expect(homePage.biggestDropsOldPrices).toHaveText(['39,00 €', '79,00 €', '79,00 €', '25,00 €']);
      });
    });
  });

  test.describe('Nouveautés', () => {
    test('10.1 - Contenu de la section Nouveautés @P2', async ({ homePage }) => {
      await test.step('Vérifier les 10 produits de la section', async () => {
        await expect(homePage.newProductsNames).toHaveText([
          'Coffret découverte 5 miniatures',
          'Bottines chelsea Daim',
          'Échiquier en bois massif',
          'Kit potager sur balcon',
          'T-shirt coton bio Essentiel',
          "Paire d'haltères réglables 20 kg",
          'Lot de 6 verres à vin Cristal',
          'Smartphone Kairo Lite',
          'Carafe en verre Source',
          'Balance de cuisine Précis',
        ]);
      });

      await test.step("Vérifier la marque, le prix et le bouton d'action des cartes", async () => {
        await expect(homePage.newProductsBrands).toHaveCount(10);
        await expect(homePage.newProductsPrices).toHaveCount(10);
        // 6 boutons « Ajouter » + 2 liens « Choisir » : les 2 autres produits sont en rupture (cas 10.4)
        await expect(homePage.newProductsAddButtons).toHaveCount(6);
        await expect(homePage.newProductsChooseLinks).toHaveCount(2);
      });
    });

    test('10.4 - Produits en rupture de stock @P2', async ({ homePage, productPage }) => {
      await test.step('Vérifier les 2 cartes en rupture de stock', async () => {
        await expect(homePage.smartphoneKairoCard).toContainText('Rupture de stock');
        await expect(homePage.carafeCard).toContainText('Rupture de stock');
        // pas de bouton « Ajouter » sur ces 2 cartes
        await expect(homePage.smartphoneKairoCard).not.toContainText('Ajouter');
        await expect(homePage.carafeCard).not.toContainText('Ajouter');
      });

      await test.step('1. Cliquer sur le nom « Smartphone Kairo Lite »', async () => {
        await homePage.goToSmartphoneKairo();
      });

      await test.step("Vérifier que la fiche du produit s'affiche", async () => {
        await expect(productPage.title).toHaveText('Smartphone Kairo Lite');
      });
    });
  });

  test.describe('Les mieux notés', () => {
    test('11.1 - Contenu de la section @P2', async ({ homePage }) => {
      await test.step('Vérifier les 4 produits de la section', async () => {
        await expect(homePage.topRatedNames).toHaveText([
          'Cadre photo Duo',
          'Baume à lèvres karité (x3)',
          'Montre GPS Strida Run 5',
          'Ordinateur portable Voltix Pro 16',
        ]);
      });

      await test.step("Vérifier la note et le nombre d'avis de chaque carte", async () => {
        await expect(homePage.topRatedRatings).toHaveText([
          'Note : 5,0 sur 5',
          'Note : 5,0 sur 5',
          'Note : 4,7 sur 5',
          'Note : 4,7 sur 5',
        ]);
        await expect(homePage.topRatedReviews).toHaveText(['(3)', '(3)', '(6)', '(3)']);
      });
    });
  });

  test.describe('Cartes produit', () => {
    test("12.1 - Clic sur le nom d'un produit @P2", async ({ homePage, productPage }) => {
      await test.step('1. Cliquer sur « Enceinte Bluetooth Pulse Mini » dans « La sélection du moment »', async () => {
        await homePage.goToEnceinte();
      });

      await test.step("Vérifier que la fiche du produit s'affiche", async () => {
        await expect(productPage.title).toHaveText('Enceinte Bluetooth Pulse Mini');
      });
    });

    test('12.4 - Bouton « Choisir » (produit avec variantes) @P2', async ({ homePage, header, productPage }) => {
      await test.step('1. Cliquer sur « Choisir » de la carte « Pull col rond mérinos »', async () => {
        await homePage.choosePull();
      });

      await test.step("Vérifier que la fiche s'affiche et que le panier est toujours vide", async () => {
        await expect(productPage.title).toHaveText('Pull col rond mérinos');
        // le compteur du panier est caché tant que le panier est vide
        await expect(header.cartCount).toBeHidden();
      });
    });

    test('12.6 - Ajout du même produit plusieurs fois @P2', async ({ homePage, header, cartPage }) => {
      await test.step('1. Cliquer deux fois sur « Ajouter » pour « Sérum vitamine C »', async () => {
        await homePage.addSerumToCart();
        await expect(header.cartCount).toHaveText('1');
        await homePage.addSerumToCart();
      });

      await test.step("Vérifier que le compteur passe à 2, sans message d'erreur", async () => {
        await expect(header.cartCount).toHaveText('2');
        await expect(homePage.errorMessages).toHaveCount(0);
      });

      await test.step('2. Ouvrir le panier', async () => {
        await cartPage.goto();
      });

      await test.step('Vérifier une seule ligne avec la quantité 2', async () => {
        await expect(cartPage.title).toHaveText('Mon panier');
        await expect(cartPage.cartLines).toHaveCount(1);
        await expect(cartPage.quantityInputs).toHaveValue('2');
      });
    });
  });
});
