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
});
