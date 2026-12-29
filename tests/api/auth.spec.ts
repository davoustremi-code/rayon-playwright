import { test, expect } from '@playwright/test';
import { createUser } from '../../utils/testData';

// Connexion, utilisateur courant, déconnexion et création de compte par l'API.
// Le « request » de chaque test garde ses propres cookies : après un login, les requêtes suivantes sont connectées.
test.describe('API - Connexion et comptes', () => {
  test("API-10 - Connexion réussie par l'API @P1", async ({ request }) => {
    await test.step('1. et Vérifier POST /api/login.php avec le compte client', async () => {
      const response = await request.post('/api/login.php', {
        data: { email: process.env.LOGIN_EMAIL!, password: process.env.LOGIN_PASSWORD! },
      });
      const body = await response.json();
      expect(response.status()).toBe(200);
      expect(body.user.email).toBe(process.env.LOGIN_EMAIL!);
    });

    await test.step('2. et Vérifier GET /api/me.php : prénom « Alex »', async () => {
      const response = await request.get('/api/me.php');
      const body = await response.json();
      expect(response.status()).toBe(200);
      expect(body.user.firstName).toBe('Alex');
    });
  });

  test("API-11 - Connexion refusée par l'API @P1", async ({ request }) => {
    await test.step('1. et Vérifier POST /api/login.php avec un mauvais mot de passe : le code 401 et « E-mail ou mot de passe incorrect. »', async () => {
      const response = await request.post('/api/login.php', {
        data: { email: process.env.LOGIN_EMAIL!, password: 'Faux2026!' },
      });
      const body = await response.json();
      expect(response.status()).toBe(401);
      expect(body.error).toBe('E-mail ou mot de passe incorrect.');
    });
  });

  test("API-12 - Connexion d'un compte bloqué par l'API @P2", async ({ request }) => {
    await test.step('1. et Vérifier POST /api/login.php avec le compte bloqué : le code 403 et le message du compte bloqué', async () => {
      const response = await request.post('/api/login.php', {
        data: { email: process.env.BLOCKED_EMAIL!, password: process.env.BLOCKED_PASSWORD! },
      });
      const body = await response.json();
      expect(response.status()).toBe(403);
      expect(body.error).toBe('Ce compte est bloqué. Contactez le service client.');
    });
  });

  test('API-13 - Utilisateur courant sans connexion @P2', async ({ request }) => {
    await test.step('1. et Vérifier GET /api/me.php sans être connecté : le code 401 et « Authentification requise. »', async () => {
      const response = await request.get('/api/me.php');
      const body = await response.json();
      expect(response.status()).toBe(401);
      expect(body.error).toBe('Authentification requise.');
    });
  });

  test("API-31 - Déconnexion par l'API @P2", async ({ request }) => {
    await test.step('1. POST /api/login.php avec le compte client', async () => {
      const response = await request.post('/api/login.php', {
        data: { email: process.env.LOGIN_EMAIL!, password: process.env.LOGIN_PASSWORD! },
      });
      expect(response.status()).toBe(200);
    });

    await test.step('2. et Vérifier POST /api/logout.php : code 200', async () => {
      const response = await request.post('/api/logout.php');
      expect(response.status()).toBe(200);
    });

    await test.step('3. et Vérifier GET /api/me.php : code 401 et « Authentification requise. »', async () => {
      const response = await request.get('/api/me.php');
      const body = await response.json();
      expect(response.status()).toBe(401);
      expect(body.error).toBe('Authentification requise.');
    });
  });

  test("API-14 - Création de compte par l'API @P1", async ({ request }) => {
    // createUser() donne firstName, lastName, email et password : les mêmes noms que ceux attendus par l'API
    const user = createUser();
    const otherUser = createUser();

    await test.step('1. et Vérifier POST /api/register.php avec un nouveau client : code 201', async () => {
      const response = await request.post('/api/register.php', { data: user });
      const body = await response.json();
      expect(response.status()).toBe(201);
      expect(body.user.email).toBe(user.email);
    });

    await test.step('2. et Vérifier la même requête une 2e fois : code 409 (e-mail déjà utilisé)', async () => {
      const response = await request.post('/api/register.php', { data: user });
      expect(response.status()).toBe(409);
    });

    await test.step('3. et Vérifier un autre e-mail avec le mot de passe « abc » : code 422', async () => {
      const response = await request.post('/api/register.php', {
        data: { firstName: otherUser.firstName, lastName: otherUser.lastName, email: otherUser.email, password: 'abc' },
      });
      const body = await response.json();
      expect(response.status()).toBe(422);
      expect(body.fields).toHaveProperty('password');
    });
  });

  test("API-33 - Création de compte par l'API avec un domaine qui ne reçoit pas d'e-mails @P3", async ({ request }) => {
    const user = createUser();

    await test.step('1. et Vérifier POST /api/register.php avec « alex@gmail.fr » : code 422 et une erreur sur email', async () => {
      const response = await request.post('/api/register.php', {
        data: { firstName: user.firstName, lastName: user.lastName, email: 'alex@gmail.fr', password: user.password },
      });
      const body = await response.json();
      expect(response.status()).toBe(422);
      expect(body.fields.email).toBe('Adresse e-mail invalide.');
    });
  });
});
