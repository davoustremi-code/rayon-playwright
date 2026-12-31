import { test, expect } from '../fixtures/fixtures';
import { HomePage } from '../pages/HomePage';

// Suite du plan specs/back-office.md (même ID que CAS-DE-TEST.md).
// Ces tests sont dans un fichier à part car ils sont lancés après tous les autres (projet « admin-produit ») :
// le décor du site change quelques secondes pour tous les visiteurs.
test.describe('Back-office : thème du site', () => {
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

  // lancé même si le test échoue : le site ne doit pas rester avec le thème du test
  test.afterEach(async ({ adminThemePage }) => {
    await test.step('Remettre le thème sur « Automatique »', async () => {
      await adminThemePage.goto();
      await adminThemePage.saveAutomatic();
      await expect(adminThemePage.successMessage).toBeVisible();
      await expect(adminThemePage.automaticRadio).toBeChecked();
    });
  });

  test('ADM-21 - Activer puis désactiver le décor de Noël @P2', async ({ browser, adminThemePage }) => {
    // une deuxième fenêtre, sans connexion : ce que voit un visiteur
    const visitorPage = await browser.newPage();
    const visitorHomePage = new HomePage(visitorPage);

    await test.step('1. Ouvrir « Thème du site », choisir « Noël » et enregistrer', async () => {
      await adminThemePage.goto();
      await expect(adminThemePage.title).toHaveText('Thème du site');
      await adminThemePage.saveChristmas();
    });

    await test.step('Vérifier le message « Thème enregistré. » et le thème affiché', async () => {
      await expect(adminThemePage.successMessage).toBeVisible();
      await expect(adminThemePage.christmasRadio).toBeChecked();
      await expect(adminThemePage.currentTheme).toHaveText('Noël');
    });

    await test.step("2. Ouvrir l'accueil en tant que visiteur", async () => {
      await visitorHomePage.goto();
    });

    await test.step('Vérifier que le visiteur voit la guirlande de Noël', async () => {
      await expect(visitorHomePage.christmasGarland).toBeVisible();
    });

    await test.step('3. Choisir « Aucun » et enregistrer', async () => {
      await adminThemePage.saveNone();
    });

    await test.step('Vérifier le message « Thème enregistré. » et le thème affiché', async () => {
      await expect(adminThemePage.currentTheme).toHaveText('aucun décor');
      await expect(adminThemePage.successMessage).toBeVisible();
      await expect(adminThemePage.noneRadio).toBeChecked();
    });

    await test.step("4. Recharger l'accueil en tant que visiteur", async () => {
      await visitorHomePage.goto();
    });

    await test.step("Vérifier que l'accueil s'affiche sans la guirlande", async () => {
      await expect(visitorHomePage.mainTitle).toHaveText("Tout ce qu'il faut, rayon par rayon.");
      await expect(visitorHomePage.christmasGarland).toBeHidden();
    });

    await visitorPage.close();
  });

  test('ADM-22 - Choisir le thème Saint-Valentin puis Pâques @P2', async ({ browser, adminThemePage }) => {
    // une deuxième fenêtre, sans connexion : ce que voit un visiteur
    const visitorPage = await browser.newPage();
    const visitorHomePage = new HomePage(visitorPage);

    await test.step('1. Ouvrir « Thème du site », choisir « Saint-Valentin » et enregistrer', async () => {
      await adminThemePage.goto();
      await expect(adminThemePage.title).toHaveText('Thème du site');
      await adminThemePage.saveValentine();
    });

    await test.step('Vérifier le message « Thème enregistré. » et le thème affiché', async () => {
      await expect(adminThemePage.currentTheme).toHaveText('Saint-Valentin');
      await expect(adminThemePage.successMessage).toBeVisible();
      await expect(adminThemePage.valentineRadio).toBeChecked();
    });

    await test.step("2. Ouvrir l'accueil en tant que visiteur", async () => {
      await visitorHomePage.goto();
    });

    await test.step('Vérifier que le visiteur voit la guirlande de la Saint-Valentin', async () => {
      await expect(visitorHomePage.seasonGarland).toBeVisible();
      // l'image de la guirlande est dans le dossier du thème
      await expect(visitorHomePage.seasonGarland).toHaveCSS('background-image', /saint-valentin/);
      await expect(visitorHomePage.christmasGarland).toBeHidden();
    });

    await test.step('3. Choisir « Pâques » et enregistrer', async () => {
      await adminThemePage.saveEaster();
    });

    await test.step('Vérifier le message « Thème enregistré. » et le thème affiché', async () => {
      await expect(adminThemePage.currentTheme).toHaveText('Pâques');
      await expect(adminThemePage.successMessage).toBeVisible();
      await expect(adminThemePage.easterRadio).toBeChecked();
    });

    await test.step("4. Recharger l'accueil en tant que visiteur", async () => {
      await visitorHomePage.goto();
    });

    await test.step('Vérifier que le visiteur voit la guirlande de Pâques', async () => {
      await expect(visitorHomePage.seasonGarland).toBeVisible();
      await expect(visitorHomePage.seasonGarland).toHaveCSS('background-image', /paques/);
      await expect(visitorHomePage.christmasGarland).toBeHidden();
    });

    await visitorPage.close();
  });

  test('ADM-23 - Choisir le thème Été, Rentrée puis Halloween @P2', async ({ browser, adminThemePage }) => {
    // une deuxième fenêtre, sans connexion : ce que voit un visiteur
    const visitorPage = await browser.newPage();
    const visitorHomePage = new HomePage(visitorPage);

    await test.step('1. Ouvrir « Thème du site », choisir « Été » et enregistrer', async () => {
      await adminThemePage.goto();
      await expect(adminThemePage.title).toHaveText('Thème du site');
      await adminThemePage.saveSummer();
    });

    await test.step('Vérifier le message « Thème enregistré. » et le thème affiché', async () => {
      await expect(adminThemePage.currentTheme).toHaveText('Été');
      await expect(adminThemePage.successMessage).toBeVisible();
      await expect(adminThemePage.summerRadio).toBeChecked();
    });

    await test.step("2. Ouvrir l'accueil en tant que visiteur", async () => {
      await visitorHomePage.goto();
    });

    await test.step("Vérifier que le visiteur voit la guirlande de l'été", async () => {
      await expect(visitorHomePage.seasonGarland).toBeVisible();
      await expect(visitorHomePage.seasonGarland).toHaveCSS('background-image', /ete/);
      await expect(visitorHomePage.christmasGarland).toBeHidden();
    });

    await test.step('3. Choisir « Rentrée » et enregistrer', async () => {
      await adminThemePage.saveBackToSchool();
    });

    await test.step('Vérifier le message « Thème enregistré. » et le thème affiché', async () => {
      await expect(adminThemePage.currentTheme).toHaveText('Rentrée');
      await expect(adminThemePage.successMessage).toBeVisible();
      await expect(adminThemePage.backToSchoolRadio).toBeChecked();
    });

    await test.step("4. Recharger l'accueil en tant que visiteur", async () => {
      await visitorHomePage.goto();
    });

    await test.step('Vérifier que le visiteur voit la guirlande de la rentrée', async () => {
      await expect(visitorHomePage.seasonGarland).toBeVisible();
      await expect(visitorHomePage.seasonGarland).toHaveCSS('background-image', /rentree/);
      await expect(visitorHomePage.christmasGarland).toBeHidden();
    });

    await test.step('5. Choisir « Halloween » et enregistrer', async () => {
      await adminThemePage.saveHalloween();
    });

    await test.step('Vérifier le message « Thème enregistré. » et le thème affiché', async () => {
      await expect(adminThemePage.currentTheme).toHaveText('Halloween');
      await expect(adminThemePage.successMessage).toBeVisible();
      await expect(adminThemePage.halloweenRadio).toBeChecked();
    });

    await test.step("6. Recharger l'accueil en tant que visiteur", async () => {
      await visitorHomePage.goto();
    });

    await test.step("Vérifier que le visiteur voit la guirlande d'Halloween", async () => {
      await expect(visitorHomePage.seasonGarland).toBeVisible();
      await expect(visitorHomePage.seasonGarland).toHaveCSS('background-image', /halloween/);
      await expect(visitorHomePage.christmasGarland).toBeHidden();
    });

    await visitorPage.close();
  });
});
