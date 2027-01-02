import { test, expect } from '../fixtures/fixtures';
import { createUser, createAddress, createCard } from '../utils/testData';

// Tests rangés dans l'ordre du plan specs/responsive.md (même ID que CAS-DE-TEST.md).
// Ce fichier traverse plusieurs pages, comme smoke.spec.ts : il n'a pas de Page Object à lui.
// RES-03 et RES-05 à RES-08 (filtres sur mobile, clavier, accessibilité) se font à la main.
test.describe('Responsive', () => {
  test.beforeEach(async ({ homePage, cookieBanner }) => {
    await test.step("Ouvrir l'accueil et accepter les cookies", async () => {
      await homePage.goto();
      await cookieBanner.acceptAll();
      await expect(homePage.mainTitle).toHaveText("Tout ce qu'il faut, rayon par rayon.");
    });
  });

  test.describe('Affichage mobile', () => {
    // la taille d'un écran de téléphone, pour tous les tests de ce groupe
    test.use({ viewport: { width: 390, height: 844 } });

    test("RES-01 - Mise en page mobile de l'accueil @P2", async ({ mobileMenu, header }) => {
      await test.step('1. et Vérifier que le bouton « Ouvrir le menu » est visible et la barre des rayons masquée', async () => {
        await expect(mobileMenu.openButton).toBeVisible();
        await expect(header.rayonsMenu).toBeHidden();
      });

      await test.step('Vérifier que la barre de recherche prend toute la largeur', async () => {
        await expect(header.searchBar).toBeVisible();
        // boundingBox donne la taille de l'élément : l'écran fait 390 pixels, avec une petite marge de chaque côté
        const box = await header.searchBar.boundingBox();
        expect(box!.width).toBeGreaterThan(350);
      });
    });

    test('RES-02 - Menu mobile @P2', async ({ mobileMenu, catalogPage }) => {
      await test.step('1. Cliquer sur « Ouvrir le menu »', async () => {
        await mobileMenu.open();
      });

      await test.step('Vérifier que le menu affiche les 8 rayons et Promos', async () => {
        await expect(mobileMenu.highTechItem).toBeVisible();
        await expect(mobileMenu.homeDecorItem).toBeVisible();
        await expect(mobileMenu.kitchenItem).toBeVisible();
        await expect(mobileMenu.fashionItem).toBeVisible();
        await expect(mobileMenu.sportItem).toBeVisible();
        await expect(mobileMenu.beautyItem).toBeVisible();
        await expect(mobileMenu.gamesItem).toBeVisible();
        await expect(mobileMenu.gardenItem).toBeVisible();
        await expect(mobileMenu.promosLink).toBeVisible();
        await expect(mobileMenu.shoesLink).toBeHidden();
      });

      await test.step('2. Déplier « Mode »', async () => {
        await mobileMenu.openFashion();
      });

      await test.step('Vérifier que le sous-rayon « Chaussures » est affiché', async () => {
        await expect(mobileMenu.shoesLink).toBeVisible();
      });

      await test.step('3. Cliquer sur « Chaussures »', async () => {
        await mobileMenu.goToShoes();
      });

      await test.step("Vérifier que la page Chaussures s'affiche", async () => {
        await expect(catalogPage.title).toHaveText('Chaussures');
      });

      await test.step('4. Rouvrir le menu et appuyer sur Échap', async () => {
        await mobileMenu.open();
        await expect(mobileMenu.menu).toBeVisible();
        await mobileMenu.closeWithEscape();
      });

      await test.step('Vérifier que le menu est fermé', async () => {
        await expect(mobileMenu.menu).toBeHidden();
      });
    });

    test('RES-04 - Achat complet sur mobile @P2', async ({ browserName, registerPage, accountPage, productPage, header, cartPage, checkoutPage, confirmationPage }) => {
      test.skip(browserName !== 'chromium', 'Une commande baisse le stock : on la passe sur un seul navigateur');
      // un nouveau client, pour ne pas ajouter de commande au compte d'Alex
      const user = createUser();
      const address = createAddress();
      const card = createCard();

      await test.step('Créer un nouveau compte client', async () => {
        await registerPage.goto();
        await registerPage.fillRegisterForm(user.firstName, user.lastName, user.email, user.password);
        // sur téléphone, l'en-tête n'affiche pas « Bonjour ... » : on vérifie le titre de la page
        await expect(accountPage.welcomeTitle).toHaveText('Bonjour ' + user.firstName);
      });

      await test.step('1. Ajouter « Lampe de bureau Arco LED » au panier', async () => {
        await productPage.goto('lampe-de-bureau-arco-led');
        await productPage.addToCart();
        await expect(header.cartCount).toHaveText('1');
      });

      await test.step('2. Ouvrir le panier et passer la commande', async () => {
        await cartPage.goto();
        await cartPage.clickCheckout();
      });

      await test.step("3. Remplir l'adresse, choisir la livraison standard et payer avec la carte acceptée", async () => {
        await checkoutPage.fillStreet(address.street);
        await checkoutPage.fillZipCode(address.zipCode);
        await checkoutPage.fillCity(address.city);
        await checkoutPage.clickGoToShipping();
        await checkoutPage.chooseStandardShipping();
        await checkoutPage.clickGoToPayment();
        await checkoutPage.payWithCard(card.holder, card.number, card.expiry, card.cvc);
      });

      await test.step('Vérifier la confirmation et la référence de la commande', async () => {
        await expect(confirmationPage.title).toHaveText('Merci ' + user.firstName + ', votre commande est confirmée.');
        await expect(confirmationPage.orderReference).toHaveText(/RY-\d{4}-\d{4}/);
      });
    });
  });
});
