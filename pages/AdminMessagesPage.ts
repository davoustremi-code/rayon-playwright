import { Page, Locator } from '@playwright/test';

// Back-office : les messages envoyés avec le formulaire de contact
export class AdminMessagesPage {
  // 1. Propriétés : la page + les locators
  readonly page: Page;
  readonly title: Locator;

  // 2. Constructeur : on définit les locators
  constructor(page: Page) {
    this.page = page;
    this.title = page.getByRole('heading', { level: 1 });
  }

  // 3. Méthodes : les actions
  async goto() {
    await this.page.goto('/admin/messages.php');
  }

  // un texte de la page : le nom du visiteur ou son message
  getMessageText(text: string) {
    return this.page.getByText(text);
  }
}
