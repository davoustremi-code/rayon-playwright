import { Page, Locator } from '@playwright/test';

export class ConfirmationPage {
  readonly page: Page;
  readonly title: Locator;
  readonly orderReference: Locator;
  readonly orderTotal: Locator;

  constructor(page: Page) {
    this.page = page;
    this.title = page.getByRole('heading', { level: 1 });
    this.orderReference = page.getByTestId('order-reference');
    this.orderTotal = page.getByTestId('order-total');
  }
}
