import { test, expect } from '../fixtures/fixtures';

// Tests rangés dans l'ordre du plan specs/cookies.md (même ID que CAS-DE-TEST.md).
// Chaque test Playwright démarre avec un navigateur neuf, donc sans aucun cookie : la bannière s'affiche toujours.
// Le cookie rayon_consent contient le choix en texte encodé, ex. {"analytics":true,"ads":false} :
// on le décode avec decodeURIComponent puis on le lit avec JSON.parse.
test.describe('Cookies', () => {
  test.beforeEach(async ({ homePage }) => {
    await test.step("Ouvrir l'accueil (sans cookie)", async () => {
      await homePage.goto();
      await expect(homePage.mainTitle).toHaveText("Tout ce qu'il faut, rayon par rayon.");
    });
  });

  test.describe('Bannière', () => {
    test('COO-01 - La bannière de cookies s\'affiche à la première visite @P1', async ({ cookieBanner }) => {
      await test.step('Vérifier la bannière « On utilise quelques cookies » et ses 3 boutons', async () => {
        await expect(cookieBanner.bannerTitle).toBeVisible();
        await expect(cookieBanner.customizeButton).toBeVisible();
        await expect(cookieBanner.refuseAllButton).toBeVisible();
        await expect(cookieBanner.acceptAllButton).toBeVisible();
      });
    });

    test('COO-02 - Tout accepter ferme la bannière et mémorise le choix @P1', async ({ page, context, cookieBanner }) => {
      await test.step('2. Cliquer sur « Tout accepter »', async () => {
        await cookieBanner.acceptAll();
      });

      await test.step('Vérifier que la bannière disparaît', async () => {
        await expect(cookieBanner.banner).toBeHidden();
      });

      await test.step('3. Recharger la page', async () => {
        await page.reload();
      });

      await test.step('Vérifier que la bannière ne revient pas', async () => {
        // la bannière apparaît avec un petit délai : on attend d'abord que la page soit chargée
        await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
        await expect(cookieBanner.banner).toBeHidden();
      });

      await test.step('Vérifier le cookie rayon_consent : analytics et ads à true', async () => {
        const cookies = await context.cookies();
        const consentCookie = cookies.find((cookie) => cookie.name === 'rayon_consent');
        const consent = JSON.parse(decodeURIComponent(consentCookie!.value));
        expect(consent.analytics).toBe(true);
        expect(consent.ads).toBe(true);
      });
    });

    test('COO-03 - Tout refuser ferme la bannière et mémorise le refus @P2', async ({ context, cookieBanner }) => {
      await test.step('2. Cliquer sur « Tout refuser »', async () => {
        await cookieBanner.refuseAll();
      });

      await test.step('Vérifier que la bannière disparaît', async () => {
        await expect(cookieBanner.banner).toBeHidden();
      });

      await test.step('Vérifier le cookie rayon_consent : analytics et ads à false', async () => {
        const cookies = await context.cookies();
        const consentCookie = cookies.find((cookie) => cookie.name === 'rayon_consent');
        const consent = JSON.parse(decodeURIComponent(consentCookie!.value));
        expect(consent.analytics).toBe(false);
        expect(consent.ads).toBe(false);
      });
    });

    test('COO-07 - Le consentement est conservé 6 mois @P3', async ({ context, cookieBanner }) => {
      await test.step('2. Cliquer sur « Tout accepter »', async () => {
        await cookieBanner.acceptAll();
        await expect(cookieBanner.banner).toBeHidden();
      });

      await test.step('3. et Vérifier que le cookie rayon_consent expire dans environ 180 jours', async () => {
        const cookies = await context.cookies();
        const consentCookie = cookies.find((cookie) => cookie.name === 'rayon_consent');
        // expires est en secondes depuis 1970 ; Date.now() est en millisecondes
        const in179Days = Date.now() / 1000 + 179 * 24 * 60 * 60;
        const in181Days = Date.now() / 1000 + 181 * 24 * 60 * 60;
        expect(consentCookie!.expires).toBeGreaterThan(in179Days);
        expect(consentCookie!.expires).toBeLessThan(in181Days);
      });
    });
  });

  test.describe('Fenêtre des préférences', () => {
    test('COO-04 - Personnaliser enregistre un choix partiel @P2', async ({ page, context, cookieBanner }) => {
      await test.step('2. Cliquer sur « Personnaliser »', async () => {
        await cookieBanner.customize();
      });

      await test.step('Vérifier la fenêtre et la case « Nécessaires » cochée et non modifiable', async () => {
        await expect(cookieBanner.preferencesDialog).toBeVisible();
        await expect(cookieBanner.necessaryCheckbox).toBeChecked();
        await expect(cookieBanner.necessaryCheckbox).toBeDisabled();
      });

      await test.step('3. Cocher « Mesure d\'audience » seulement', async () => {
        await cookieBanner.checkAnalytics();
      });

      await test.step('4. Cliquer sur « Enregistrer mes choix »', async () => {
        await cookieBanner.saveChoices();
      });

      await test.step('Vérifier le message « Vos préférences de cookies sont enregistrées. »', async () => {
        await expect(page.getByText('Vos préférences de cookies sont enregistrées.')).toBeVisible();
      });

      await test.step('Vérifier le cookie rayon_consent : analytics à true et ads à false', async () => {
        const cookies = await context.cookies();
        const consentCookie = cookies.find((cookie) => cookie.name === 'rayon_consent');
        const consent = JSON.parse(decodeURIComponent(consentCookie!.value));
        expect(consent.analytics).toBe(true);
        expect(consent.ads).toBe(false);
      });
    });

    test('COO-05 - Annuler dans la fenêtre des préférences ne mémorise rien @P3', async ({ context, cookieBanner }) => {
      await test.step('2. Cliquer sur « Personnaliser »', async () => {
        await cookieBanner.customize();
        await expect(cookieBanner.preferencesDialog).toBeVisible();
      });

      await test.step('3. Cliquer sur « Annuler »', async () => {
        await cookieBanner.cancel();
      });

      await test.step('Vérifier que la fenêtre se ferme et que la bannière reste affichée', async () => {
        await expect(cookieBanner.preferencesDialog).toBeHidden();
        await expect(cookieBanner.banner).toBeVisible();
      });

      await test.step("Vérifier que le cookie rayon_consent n'existe pas", async () => {
        const cookies = await context.cookies();
        const consentCookie = cookies.find((cookie) => cookie.name === 'rayon_consent');
        expect(consentCookie).toBeUndefined();
      });
    });

    test('COO-06 - Le lien « Gérer les cookies » rouvre les préférences @P3', async ({ cookieBanner, footer }) => {
      await test.step('1. Accepter les cookies', async () => {
        await cookieBanner.acceptAll();
        await expect(cookieBanner.banner).toBeHidden();
      });

      await test.step('2. Cliquer sur « Gérer les cookies » dans le pied de page', async () => {
        await footer.clickManageCookies();
      });

      await test.step('Vérifier que la fenêtre « Vos préférences de cookies » s\'ouvre', async () => {
        await expect(cookieBanner.preferencesDialog).toBeVisible();
      });
    });

    // Anomalie connue (KO attendu) : la fenêtre s'ouvre toujours avec les cases décochées.
    // Le test vérifie le comportement attendu : il reste rouge tant que l'anomalie n'est pas corrigée.
    test('COO-08 - La fenêtre des préférences reflète le choix enregistré @P3', async ({ cookieBanner, footer }) => {
      await test.step('2. Cliquer sur « Tout accepter »', async () => {
        await cookieBanner.acceptAll();
        await expect(cookieBanner.banner).toBeHidden();
      });

      await test.step('3. Cliquer sur « Gérer les cookies » dans le pied de page', async () => {
        await footer.clickManageCookies();
        await expect(cookieBanner.preferencesDialog).toBeVisible();
      });

      await test.step('Vérifier que « Mesure d\'audience » et « Publicité personnalisée » sont cochées', async () => {
        await expect(cookieBanner.analyticsCheckbox).toBeChecked();
        await expect(cookieBanner.adsCheckbox).toBeChecked();
      });
    });
  });
});
