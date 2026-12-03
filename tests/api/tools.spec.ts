import { test, expect } from '@playwright/test';
import { createUser } from '../../utils/testData';

// L'index de l'API, les outils de test (remise à zéro, boîte mail) et les méthodes HTTP refusées.
// La remise à zéro AVEC le jeton (2e partie de API-27) n'est pas lancée ici : elle effacerait les comptes
// et les commandes des autres tests en cours. Elle se fait à la main, quand on en a besoin.
test.describe('API - Index et outils de test', () => {
  test("API-01 - Index de l'API @P3", async ({ request }) => {
    const response = await test.step('1. GET /api/index.php', async () => {
      return await request.get('/api/index.php');
    });

    await test.step('Vérifier le code 200, le nom « API Rayon » et la liste des adresses', async () => {
      const body = await response.json();
      expect(response.status()).toBe(200);
      expect(body.name).toBe('API Rayon');
      expect(body).toHaveProperty('endpoints');
    });
  });

  test('API-27 - Remise à zéro protégée par le jeton @P1', async ({ request }) => {
    const response = await test.step('1. POST /api/reset.php sans en-tête X-Test-Token', async () => {
      return await request.post('/api/reset.php');
    });

    await test.step('Vérifier le code 403 et le message du jeton invalide', async () => {
      const body = await response.json();
      expect(response.status()).toBe(403);
      expect(body.error).toBe('Jeton de test invalide (en-tête X-Test-Token).');
    });
  });

  test('API-28 - Lecture des e-mails de test @P2', async ({ request }) => {
    const user = createUser();

    await test.step('1. et Vérifier GET /api/mails.php sans jeton : code 403', async () => {
      const response = await request.get('/api/mails.php');
      expect(response.status()).toBe(403);
    });

    await test.step('2. Créer un compte', async () => {
      const response = await request.post('/api/register.php', { data: user });
      expect(response.status()).toBe(201);
    });

    await test.step("Vérifier avec le jeton : 1 e-mail de bienvenue avec subject, text et links", async () => {
      const response = await request.get('/api/mails.php', {
        params: { to: user.email, type: 'bienvenue' },
        headers: { 'X-Test-Token': process.env.RAYON_TOKEN! },
      });
      const mails = await response.json();
      expect(mails).toHaveLength(1);
      expect(mails[0]).toHaveProperty('subject');
      expect(mails[0]).toHaveProperty('text');
      expect(mails[0]).toHaveProperty('links');
    });
  });

  test('API-29 - Méthode HTTP non autorisée @P3', async ({ request }) => {
    const response = await test.step('1. GET /api/login.php (seul POST est accepté)', async () => {
      return await request.get('/api/login.php');
    });

    await test.step("Vérifier le code 405, l'en-tête Allow = POST et le message", async () => {
      const body = await response.json();
      expect(response.status()).toBe(405);
      // les noms des en-têtes sont toujours en minuscules dans Playwright
      expect(response.headers()['allow']).toBe('POST');
      expect(body.error).toBe('Méthode non autorisée. Méthodes acceptées : POST.');
    });
  });
});
