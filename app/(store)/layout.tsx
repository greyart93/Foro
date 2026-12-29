import { Footer } from "@/components/site/footer";
import { Navbar } from "@/components/site/navbar";

export default function StoreLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Navbar />
      <div id="page-shell" data-menu="closed" className="page-shell relative min-h-svh bg-canvas">
        <main>{children}</main>
        <Footer />
      </div>
    </>
  );
}
