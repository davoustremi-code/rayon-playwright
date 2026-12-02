import { Page, Locator } from '@playwright/test';

export class Header {
  readonly page: Page;
  readonly rayonsMenu: Locator;
  readonly rayonsLinks: Locator;
  readonly loginLink: Locator;
  readonly accountLink: Locator;
  readonly cartCount: Locator;
  readonly smartphonesLink: Locator;
  readonly computersLink: Locator;
  readonly audioLink: Locator;
  readonly photoVideoLink: Locator;
  readonly allHighTechLink: Locator;

  constructor(page: Page) {
    this.page = page;
    // exact: true car le pied de page a aussi une navigation « Plan des rayons »
    this.rayonsMenu = page.getByRole('navigation', { name: 'Rayons', exact: true });
    this.rayonsLinks = this.rayonsMenu.getByRole('link');
    this.loginLink = page.getByRole('banner').getByRole('link', { name: 'Se connecter' });
    this.accountLink = page.getByRole('banner').getByRole('link', { name: /Bonjour/ });
    this.cartCount = page.getByTestId('cart-count');
    // liens du sous-menu qui s'ouvre au survol de « High-tech »
    this.smartphonesLink = this.rayonsMenu.getByRole('link', { name: 'Smartphones' });
    this.computersLink = this.rayonsMenu.getByRole('link', { name: 'Ordinateurs' });
    this.audioLink = this.rayonsMenu.getByRole('link', { name: 'Audio' });
    this.photoVideoLink = this.rayonsMenu.getByRole('link', { name: 'Photo & vidéo' });
    this.allHighTechLink = this.rayonsMenu.getByRole('link', { name: 'Tout le rayon high-tech' });
  }

  async goToRayon(rayonName: string) {
    await this.rayonsMenu.getByRole('link', { name: rayonName, exact: true }).click();
  }

  async hoverRayon(rayonName: string) {
    await this.rayonsMenu.getByRole('link', { name: rayonName, exact: true }).hover();
  }
}
