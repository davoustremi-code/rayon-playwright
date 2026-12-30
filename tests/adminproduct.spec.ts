import { test, expect } from '../fixtures/fixtures';

// « Produit réservé aux tests » : il est créé dans l'admin, hors ligne, et aucun autre test ne l'utilise.
const productId = 144;
const productName = 'Produit réservé aux tests';
const productSlug = 'produit-reserve-aux-tests';

// Suite du plan specs/back-office.md (même ID que CAS-DE-TEST.md).
// Ces tests sont dans un fichier à part car ils sont lancés après tous les autres (projet « admin-produit ») :
// le produit est en ligne quelques secondes et la boutique passe à 140 produits.
test.describe("Back-office : stock et retrait d'un produit", () => {
  test.beforeEach(async ({ homePage, cookieBanner, loginPage, header }) => {
    await test.step("Ouvrir l'accueil et accepter les cookies", async () => {
      await homePage.goto();
      await cookieBanner.acceptAll();
      await expect(homePage.mainTitle).toHaveText("Tout ce qu'il faut, rayon par rayon.");
    });

    await test.step('Se connecter avec le compte admin', async () => {
      await loginPage.goto();
      await loginPage.login(process.env.ADMIN_EMAIL!, process.env.ADMIN_PASSWORD!);
      await expect(header.accountLink).toBeVisible();
    });
  });

  // lancé même si le test échoue : le produit ne doit pas rester en ligne
  test.afterEach(async ({ adminProductPage }) => {
    await test.step('Remettre le produit hors ligne avec un stock de 0', async () => {
      await adminProductPage.goto(productId);
      await adminProductPage.uncheckOnline();
      await adminProductPage.updateStock('0');
      await expect(adminProductPage.successMessage).toBeVisible();
      await expect(adminProductPage.onlineCheckbox).not.toBeChecked();
    });
  });

  test('ADM-11 - Mettre un produit en rupture de stock @P2', async ({ adminProductPage, productPage }) => {
    await test.step('1. Mettre le produit en ligne avec un stock de 5', async () => {
      await adminProductPage.goto(productId);
      await expect(adminProductPage.title).toHaveText('Modifier : ' + productName);
      await adminProductPage.checkOnline();
      await adminProductPage.updateStock('5');
      await expect(adminProductPage.successMessage).toBeVisible();
    });

    await test.step('2. Ouvrir sa fiche dans la boutique', async () => {
      await productPage.goto(productSlug);
    });

    await test.step("Vérifier « En stock » et qu'on peut l'ajouter au panier", async () => {
      await expect(productPage.stockStatus).toHaveText('En stock');
      await expect(productPage.addToCartButton).toBeEnabled();
    });

    await test.step('3. Modifier le produit avec un stock de 0 et enregistrer', async () => {
      await adminProductPage.goto(productId);
      await adminProductPage.updateStock('0');
    });

    await test.step('Vérifier le message « Produit enregistré. »', async () => {
      await expect(adminProductPage.successMessage).toBeVisible();
    });

    await test.step('4. Ouvrir de nouveau sa fiche dans la boutique', async () => {
      await productPage.goto(productSlug);
    });

    await test.step('Vérifier « Rupture de stock » et le bouton « Indisponible »', async () => {
      await expect(productPage.stockStatus).toHaveText('Rupture de stock');
      await expect(productPage.unavailableButton).toBeDisabled();
      await expect(productPage.addToCartButton).not.toBeVisible();
    });
  });

  test('ADM-12 - Retirer un produit de la boutique @P2', async ({ page, header, adminProductPage, adminProductsPage, searchPage, productPage, infoPage }) => {
    await test.step('1. Mettre le produit en ligne', async () => {
      await adminProductPage.goto(productId);
      await expect(adminProductPage.title).toHaveText('Modifier : ' + productName);
      await adminProductPage.checkOnline();
      await adminProductPage.clickSave();
      await expect(adminProductPage.successMessage).toBeVisible();
    });

    await test.step('2. Rechercher le produit dans la boutique', async () => {
      await header.search(productName);
    });

    await test.step('Vérifier que la recherche le trouve', async () => {
      await expect(searchPage.productNames).toHaveText(productName);
    });

    await test.step('3. Cliquer sur « Retirer de la boutique » et accepter la confirmation', async () => {
      await adminProductPage.goto(productId);
      page.once('dialog', async (dialog) => {
        await dialog.accept();
      });
      // on attend que la page soit bien chargée, sinon la fenêtre de confirmation ne s'ouvre pas
      await page.waitForLoadState();
      await adminProductPage.clickRemove();
    });

    await test.step('Vérifier le message « Produit retiré de la boutique (désactivé). »', async () => {
      await expect(adminProductsPage.removedMessage).toBeVisible();
    });

    await test.step('4. Rechercher de nouveau le produit dans la boutique', async () => {
      await header.search(productName);
    });

    await test.step('Vérifier que la recherche ne le trouve plus', async () => {
      await expect(searchPage.title).toHaveText('Résultats pour « ' + productName + ' »');
      await expect(searchPage.noResultTitle).toBeVisible();
    });

    await test.step('5. Ouvrir son ancienne adresse', async () => {
      await productPage.goto(productSlug);
    });

    await test.step("Vérifier la page d'erreur 404", async () => {
      await expect(infoPage.errorCode).toBeVisible();
      await expect(infoPage.errorTitle).toBeVisible();
    });
  });
});
