import { test as setup, expect } from '../fixtures/fixtures';

// Lancé une seule fois avant tous les tests (projet « setup » dans playwright.config.ts) :
// les tests achètent ces produits, on remet du stock pour qu'ils ne tombent pas en rupture
setup('Remettre en stock les produits achetés par les tests', async ({ loginPage, header, adminProductPage }) => {
  await loginPage.goto();
  await loginPage.fillEmail(process.env.ADMIN_EMAIL!);
  await loginPage.fillPassword(process.env.ADMIN_PASSWORD!);
  await loginPage.clickLogin();
  // on attend que la connexion soit finie avant d'ouvrir l'admin
  await expect(header.accountLink).toBeVisible();

  // Lampe de bureau Arco LED
  await adminProductPage.goto(30);
  await adminProductPage.updateStock('500');
  await expect(adminProductPage.successMessage).toBeVisible();

  // Vase en grès Terra
  await adminProductPage.goto(35);
  await adminProductPage.updateStock('32');
  await expect(adminProductPage.successMessage).toBeVisible();

  // Coussin velours Moss
  await adminProductPage.goto(38);
  await adminProductPage.updateStock('90');
  await expect(adminProductPage.successMessage).toBeVisible();

  // Produit réservé aux tests (ADM-11 et ADM-12) : hors ligne, au cas où un lancement s'est arrêté au milieu
  await adminProductPage.goto(144);
  await adminProductPage.uncheckOnline();
  await adminProductPage.updateStock('0');
  await expect(adminProductPage.successMessage).toBeVisible();
});
