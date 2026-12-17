import { Page, Locator } from '@playwright/test';

export class CatalogPage {
  readonly page: Page;
  readonly title: Locator;
  readonly productCount: Locator;
  readonly productCards: Locator;
  readonly productNames: Locator;
  readonly productBrands: Locator;
  readonly productPrices: Locator;
  readonly productRatings: Locator;
  readonly breadcrumbItems: Locator;
  readonly subCategories: Locator;
  readonly allChip: Locator;
  // tri
  readonly sortSelect: Locator;
  // filtres
  readonly filtersForm: Locator;
  readonly filtersButton: Locator;
  readonly closeFiltersButton: Locator;
  readonly minPriceInput: Locator;
  readonly maxPriceInput: Locator;
  readonly inStockCheckbox: Locator;
  readonly applyFiltersButton: Locator;
  readonly clearFiltersLink: Locator;
  readonly activeFilterChips: Locator;
  readonly noResultTitle: Locator;
  // pagination
  readonly pagination: Locator;
  readonly currentPage: Locator;
  readonly previousPageLink: Locator;
  readonly nextPageLink: Locator;
  // page d'erreur 404
  readonly errorTitle: Locator;

  constructor(page: Page) {
    this.page = page;
    this.title = page.getByRole('heading', { level: 1 });
    this.productCount = page.getByRole('status');
    this.productCards = page.getByTestId('product-card');
    this.productNames = this.productCards.getByRole('heading', { level: 3 });
    this.productBrands = this.productCards.getByTestId('brand');
    this.productPrices = this.productCards.getByTestId('price');
    // la note est écrite pour les lecteurs d'écran : « Note : 4,7 sur 5 »
    this.productRatings = this.productCards.getByTestId('rating');
    this.breadcrumbItems = page.getByRole('navigation', { name: "Fil d'Ariane" }).getByRole('listitem');
    this.subCategories = page.getByRole('navigation', { name: 'Sous-rayons' });
    this.allChip = this.subCategories.getByRole('link', { name: 'Tout', exact: true });

    this.sortSelect = page.getByLabel('Trier par');

    this.filtersForm = page.getByRole('form', { name: 'Filtres' });
    // sur un petit écran, les filtres sont dans un panneau qui s'ouvre sur le côté
    // exact: true car « Fermer les filtres » et « Appliquer les filtres » contiennent aussi « filtres »
    this.filtersButton = page.getByRole('button', { name: 'Filtres', exact: true });
    this.closeFiltersButton = page.getByRole('button', { name: 'Fermer les filtres' });
    this.minPriceInput = page.getByLabel('Minimum (€)');
    this.maxPriceInput = page.getByLabel('Maximum (€)');
    this.inStockCheckbox = page.getByLabel('Uniquement en stock');
    this.applyFiltersButton = page.getByRole('button', { name: 'Appliquer les filtres' });
    // le lien « Effacer les filtres » existe aussi dans le bloc « Aucun produit ne correspond »
    this.clearFiltersLink = this.filtersForm.getByRole('link', { name: 'Effacer les filtres' });
    // chaque pastille de filtre actif s'appelle « Retirer le filtre ... »
    this.activeFilterChips = page.getByRole('link', { name: 'Retirer le filtre' });
    this.noResultTitle = page.getByRole('heading', { name: 'Aucun produit ne correspond' });

    this.pagination = page.getByRole('navigation', { name: 'Pagination' });
    // la page en cours n'est pas un lien : c'est le seul élément marqué aria-current dans la pagination
    this.currentPage = this.pagination.locator('[aria-current="page"]');
    this.previousPageLink = this.pagination.getByRole('link', { name: 'Page précédente' });
    this.nextPageLink = this.pagination.getByRole('link', { name: 'Page suivante' });

    this.errorTitle = page.getByRole('heading', { name: 'Ce rayon est vide' });
  }

  // on renvoie la réponse du serveur pour pouvoir vérifier le code 404 (CAT-20)
  async goto(rayon: string) {
    return await this.page.goto('/rayon.php?c=' + rayon);
  }

  async gotoPage(rayon: string, pageNumber: number) {
    await this.page.goto('/rayon.php?c=' + rayon + '&page=' + pageNumber);
  }

  async goToSubCategory(name: string) {
    await this.subCategories.getByRole('link', { name: name, exact: true }).click();
  }

  async goToPageNumber(pageNumber: number) {
    await this.pagination.getByRole('link', { name: 'Page ' + pageNumber, exact: true }).click();
  }

  async goToPreviousPage() {
    await this.previousPageLink.click();
  }

  async sortBy(label: string) {
    await this.sortSelect.selectOption({ label: label });
  }

  // le nom de la case contient aussi le nombre de produits (ex. « Pas Léger 4 »)
  getBrandCheckbox(brand: string) {
    return this.filtersForm.getByRole('checkbox', { name: brand });
  }

  getActiveFilterChip(label: string) {
    return this.page.getByRole('link', { name: 'Retirer le filtre ' + label });
  }

  async checkBrand(brand: string) {
    await this.getBrandCheckbox(brand).check();
  }

  async fillMinPrice(price: string) {
    await this.minPriceInput.fill(price);
  }

  async fillMaxPrice(price: string) {
    await this.maxPriceInput.fill(price);
  }

  async checkInStock() {
    await this.inStockCheckbox.check();
  }

  async chooseRating(label: string) {
    await this.filtersForm.getByRole('radio', { name: label }).check();
  }

  async openFilters() {
    await this.filtersButton.click();
  }

  async closeFilters() {
    await this.closeFiltersButton.click();
  }

  async applyFilters() {
    await this.applyFiltersButton.click();
  }

  // filtre sur une marque puis applique (utilisé dans plusieurs tests)
  async filterByBrand(brand: string) {
    await this.checkBrand(brand);
    await this.applyFilters();
  }

  async clearFilters() {
    await this.clearFiltersLink.click();
  }

  async removeFilter(label: string) {
    await this.getActiveFilterChip(label).click();
  }

  getProductCard(name: string) {
    return this.productCards.filter({ hasText: name });
  }

  // bouton cœur d'une carte : son nom complet est « Ajouter Vase en grès Terra aux favoris »
  getFavoriteButton(name: string) {
    return this.page.getByRole('button', { name: 'Ajouter ' + name + ' aux favoris' });
  }

  async clickFavorite(name: string) {
    await this.getFavoriteButton(name).click();
  }

  // bouton « Ajouter » d'une carte : son nom complet est « Ajouter Vase en grès Terra au panier »
  async addToCartFromCard(name: string) {
    await this.page.getByRole('button', { name: 'Ajouter ' + name + ' au panier' }).click();
  }
}
