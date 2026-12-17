import { test, expect } from '@playwright/test';


test.describe('API - Produits', () => {
  test('API-02 - Liste des produits paginée @smoke @P1', async ({ request }) => {
    // request.get() appelle l'API directement, sans ouvrir de navigateur
    const response = await request.get('/api/products.php');
    // response.json() transforme la réponse en objet : body.total, body.items, etc.
    const body = await response.json();

    await test.step('Vérifier le code 200', async () => {
      // 200 = la requête a réussi (404 = introuvable, 500 = erreur du serveur)
      expect(response.status()).toBe(200);
    });

    await test.step('Vérifier la pagination : 139 produits, 12 par page, 12 pages', async () => {
      expect(body.total).toBe(139); // "total": 139
      expect(body.perPage).toBe(12); // "perPage": 12
      expect(body.pages).toBe(12); // "pages": 12
      expect(body.page).toBe(1); // "page": 1 (on n'a pas demandé d'autre page)
    });

    await test.step('Vérifier les 12 produits et leurs champs id, name, price, stock', async () => {
      // "items" doit contenir 12 produits (une page complète)
      expect(body.items).toHaveLength(12);
      // body.items[0] = le premier produit de la liste : on vérifie qu'il a bien ces champs
      expect(body.items[0]).toHaveProperty('id');
      expect(body.items[0]).toHaveProperty('name');
      expect(body.items[0]).toHaveProperty('price');
      expect(body.items[0]).toHaveProperty('stock');
    });
  });

  test("API-03 - Produits d'un sous-rayon @P2", async ({ request }) => {
    const response = await test.step('1. GET /api/products.php?category=audio', async () => {
      return await request.get('/api/products.php', { params: { category: 'audio' } });
    });

    await test.step('Vérifier le code 200 et total = 6', async () => {
      const body = await response.json();
      expect(response.status()).toBe(200);
      expect(body.total).toBe(6);
    });
  });

  test("API-04 - Détail d'un produit @P2", async ({ request }) => {
    const response = await test.step('1. GET /api/products.php?id=1', async () => {
      return await request.get('/api/products.php', { params: { id: 1 } });
    });

    await test.step('Vérifier le code 200, le nom et la référence', async () => {
      const body = await response.json();
      expect(response.status()).toBe(200);
      expect(body.name).toBe('Smartphone Nexo 15');
      expect(body.sku).toBe('RY-10007');
    });

    await test.step('Vérifier les champs description, specs et reviews', async () => {
      const body = await response.json();
      expect(body).toHaveProperty('description');
      expect(body).toHaveProperty('specs');
      expect(body).toHaveProperty('reviews');
    });
  });

  test('API-05 - Produit inexistant @P2', async ({ request }) => {
    const response = await test.step('1. GET /api/products.php?id=9999', async () => {
      return await request.get('/api/products.php', { params: { id: 9999 } });
    });

    await test.step('Vérifier le code 404 et « Produit introuvable. »', async () => {
      const body = await response.json();
      expect(response.status()).toBe(404);
      expect(body.error).toBe('Produit introuvable.');
    });
  });

  test('API-06 - Catégorie inexistante @P3', async ({ request }) => {
    const response = await test.step('1. GET /api/products.php?category=inconnue', async () => {
      return await request.get('/api/products.php', { params: { category: 'inconnue' } });
    });

    await test.step('Vérifier le code 404 et « Catégorie inconnue. »', async () => {
      const body = await response.json();
      expect(response.status()).toBe(404);
      expect(body.error).toBe('Catégorie inconnue.');
    });
  });

  test('API-07 - Filtres et tri des produits @P3', async ({ request }) => {
    await test.step('1. et Vérifier sort=prix-asc : les prix sont croissants', async () => {
      const response = await request.get('/api/products.php', { params: { sort: 'prix-asc' } });
      const body = await response.json();
      // map() fait la liste des prix ; on la compare à la même liste triée du plus petit au plus grand
      const prices = body.items.map((item: { price: number }) => item.price);
      const sortedPrices = [...prices].sort((a, b) => a - b);
      expect(prices).toEqual(sortedPrices);
    });

    await test.step('2. et Vérifier inStock=1 : aucun produit à 0 en stock', async () => {
      const response = await request.get('/api/products.php', { params: { inStock: 1 } });
      const body = await response.json();
      const stocks = body.items.map((item: { stock: number }) => item.stock);
      expect(stocks).not.toContain(0);
    });

    await test.step('3. et Vérifier promo=1 : chaque produit a un ancien prix plus haut que son prix', async () => {
      const response = await request.get('/api/products.php', { params: { promo: 1 } });
      const body = await response.json();
      // filter() garde les produits qui NE sont PAS en promo : il ne doit y en avoir aucun
      const notInPromo = body.items.filter((item: { price: number; oldPrice: number }) => !(item.oldPrice > item.price));
      expect(body.items.length).toBeGreaterThan(0);
      expect(notInPromo).toHaveLength(0);
    });
  });

  test('API-08 - Liste des catégories @P3', async ({ request }) => {
    const response = await test.step('1. GET /api/categories.php', async () => {
      return await request.get('/api/categories.php');
    });

    await test.step('Vérifier le code 200, 8 rayons et 27 sous-rayons en tout', async () => {
      const body = await response.json();
      expect(response.status()).toBe(200);
      expect(body).toHaveLength(8);
      // flatMap() met bout à bout les sous-rayons (children) des 8 rayons
      const allChildren = body.flatMap((rayon: { children: object[] }) => rayon.children);
      expect(allChildren).toHaveLength(27);
    });
  });

  test('API-09 - Suggestions de recherche @P3', async ({ request }) => {
    await test.step('1. et Vérifier q=c : aucun résultat (2 lettres minimum)', async () => {
      const response = await request.get('/api/search.php', { params: { q: 'c' } });
      const body = await response.json();
      expect(body.total).toBe(0);
      expect(body.results).toHaveLength(0);
    });

    await test.step('2. et Vérifier q=casque : 2 résultats', async () => {
      const response = await request.get('/api/search.php', { params: { q: 'casque' } });
      const body = await response.json();
      expect(body.total).toBe(2);
      expect(body.results).toHaveLength(2);
    });
  });
});
