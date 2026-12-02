import { test, expect } from '../fixtures/fixtures';

// Test de départ pour les Playwright Agents : ils le lancent avant de commencer à travailler.
// On ouvre l'accueil et on accepte les cookies, comme dans le smoke test.
test.describe('Seed', () => {
  test('seed', async ({ page, homePage, cookieBanner }) => {
    await test.step("Ouvrir l'accueil et accepter les cookies", async () => {
      await homePage.goto();
      await cookieBanner.acceptAll();
    });

    await test.step("Vérifier qu'on est bien sur l'accueil", async () => {
      await expect(page).toHaveURL('/');
    });
  });
});
