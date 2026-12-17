import { Aleo, Roboto } from "next/font/google";
import { getCategories } from "@/lib/posts";
import Header from "@/components/site/Header";
import Footer from "@/components/site/Footer";
import Tracker from "@/components/site/Tracker";
import CookieBanner from "@/components/site/CookieBanner";
import AdsScript from "@/components/site/AdsScript";

// Fonts are loaded here (not in the root layout) so the admin panel is unaffected.
const roboto = Roboto({ subsets: ["latin"], weight: ["400", "500", "700", "900"], variable: "--font-roboto", display: "swap" });
const aleo = Aleo({ subsets: ["latin"], variable: "--font-aleo", display: "swap" });

// The menu and footer list categories, so keep this layout fresh like the pages.
export const dynamic = "force-dynamic";

// Layout for the PUBLIC site only. Tracking, cookies and ads never load on /admin.
export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const categories = await getCategories();
  return (
    <div className={`${roboto.variable} ${aleo.variable} font-body text-neutral-900`}>
      <AdsScript />
      <Tracker />
      <Header categories={categories} />
      <main>{children}</main>
      <Footer categories={categories} />
      <CookieBanner />
    </div>
  );
}
