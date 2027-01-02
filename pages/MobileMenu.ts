import { Page, Locator } from '@playwright/test';

// Menu affiché sur téléphone à la place de la barre des rayons
export class MobileMenu {
  // 1. Propriétés : la page + les locators
  readonly page: Page;
  readonly openButton: Locator;
  readonly menu: Locator;
  readonly highTechItem: Locator;
  readonly homeDecorItem: Locator;
  readonly kitchenItem: Locator;
  readonly fashionItem: Locator;
  readonly sportItem: Locator;
  readonly beautyItem: Locator;
  readonly gamesItem: Locator;
  readonly gardenItem: Locator;
  readonly promosLink: Locator;
  readonly shoesLink: Locator;

  // 2. Constructeur : on définit les locators
  constructor(page: Page) {
    this.page = page;
    this.openButton = page.getByRole('button', { name: 'Ouvrir le menu' });
    this.menu = page.getByRole('dialog', { name: 'Menu' });
    // les 8 rayons : un clic déplie les sous-rayons
    this.highTechItem = this.menu.getByText('High-tech', { exact: true });
    this.homeDecorItem = this.menu.getByText('Maison & déco', { exact: true });
    this.kitchenItem = this.menu.getByText('Cuisine', { exact: true });
    this.fashionItem = this.menu.getByText('Mode', { exact: true });
    this.sportItem = this.menu.getByText('Sport & outdoor', { exact: true });
    this.beautyItem = this.menu.getByText('Beauté & bien-être', { exact: true });
    this.gamesItem = this.menu.getByText('Jeux & loisirs', { exact: true });
    this.gardenItem = this.menu.getByText('Jardin & bricolage', { exact: true });
    this.promosLink = this.menu.getByRole('link', { name: 'Promos' });
    // sous-rayon de Mode
    this.shoesLink = this.menu.getByRole('link', { name: 'Chaussures' });
  }

  // 3. Méthodes : les actions
  async open() {
    await this.openButton.click();
  }

  async openFashion() {
    await this.fashionItem.click();
  }

  async goToShoes() {
    await this.shoesLink.click();
  }

  // ferme le menu avec la touche Échap du clavier
  async closeWithEscape() {
    await this.page.keyboard.press('Escape');
  }
}
