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
});
