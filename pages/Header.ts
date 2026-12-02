import { Page, Locator } from '@playwright/test';

export class Header {
  readonly page: Page;
  readonly rayonsMenu: Locator;
  readonly rayonsLinks: Locator;
  readonly loginLink: Locator;
  readonly accountLink: Locator;
  readonly cartCount: Locator;

  constructor(page: Page) {
    this.page = page;
    // exact: true car le pied de page a aussi une navigation « Plan des rayons »
    this.rayonsMenu = page.getByRole('navigation', { name: 'Rayons', exact: true });
    this.rayonsLinks = this.rayonsMenu.getByRole('link');
    this.loginLink = page.getByRole('banner').getByRole('link', { name: 'Se connecter' });
    this.accountLink = page.getByRole('banner').getByRole('link', { name: /Bonjour/ });
    this.cartCount = page.getByTestId('cart-count');
  }

  async goToRayon(rayonName: string) {
    await this.rayonsMenu.getByRole('link', { name: rayonName, exact: true }).click();
  }
}
