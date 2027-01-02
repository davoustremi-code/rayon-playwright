import { test as base } from '@playwright/test';
import { CookieBanner } from '../pages/CookieBanner';
import { Header } from '../pages/Header';
import { HomePage } from '../pages/HomePage';
import { CatalogPage } from '../pages/CatalogPage';
import { ProductPage } from '../pages/ProductPage';
import { LoginPage } from '../pages/LoginPage';
import { RegisterPage } from '../pages/RegisterPage';
import { AccountPage } from '../pages/AccountPage';
import { CartPage } from '../pages/CartPage';
import { CheckoutPage } from '../pages/CheckoutPage';
import { ConfirmationPage } from '../pages/ConfirmationPage';
import { SearchPage } from '../pages/SearchPage';
import { ForgotPasswordPage } from '../pages/ForgotPasswordPage';
import { ContactPage } from '../pages/ContactPage';
import { Footer } from '../pages/Footer';
import { InfoPage } from '../pages/InfoPage';
import { AdminPage } from '../pages/AdminPage';
import { AdminProductPage } from '../pages/AdminProductPage';
import { AdminOrderPage } from '../pages/AdminOrderPage';
import { AdminOrdersPage } from '../pages/AdminOrdersPage';
import { AdminClientsPage } from '../pages/AdminClientsPage';
import { AdminProductsPage } from '../pages/AdminProductsPage';
import { AdminThemePage } from '../pages/AdminThemePage';
import { AdminMessagesPage } from '../pages/AdminMessagesPage';
import { MobileMenu } from '../pages/MobileMenu';

type Fixtures = {
  cookieBanner: CookieBanner;
  header: Header;
  homePage: HomePage;
  catalogPage: CatalogPage;
  productPage: ProductPage;
  loginPage: LoginPage;
  registerPage: RegisterPage;
  accountPage: AccountPage;
  cartPage: CartPage;
  checkoutPage: CheckoutPage;
  confirmationPage: ConfirmationPage;
  searchPage: SearchPage;
  forgotPasswordPage: ForgotPasswordPage;
  contactPage: ContactPage;
  footer: Footer;
  infoPage: InfoPage;
  adminPage: AdminPage;
  adminProductPage: AdminProductPage;
  adminOrderPage: AdminOrderPage;
  adminOrdersPage: AdminOrdersPage;
  adminClientsPage: AdminClientsPage;
  adminProductsPage: AdminProductsPage;
  adminThemePage: AdminThemePage;
  adminMessagesPage: AdminMessagesPage;
  mobileMenu: MobileMenu;
};

const test = base.extend<Fixtures>({
  cookieBanner: async ({ page }, use) => {
    await use(new CookieBanner(page));
  },
  header: async ({ page }, use) => {
    await use(new Header(page));
  },
  homePage: async ({ page }, use) => {
    await use(new HomePage(page));
  },
  catalogPage: async ({ page }, use) => {
    await use(new CatalogPage(page));
  },
  productPage: async ({ page }, use) => {
    await use(new ProductPage(page));
  },
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
  registerPage: async ({ page }, use) => {
    await use(new RegisterPage(page));
  },
  accountPage: async ({ page }, use) => {
    await use(new AccountPage(page));
  },
  cartPage: async ({ page }, use) => {
    await use(new CartPage(page));
  },
  checkoutPage: async ({ page }, use) => {
    await use(new CheckoutPage(page));
  },
  confirmationPage: async ({ page }, use) => {
    await use(new ConfirmationPage(page));
  },
  searchPage: async ({ page }, use) => {
    await use(new SearchPage(page));
  },
  forgotPasswordPage: async ({ page }, use) => {
    await use(new ForgotPasswordPage(page));
  },
  contactPage: async ({ page }, use) => {
    await use(new ContactPage(page));
  },
  footer: async ({ page }, use) => {
    await use(new Footer(page));
  },
  infoPage: async ({ page }, use) => {
    await use(new InfoPage(page));
  },
  adminPage: async ({ page }, use) => {
    await use(new AdminPage(page));
  },
  adminProductPage: async ({ page }, use) => {
    await use(new AdminProductPage(page));
  },
  adminOrderPage: async ({ page }, use) => {
    await use(new AdminOrderPage(page));
  },
  adminOrdersPage: async ({ page }, use) => {
    await use(new AdminOrdersPage(page));
  },
  adminClientsPage: async ({ page }, use) => {
    await use(new AdminClientsPage(page));
  },
  adminProductsPage: async ({ page }, use) => {
    await use(new AdminProductsPage(page));
  },
  adminThemePage: async ({ page }, use) => {
    await use(new AdminThemePage(page));
  },
  adminMessagesPage: async ({ page }, use) => {
    await use(new AdminMessagesPage(page));
  },
  mobileMenu: async ({ page }, use) => {
    await use(new MobileMenu(page));
  },
});

const expect = base.expect;

export { test, expect };
