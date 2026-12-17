import { test, expect } from '../fixtures/fixtures';
import { createUser, createAddress, createCard } from '../utils/testData';

// Tests rangés dans l'ordre du plan specs/responsive.md (même ID que CAS-DE-TEST.md).
// Ce fichier traverse plusieurs pages, comme smoke.spec.ts : il n'a pas de Page Object à lui.
// - « Affichage mobile » : test.use() donne au navigateur la taille d'un téléphone (390 × 844).
// - « Au clavier » : taille d'écran normale, on utilise seulement le clavier (page.keyboard.press).
// RES-08 (analyse automatique avec @axe-core/playwright) n'est pas automatisé : l'outil n'est pas utilisé dans le projet.
test.describe('Responsive et accessibilité', () => {
  test.beforeEach(async ({ homePage, cookieBanner }) => {
    await test.step("Ouvrir l'accueil et accepter les cookies", async () => {
      await homePage.goto();
      await cookieBanner.acceptAll();
      await expect(homePage.mainTitle).toHaveText("Tout ce qu'il faut, rayon par rayon.");
    });
  });

  test.describe('Affichage mobile', () => {
    test.use({ viewport: { width: 390, height: 844 } });

    test("RES-01 - Mise en page mobile de l'accueil @P2", async ({ header }) => {
      await test.step('Vérifier que le bouton « Ouvrir le menu » est visible', async () => {
        await expect(header.openMenuButton).toBeVisible();
      });

      await test.step('Vérifier que la barre des rayons est masquée', async () => {
        await expect(header.rayonsMenu).toBeHidden();
      });

      await test.step('Vérifier que la barre de recherche prend toute la largeur', async () => {
        // boundingBox() donne la position et la taille de l'élément à l'écran.
        // L'écran fait 390 px de large : on enlève seulement les marges des côtés.
        const searchBox = await header.searchForm.boundingBox();
        expect(searchBox!.width).toBeGreaterThan(340);
      });
    });

    test('RES-02 - Menu mobile @P2', async ({ page, header, catalogPage }) => {
      await test.step('1. Cliquer sur « Ouvrir le menu »', async () => {
        await header.openMobileMenu();
      });

      await test.step('Vérifier que le menu liste les 8 rayons et Promos', async () => {
        await expect(header.mobileMenu).toBeVisible();
        await expect(header.mobileMenu).toContainText('High-tech');
        await expect(header.mobileMenu).toContainText('Maison & déco');
        await expect(header.mobileMenu).toContainText('Cuisine');
        await expect(header.mobileMenu).toContainText('Mode');
        await expect(header.mobileMenu).toContainText('Sport & outdoor');
        await expect(header.mobileMenu).toContainText('Beauté & bien-être');
        await expect(header.mobileMenu).toContainText('Jeux & loisirs');
        await expect(header.mobileMenu).toContainText('Jardin & bricolage');
        await expect(header.mobileMenu).toContainText('Promos');
      });

      await test.step('2. et Vérifier que « Mode » se déplie et affiche ses sous-rayons', async () => {
        await header.openMobileRayon('Mode');
        await expect(header.mobileMenu.getByRole('link', { name: 'Chaussures' })).toBeVisible();
      });

      await test.step('3. et Vérifier que « Chaussures » ouvre la page Chaussures', async () => {
        await header.clickMobileMenuLink('Chaussures');
        await expect(catalogPage.title).toHaveText('Chaussures');
      });

      await test.step('4. et Vérifier que la touche Échap ferme le menu rouvert', async () => {
        await header.openMobileMenu();
        await expect(header.mobileMenu).toBeVisible();
        await page.keyboard.press('Escape');
        await expect(header.mobileMenu).toBeHidden();
      });
    });

    test('RES-03 - Filtres sur mobile @P3', async ({ catalogPage }) => {
      await test.step('1. Ouvrir le rayon High-tech', async () => {
        await catalogPage.goto('high-tech');
      });

      // le panneau des filtres est toujours dans la page : fermé, il est poussé en dehors de l'écran.
      // toBeInViewport() vérifie s'il est vraiment à l'écran.
      await test.step('Vérifier que le panneau des filtres est en dehors de l\'écran', async () => {
        await expect(catalogPage.filtersForm).not.toBeInViewport();
      });

      await test.step('2. et Vérifier que le bouton « Filtres » ouvre le panneau', async () => {
        await catalogPage.openFilters();
        await expect(catalogPage.filtersForm).toBeInViewport();
      });

      await test.step('3. et Vérifier que « Fermer les filtres » ferme le panneau', async () => {
        await catalogPage.closeFilters();
        await expect(catalogPage.filtersForm).not.toBeInViewport();
      });
    });

    test.describe('Avec un nouveau compte', () => {
      // un nouveau client faker : la commande ne s'ajoute pas aux commandes d'Alex
      let user = createUser();

      test.beforeEach(async ({ registerPage, accountPage }) => {
        user = createUser();
        await test.step('Créer un nouveau compte client', async () => {
          await registerPage.goto();
          await registerPage.fillRegisterForm(user.firstName, user.lastName, user.email, user.password);
          // sur mobile, « Bonjour {prénom} » est caché dans l'en-tête : on attend la page « Mon compte »
          await expect(accountPage.title).toBeVisible();
        });
      });

      test('RES-04 - Achat complet sur mobile @P2', async ({ browserName, productPage, cartPage, checkoutPage, confirmationPage }) => {
        test.skip(browserName !== 'chromium', 'Une vraie commande baisse le stock : un seul navigateur suffit');
        const address = createAddress();
        const card = createCard();

        await test.step('1. Ajouter « Lampe de bureau Arco LED » au panier', async () => {
          await productPage.goto('lampe-de-bureau-arco-led');
          await productPage.addToCart();
          await expect(productPage.addedToCartMessage).toBeVisible();
        });

        await test.step('2. Passer la commande', async () => {
          await cartPage.goto();
          await cartPage.clickCheckout();
        });

        await test.step("3. Remplir l'adresse, choisir la livraison standard et payer par carte", async () => {
          await checkoutPage.fillStreet(address.street);
          await checkoutPage.fillZipCode(address.zipCode);
          await checkoutPage.fillCity(address.city);
          await checkoutPage.clickGoToShipping();
          await checkoutPage.chooseStandardShipping();
          await checkoutPage.clickGoToPayment();
          await checkoutPage.payWithCard(card.holder, card.number, card.expiry, card.cvc);
        });

        await test.step('Vérifier « Merci {prénom}, votre commande est confirmée. » et la référence', async () => {
          await expect(confirmationPage.title).toHaveText('Merci ' + user.firstName + ', votre commande est confirmée.');
          await expect(confirmationPage.orderReference).toBeVisible();
        });
      });
    });
  });

  test.describe('Au clavier', () => {
    test("RES-05 - Lien d'évitement @P3", async ({ browserName, page, header, homePage }) => {
      test.skip(browserName === 'webkit', "Comme Safari, WebKit ne s'arrête pas sur les liens avec Tab");

      await test.step("1. Ouvrir l'accueil", async () => {
        // on recharge la page : après le clic sur « Tout accepter », le Tab partirait de ce bouton
        await homePage.goto();
      });

      await test.step('2. et Vérifier que le 1er appui sur Tab fait apparaître « Aller au contenu »', async () => {
        await page.keyboard.press('Tab');
        await expect(header.skipLink).toBeFocused();
        await expect(header.skipLink).toBeInViewport();
      });

      await test.step('3. et Vérifier que Entrée amène au contenu principal, sous l\'en-tête', async () => {
        await page.keyboard.press('Enter');
        // après le saut, le Tab suivant arrive sur le 1er bouton du contenu, sans passer par l'en-tête
        await page.keyboard.press('Tab');
        await expect(homePage.promosButton).toBeFocused();
      });
    });

    test('RES-06 - Onglets de la fiche produit au clavier @P3', async ({ productPage }) => {
      await test.step('1. Ouvrir la fiche « Lampe de bureau Arco LED »', async () => {
        await productPage.goto('lampe-de-bureau-arco-led');
      });

      await test.step("2. Cliquer sur l'onglet « Description »", async () => {
        await productPage.descriptionTab.click();
      });

      await test.step('3. Appuyer sur Flèche droite', async () => {
        // press() sur l'onglet : WebKit, comme Safari, ne donne pas le focus à un bouton cliqué
        await productPage.descriptionTab.press('ArrowRight');
      });

      await test.step("Vérifier que l'onglet « Caractéristiques » est sélectionné et que son contenu s'affiche", async () => {
        await expect(productPage.specsTab).toHaveAttribute('aria-selected', 'true');
        await expect(productPage.specsTab).toBeFocused();
        await expect(productPage.specsTable).toBeVisible();
      });
    });

    test('RES-07 - Connexion entièrement au clavier @P3', async ({ browserName, page, header, loginPage }) => {
      test.skip(browserName === 'webkit', "Comme Safari, WebKit ne s'arrête pas sur les liens avec Tab");

      await test.step('1. Ouvrir « Se connecter »', async () => {
        await loginPage.goto();
      });

      await test.step("2. Atteindre le champ e-mail avec Tab et le remplir", async () => {
        // Tab puis Entrée sur « Aller au contenu », puis Tab : le champ e-mail est le 1er champ du contenu
        await page.keyboard.press('Tab');
        await page.keyboard.press('Enter');
        await page.keyboard.press('Tab');
        await expect(loginPage.emailInput).toBeFocused();
        await page.keyboard.type(process.env.LOGIN_EMAIL!);
      });

      await test.step('3. Passer au mot de passe avec Tab et le remplir', async () => {
        await page.keyboard.press('Tab');
        await expect(loginPage.passwordInput).toBeFocused();
        await page.keyboard.type(process.env.LOGIN_PASSWORD!);
      });

      await test.step('4. et Vérifier que Entrée connecte le client', async () => {
        await page.keyboard.press('Enter');
        await expect(header.accountLink).toHaveText('Bonjour Alex');
      });
    });
  });
});
