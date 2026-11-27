import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { store } from "@/config/store";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:bg-paper focus:p-3">Skip to content</a>
      <Header storeName={store.name} />
      <main id="main">{children}</main>
      <Footer />
    </>
  );
}
