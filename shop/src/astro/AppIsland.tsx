import { lazy, Suspense, type ComponentType, type ReactNode } from "react";
import { Provider } from "react-redux";
import { store } from "../app/store";
import { Layout } from "../components/layout/Layout";
import { NotFoundPage } from "../components/layout/NotFoundPage";
import { ProtectedRoute } from "../features/auth/ProtectedRoute";
import { matchPath, OutletProvider, RouteParams, useLocation } from "./router";

// Demo mode (GitHub Pages preview): answer the API in the browser, see src/demo/demoApi.ts
if (import.meta.env.VITE_DEMO === "true") {
  const { installDemoApi } = await import("../demo/demoApi");
  installDemoApi(import.meta.env.VITE_API_URL);
}

// Each page module exports one component with its own props: they all fit ComponentType<never>
const named = <K extends string>(file: () => Promise<Record<K, ComponentType<never>>>, key: K) =>
  lazy(async () => ({ default: (await file())[key] as ComponentType }));

const pages = {
  catalog: named(() => import("../features/catalog/CatalogPage"), "CatalogPage"),
  category: named(() => import("../features/catalog/CategoryPage"), "CategoryPage"),
  product: named(() => import("../features/catalog/ProductPage"), "ProductPage"),
  cart: named(() => import("../features/cart/CartPage"), "CartPage"),
  login: named(() => import("../features/auth/LoginPage"), "LoginPage"),
  register: named(() => import("../features/auth/RegisterPage"), "RegisterPage"),
  verifyEmail: named(() => import("../features/auth/VerifyEmailPage"), "VerifyEmailPage"),
  forgotPassword: named(() => import("../features/auth/ForgotPasswordPage"), "ForgotPasswordPage"),
  resetPassword: named(() => import("../features/auth/ResetPasswordPage"), "ResetPasswordPage"),
  checkout: named(() => import("../features/checkout/CheckoutPage"), "CheckoutPage"),
  payment: named(() => import("../features/checkout/PaymentPage"), "PaymentPage"),
  myOrders: named(() => import("../features/myOrders/MyOrdersPage"), "MyOrdersPage"),
  myOrder: named(() => import("../features/myOrders/MyOrderPage"), "MyOrderPage"),
  about: named(() => import("../features/about/AboutPage"), "AboutPage"),
  contact: named(() => import("../features/about/ContactPage"), "ContactPage"),
  info: named(() => import("../features/legal/InfoPage"), "InfoPage"),
};

export type PageName = keyof typeof pages | "fallback";

// Pages without header and footer (sign in, register...)
const bare = new Set<PageName>(["login", "register", "forgotPassword", "resetPassword"]);
// Pages only for signed-in users
const protectedPages = new Set<PageName>(["checkout", "payment", "myOrders", "myOrder"]);

// The pages whose address has a dynamic part. A static host serves 404.html for them,
// and this table finds the right page from the address bar.
const dynamic: { pattern: string; name: PageName }[] = [
  { pattern: "/products/:productId", name: "product" },
  { pattern: "/categories/:categoryId", name: "category" },
  { pattern: "/my-orders/:orderId", name: "myOrder" },
];

function View({ name, title }: { name: PageName; title?: string }) {
  const { pathname } = useLocation();
  // the dynamic part of the address (/products/:productId ...) comes from the address bar
  const hit = dynamic
    .map((d) => ({ ...d, params: matchPath(d.pattern, pathname) }))
    .find((d) => d.params);
  const resolved = name === "fallback" ? (hit?.name ?? "fallback") : name;
  const params = hit?.params ?? {};
  if (resolved === "fallback")
    return (
      <Layout>
        <NotFoundPage />
      </Layout>
    );

  const Page = pages[resolved] as ComponentType<{ title?: string }>;
  const element: ReactNode = (
    <Suspense fallback={null}>
      <Page title={title} />
    </Suspense>
  );
  const content = protectedPages.has(resolved) ? (
    <OutletProvider element={element}>
      <ProtectedRoute />
    </OutletProvider>
  ) : (
    element
  );
  return (
    <RouteParams params={params}>
      {bare.has(resolved) ? content : <Layout>{content}</Layout>}
    </RouteParams>
  );
}

export default function AppIsland({ name, title }: { name: PageName; title?: string }) {
  return (
    <Provider store={store}>
      <View name={name} title={title} />
    </Provider>
  );
}
