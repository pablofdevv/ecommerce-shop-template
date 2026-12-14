import type { ReactNode } from "react";
import { ChatbotWidget } from "./ChatbotWidget";
import { Footer } from "./Footer";
import { Header } from "./Header";

export function Layout({ children }: { children: ReactNode }) {
  return (
    <>
      <Header />
      <main>{children}</main>
      <Footer />
      <ChatbotWidget />
    </>
  );
}
