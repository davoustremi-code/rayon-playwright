import { test, expect } from '../fixtures/fixtures';

// Tests rangés dans l'ordre du plan specs/pages-information.md (même ID que CAS-DE-TEST.md).
// Rien n'est modifié sur le site.
test.describe("Pages d'information", () => {
  test.beforeEach(async ({ homePage, cookieBanner }) => {
    await test.step("Ouvrir l'accueil et accepter les cookies", async () => {
      await homePage.goto();
      await cookieBanner.acceptAll();
      await expect(homePage.mainTitle).toHaveText("Tout ce qu'il faut, rayon par rayon.");
    });
  });

  test('PAG-01 - La FAQ s\'ouvre question par question @P3', async ({ page, header, infoPage }) => {
    const answer = page.getByText('Saisissez-le dans le champ « Code promo » de votre panier');

    await test.step('1. Ouvrir « Aide » dans le bandeau supérieur', async () => {
      await header.goToHelp();
    });

    await test.step('Vérifier la page « Questions fréquentes » et ses 4 groupes', async () => {
      await expect(infoPage.title).toHaveText('Questions fréquentes');
      // les 4 groupes, puis l'encadré du bas « Vous n'avez pas trouvé votre réponse ? »
      await expect(infoPage.sectionTitles).toHaveText([
        'Commandes',
        'Paiement et codes promo',
        'Livraison et retours',
        'Mon compte',
        "Vous n'avez pas trouvé votre réponse ?",
      ]);
    });

    await test.step('2. Cliquer sur « Comment utiliser un code promo ? »', async () => {
      await infoPage.clickQuestion('Comment utiliser un code promo ?');
    });

    await test.step("Vérifier que la réponse s'affiche", async () => {
      await expect(answer).toBeVisible();
    });

    await test.step('3. Recliquer sur la question', async () => {
      await infoPage.clickQuestion('Comment utiliser un code promo ?');
    });

    await test.step('Vérifier que la réponse se replie', async () => {
      await expect(answer).toBeHidden();
    });
  });

  test("PAG-02 - Les pages d'information s'affichent @P3", async ({ footer, infoPage }) => {
    await test.step('1. Ouvrir « Livraison et retours » depuis le pied de page', async () => {
      await footer.clickLink('Livraison et retours');
      await expect(infoPage.title).toHaveText('Livraison et retours');
    });

    await test.step('2. Ouvrir « Conditions générales de vente »', async () => {
      await footer.clickLink('Conditions générales de vente');
      await expect(infoPage.title).toHaveText('Conditions générales de vente');
    });

    await test.step('3. Ouvrir « Mentions légales »', async () => {
      await footer.clickLink('Mentions légales');
      await expect(infoPage.title).toHaveText('Mentions légales');
    });

    await test.step('4. Ouvrir « Confidentialité »', async () => {
      await footer.clickLink('Confidentialité');
      await expect(infoPage.title).toHaveText('Politique de confidentialité');
    });

    await test.step('5. Ouvrir « Qui sommes-nous ? »', async () => {
      await footer.clickLink('Qui sommes-nous ?');
      await expect(infoPage.title).toHaveText('Qui sommes-nous ?');
    });
  });

  test("PAG-03 - Une page d'information inconnue @P3", async ({ infoPage }) => {
    // la réponse du serveur sert à vérifier le code 404
    const response = await test.step('1. Ouvrir la page d\'information « inconnue »', async () => {
      return await infoPage.goto('inconnue');
    });

    await test.step('Vérifier la page « Ce rayon est vide » et le code 404', async () => {
      await expect(infoPage.errorTitle).toBeVisible();
      expect(response!.status()).toBe(404);
    });
  });

  test("PAG-04 - La page d'erreur propose de repartir @P2", async ({ page, productPage, infoPage, homePage, searchPage }) => {
    await test.step('1. Ouvrir la fiche d\'un produit inexistant', async () => {
      await productPage.goto('produit-inexistant');
    });

    await test.step('Vérifier « 404 » et « Ce rayon est vide »', async () => {
      await expect(infoPage.errorCode).toBeVisible();
      await expect(infoPage.errorTitle).toBeVisible();
    });

    await test.step('2. Cliquer sur « Retour à l\'accueil »', async () => {
      await infoPage.clickBackHome();
    });

    await test.step("Vérifier que l'accueil s'affiche", async () => {
      await expect(homePage.mainTitle).toHaveText("Tout ce qu'il faut, rayon par rayon.");
    });

    await test.step('3. Revenir et cliquer sur « Parcourir le catalogue »', async () => {
      await page.goBack();
      await expect(infoPage.errorTitle).toBeVisible();
      await infoPage.clickBrowseCatalog();
    });

    await test.step('Vérifier la page « Tout le catalogue »', async () => {
      await expect(searchPage.title).toHaveText('Tout le catalogue');
    });
  });

  test('PAG-05 - Le lien des CGV du paiement s\'ouvre dans un nouvel onglet @P3', async ({ context, loginPage, header, productPage, cartPage, checkoutPage }) => {
    await test.step("1. Arriver à l'étape Paiement avec le compte client", async () => {
      await loginPage.goto();
      await loginPage.login(process.env.LOGIN_EMAIL!, process.env.LOGIN_PASSWORD!);
      await expect(header.accountLink).toHaveText('Bonjour Alex');
      await productPage.goto('lampe-de-bureau-arco-led');
      await productPage.addToCart();
      await expect(productPage.addedToCartMessage).toBeVisible();
      await cartPage.goto();
      await cartPage.clickCheckout();
      await checkoutPage.clickGoToShipping();
      await checkoutPage.chooseStandardShipping();
      await checkoutPage.clickGoToPayment();
      await expect(checkoutPage.paymentTitle).toBeVisible();
    });

    await test.step('2. Cliquer sur « conditions générales de vente » et vérifier le nouvel onglet', async () => {
      // on prépare l'attente du nouvel onglet AVANT de cliquer, puis on le récupère
      const newTabPromise = context.waitForEvent('page');
      await checkoutPage.clickTermsLink();
      const newTab = await newTabPromise;
      await expect(newTab.getByRole('heading', { level: 1 })).toHaveText('Conditions générales de vente');
    });

    await test.step("Vérifier que l'onglet du paiement reste ouvert", async () => {
      await expect(checkoutPage.paymentTitle).toBeVisible();
    });
  });
});
