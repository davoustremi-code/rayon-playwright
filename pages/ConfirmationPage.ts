import { Page, Locator } from '@playwright/test';

export class ConfirmationPage {
  readonly page: Page;
  readonly mainContent: Locator;
  readonly title: Locator;
  readonly orderReference: Locator;
  readonly orderTotal: Locator;
  readonly followOrderButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.mainContent = page.getByRole('main');
    this.title = page.getByRole('heading', { level: 1 });
    this.orderReference = page.getByTestId('order-reference');
    this.orderTotal = page.getByTestId('order-total');
    // dans le contenu de la page : le pied de page a aussi deux liens « Suivre ma commande »
    this.followOrderButton = this.mainContent.getByRole('link', { name: 'Suivre ma commande' });
  }

  // la confirmation d'une commande à partir de sa référence (ex. RY-2026-0001)
  async goto(reference: string) {
    await this.page.goto('/confirmation.php?ref=' + reference);
  }

  async clickFollowOrder() {
    await this.followOrderButton.click();
  }
}
