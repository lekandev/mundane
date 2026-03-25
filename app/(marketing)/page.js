import Nav from "@/components/landing/Nav";
import Hero from "@/components/landing/Hero";
import SubProductGrid from "@/components/landing/SubProductGrid";
import Philosophy from "@/components/landing/Philosophy";
import Pricing from "@/components/landing/Pricing";
import Footer from "@/components/landing/Footer";

export const metadata = {
  title: "Mundane — AI handles the mundane",
  description:
    "A unified agentic platform. Forge fixes your GitHub issues. Kin runs your household. You focus on what actually needs you.",
};

export default function LandingPage() {
  return (
    <>
      <Nav />
      <main>
        <Hero />
        <SubProductGrid />
        <Philosophy />
        <Pricing />
      </main>
      <Footer />
    </>
  );
}