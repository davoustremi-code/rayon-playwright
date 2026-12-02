import { test, expect } from '../fixtures/fixtures';

test.describe('Accueil @P1', () => {
  test.beforeEach(async ({ page, homePage, cookieBanner }) => {
    await test.step("Ouvrir l'accueil et accepter les cookies", async () => {
      await homePage.goto();
      await cookieBanner.acceptAll();
      await expect(page).toHaveURL('/');
    });
  });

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
