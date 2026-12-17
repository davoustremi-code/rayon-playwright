import { test, expect } from '@playwright/test';
import { createUser } from '../../utils/testData';

// Commandes, favoris et newsletter par l'API.
// Les favoris sont testés avec un nouveau compte faker, pour ne pas toucher aux 3 favoris d'Alex.
test.describe('API - Compte client', () => {
  test("API-24 - Commandes du client par l'API @P2", async ({ request }) => {
    await test.step('1. et Vérifier GET /api/orders.php sans connexion : code 401', async () => {
      const response = await request.get('/api/orders.php');
      expect(response.status()).toBe(401);
    });

    await test.step('2. et Vérifier les commandes du client connecté : code 200 et 3 commandes', async () => {
      await request.post('/api/login.php', {
        data: { email: process.env.LOGIN_EMAIL!, password: process.env.LOGIN_PASSWORD! },
      });
      const response = await request.get('/api/orders.php');
      const body = await response.json();
      expect(response.status()).toBe(200);
      expect(body).toHaveLength(3);
    });

    await test.step("3. et Vérifier la commande RY-2026-0004 de Marie : code 404", async () => {
      const response = await request.get('/api/orders.php', { params: { ref: 'RY-2026-0004' } });
      expect(response.status()).toBe(404);
    });
  });

  test("API-32 - Détail d'une commande par l'API @P3", async ({ request }) => {
    const response = await test.step('1. et 2. Se connecter en client puis GET /api/orders.php?ref=RY-2026-0001', async () => {
      await request.post('/api/login.php', {
        data: { email: process.env.LOGIN_EMAIL!, password: process.env.LOGIN_PASSWORD! },
      });
      return await request.get('/api/orders.php', { params: { ref: 'RY-2026-0001' } });
    });

    await test.step('Vérifier le code 200, la référence, le statut « livree » et le total 647', async () => {
      const body = await response.json();
      expect(response.status()).toBe(200);
      expect(body.reference).toBe('RY-2026-0001');
      expect(body.status).toBe('livree');
      expect(body.total).toBe(647);
    });

    await test.step('Vérifier les 2 lignes : 1 Smartphone Orbe A54 et 2 Enceinte connectée Pulse Home', async () => {
      const body = await response.json();
      expect(body.items).toHaveLength(2);
      expect(body.items[0].name).toBe('Smartphone Orbe A54');
      expect(body.items[0].quantity).toBe(1);
      expect(body.items[1].name).toBe('Enceinte connectée Pulse Home');
      expect(body.items[1].quantity).toBe(2);
    });
  });

  test("API-25 - Favoris par l'API @P3", async ({ request }) => {
    const user = createUser();

    await test.step('1. et Vérifier POST /api/wishlist.php sans connexion : code 401', async () => {
      const response = await request.post('/api/wishlist.php', { data: { productId: 35 } });
      expect(response.status()).toBe(401);
    });

    await test.step('Créer un nouveau compte (il est connecté tout de suite)', async () => {
      const response = await request.post('/api/register.php', { data: user });
      expect(response.status()).toBe(201);
    });

    await test.step('2. et Vérifier le 1er envoi du produit 35 : inWishlist = true', async () => {
      const response = await request.post('/api/wishlist.php', { data: { productId: 35 } });
      const body = await response.json();
      expect(body.inWishlist).toBe(true);
    });

    await test.step('Vérifier le 2e envoi du produit 35 : inWishlist = false', async () => {
      const response = await request.post('/api/wishlist.php', { data: { productId: 35 } });
      const body = await response.json();
      expect(body.inWishlist).toBe(false);
    });
  });

  test("API-26 - Newsletter par l'API @P3", async ({ request }) => {
    const email = createUser().email;

    await test.step('1. et Vérifier une nouvelle adresse : code 201', async () => {
      const response = await request.post('/api/newsletter.php', { data: { email: email } });
      expect(response.status()).toBe(201);
    });

    await test.step('2. et Vérifier la même adresse : code 409', async () => {
      const response = await request.post('/api/newsletter.php', { data: { email: email } });
      expect(response.status()).toBe(409);
    });

    await test.step('3. et Vérifier « alex » : code 422', async () => {
      const response = await request.post('/api/newsletter.php', { data: { email: 'alex' } });
      expect(response.status()).toBe(422);
    });
  });
});
