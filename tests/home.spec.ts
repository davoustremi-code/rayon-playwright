import { test, expect } from '../fixtures/fixtures';

// Tests rangés dans l'ordre du plan specs/accueil.md (même numéro que le cas du plan).
// La priorité est dans le titre de chaque test (@P1, @P2, @P3).
test.describe('Accueil', () => {
  test.beforeEach(async ({ page, homePage, cookieBanner }) => {
    await test.step("Ouvrir l'accueil et accepter les cookies", async () => {
      await homePage.goto();
      await cookieBanner.acceptAll();
      await expect(page).toHaveURL('/');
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
    test('2.3 - Lien « Suivre ma commande » pour un visiteur non connecté @P2', async ({ page, header, loginPage }) => {
      await test.step('1. Cliquer sur « Suivre ma commande » dans le bandeau', async () => {
        await header.goToTrackOrder();
      });

      await test.step('Vérifier la redirection vers la page de connexion', async () => {
        await expect(page).toHaveURL('/connexion.php?redirect=%2Fcompte.php%3Fsection%3Dcommandes');
        await expect(loginPage.title).toHaveText('Se connecter');
      });
    });
  });

  test.describe('En-tête', () => {
    test("3.1 - Le logo ramène à l'accueil @P2", async ({ page, header, cartPage, homePage }) => {
      await test.step('1. Aller sur le panier puis cliquer sur le logo', async () => {
        await cartPage.goto();
        await header.clickLogo();
      });

      await test.step("Vérifier qu'on est revenu sur l'accueil", async () => {
        await expect(page).toHaveURL('/index.php');
        await expect(homePage.mainTitle).toHaveText("Tout ce qu'il faut, rayon par rayon.");
      });
    });

    test('3.7 - Lien « Se connecter » @P2', async ({ page, header, loginPage }) => {
      await test.step("1. Cliquer sur « Se connecter » dans l'en-tête", async () => {
        await header.goToLogin();
      });

      await test.step("Vérifier que la page de connexion s'affiche", async () => {
        await expect(page).toHaveURL('/connexion.php');
        await expect(loginPage.title).toHaveText('Se connecter');
      });
    });

    test('3.8 - Lien « Mes favoris » pour un visiteur non connecté @P2', async ({ page, header, loginPage }) => {
      await test.step("1. Cliquer sur « Mes favoris » dans l'en-tête", async () => {
        await header.goToFavorites();
      });

      await test.step('Vérifier la redirection vers la page de connexion', async () => {
        await expect(page).toHaveURL('/connexion.php?redirect=%2Fcompte.php%3Fsection%3Dfavoris');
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
  });
});
