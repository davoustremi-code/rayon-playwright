import { test, expect } from '../../fixtures/fixtures';

// Panier et codes promo par l'API. Chaque test a son propre panier (nouveaux cookies) : rien n'est enregistré.
// Produits utilisés : 30 = Lampe de bureau Arco LED (59 €), 38 = Coussin velours Moss, 51 = Balance de cuisine Précis (2 en stock),
// 3 = Smartphone Orbe A54 (avec options), 5 = Smartphone Kairo Lite (en rupture).
test.describe('API - Panier', () => {
  test('API-15 - Panier vide @P2', async ({ request }) => {
    const response = await test.step('1. GET /api/cart.php avec un nouveau panier', async () => {
      return await request.get('/api/cart.php');
    });

    await test.step('Vérifier le code 200, count = 0, items vide et total = 0', async () => {
      const body = await response.json();
      expect(response.status()).toBe(200);
      expect(body.count).toBe(0);
      expect(body.items).toHaveLength(0);
      expect(body.total).toBe(0);
    });
  });

  test("API-16 - Ajouter au panier par l'API @P1", async ({ request }) => {
    const response = await test.step('1. POST /api/cart.php avec 2 lampes (productId 30)', async () => {
      return await request.post('/api/cart.php', { data: { productId: 30, quantity: 2 } });
    });

    await test.step('Vérifier le code 201 et le panier : 2 articles, 118 €, livraison offerte', async () => {
      const body = await response.json();
      expect(response.status()).toBe(201);
      expect(body.cart.count).toBe(2);
      expect(body.cart.subtotal).toBe(118);
      expect(body.cart.shipping).toBe(0);
      expect(body.cart.total).toBe(118);
    });
  });

  test('API-17 - Ajout sans les options obligatoires @P2', async ({ request }) => {
    const response = await test.step('1. POST /api/cart.php avec le Smartphone Orbe A54 sans options', async () => {
      return await request.post('/api/cart.php', { data: { productId: 3, quantity: 1 } });
    });

    await test.step('Vérifier le code 422 et « Veuillez choisir : stockage. »', async () => {
      const body = await response.json();
      expect(response.status()).toBe(422);
      expect(body.error).toBe('Veuillez choisir : stockage.');
    });
  });

  test("API-18 - Ajout d'un produit en rupture @P2", async ({ request }) => {
    const response = await test.step('1. POST /api/cart.php avec le Smartphone Kairo Lite', async () => {
      return await request.post('/api/cart.php', {
        data: { productId: 5, quantity: 1, options: { Stockage: '128 Go', Couleur: 'Noir' } },
      });
    });

    await test.step('Vérifier le code 422 et « Ce produit est en rupture de stock. »', async () => {
      const body = await response.json();
      expect(response.status()).toBe(422);
      expect(body.error).toBe('Ce produit est en rupture de stock.');
    });
  });

  test("API-19 - Ajout d'un produit inexistant @P3", async ({ request }) => {
    const response = await test.step('1. POST /api/cart.php avec productId 9999', async () => {
      return await request.post('/api/cart.php', { data: { productId: 9999, quantity: 1 } });
    });

    await test.step("Vérifier le code 404 et « Ce produit n'existe pas. »", async () => {
      const body = await response.json();
      expect(response.status()).toBe(404);
      expect(body.error).toBe("Ce produit n'existe pas.");
    });
  });

  test("API-20 - Ajout d'une quantité nulle @P3", async ({ request }) => {
    const response = await test.step('1. POST /api/cart.php avec quantity 0', async () => {
      return await request.post('/api/cart.php', { data: { productId: 30, quantity: 0 } });
    });

    await test.step('Vérifier le code 422 et « La quantité doit être au moins de 1. »', async () => {
      const body = await response.json();
      expect(response.status()).toBe(422);
      expect(body.error).toBe('La quantité doit être au moins de 1.');
    });
  });

  // Anomalie trouvée : pour un produit sans options, le site ramène la quantité à 1 au lieu de 2
  // (même cause que PAN-07). Le test vérifie le comportement attendu : il reste rouge tant que ce n'est pas corrigé.
  test('API-21 - Modifier une quantité au-delà du stock @P2', async ({ request }) => {
    let key = '';

    await test.step('1. POST /api/cart.php avec 1 balance de cuisine (2 en stock)', async () => {
      const response = await request.post('/api/cart.php', { data: { productId: 51, quantity: 1 } });
      const body = await response.json();
      expect(response.status()).toBe(201);
      // la clé de la ligne sert ensuite à la modifier
      key = body.added.key;
    });

    await test.step('2. et Vérifier PATCH avec quantity 5 : code 422 et quantité ramenée à 2', async () => {
      const response = await request.patch('/api/cart.php', { data: { key: key, quantity: 5 } });
      const body = await response.json();
      expect(response.status()).toBe(422);
      expect(body.error).toBe('Stock insuffisant : quantité ramenée à 2.');
      expect(body.cart.count).toBe(2);
    });
  });

  test('API-22 - Retirer une ligne et vider le panier @P3', async ({ request }) => {
    let firstKey = '';

    await test.step('1. Ajouter 2 produits (la lampe et le coussin)', async () => {
      const response = await request.post('/api/cart.php', { data: { productId: 30, quantity: 1 } });
      const body = await response.json();
      firstKey = body.added.key;
      await request.post('/api/cart.php', { data: { productId: 38, quantity: 1 } });
    });

    await test.step('2. et Vérifier DELETE avec la clé du premier : code 200 et 1 ligne restante', async () => {
      const response = await request.delete('/api/cart.php', { params: { key: firstKey } });
      const body = await response.json();
      expect(response.status()).toBe(200);
      expect(body.cart.items).toHaveLength(1);
    });

    await test.step('3. et Vérifier DELETE avec une clé inexistante : code 404', async () => {
      const response = await request.delete('/api/cart.php', { params: { key: 'inexistante' } });
      expect(response.status()).toBe(404);
    });

    await test.step('4. et Vérifier DELETE sans clé : code 200 et panier vide', async () => {
      const response = await request.delete('/api/cart.php');
      const body = await response.json();
      expect(response.status()).toBe(200);
      expect(body.cart.count).toBe(0);
    });
  });

  test("API-23 - Code promo par l'API @P2", async ({ request }) => {
    await test.step('1. et Vérifier un code avec un panier vide : code 422 et « Votre panier est vide. »', async () => {
      const response = await request.post('/api/coupon.php', { data: { code: 'BIENVENUE10' } });
      const body = await response.json();
      expect(response.status()).toBe(422);
      expect(body.error).toBe('Votre panier est vide.');
    });

    await test.step('2. et Vérifier BIENVENUE10 avec 2 lampes : code 200 et 11,80 € de réduction', async () => {
      await request.post('/api/cart.php', { data: { productId: 30, quantity: 2 } });
      const response = await request.post('/api/coupon.php', { data: { code: 'BIENVENUE10' } });
      const body = await response.json();
      expect(response.status()).toBe(200);
      expect(body.cart.coupon).toBe('BIENVENUE10');
      expect(body.cart.discount).toBe(11.8);
    });

    await test.step('3. et Vérifier NOEL2025 : code 422 et « Ce code promo a expiré. »', async () => {
      const response = await request.post('/api/coupon.php', { data: { code: 'NOEL2025' } });
      const body = await response.json();
      expect(response.status()).toBe(422);
      expect(body.error).toBe('Ce code promo a expiré.');
    });
  });

  test('API-30 - Un panier rempli par l\'API est visible dans le site @P2', async ({ page, cartPage, header }) => {
    await test.step('1. POST /api/cart.php avec la lampe, avec les cookies du navigateur', async () => {
      // page.request partage les cookies du navigateur : le panier créé par l'API est le même que celui du site
      const response = await page.request.post('/api/cart.php', { data: { productId: 30, quantity: 1 } });
      expect(response.status()).toBe(201);
    });

    await test.step('2. Ouvrir la page du panier', async () => {
      await cartPage.goto();
    });

    await test.step('Vérifier la ligne « Lampe de bureau Arco LED » et le chiffre 1 sur l\'icône du panier', async () => {
      await expect(cartPage.getLine('Lampe de bureau Arco LED')).toBeVisible();
      await expect(header.cartCount).toHaveText('1');
    });
  });
});
