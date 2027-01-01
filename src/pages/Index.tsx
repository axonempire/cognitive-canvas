import NeuralCanvas from "@/components/NeuralCanvas";
import SiteHeader from "@/components/SiteHeader";
import HeroSection from "@/components/HeroSection";
import AboutSection from "@/components/AboutSection";
import QuestionsSection from "@/components/QuestionsSection";
import BehindSection from "@/components/BehindSection";
import Footer from "@/components/Footer";

const Index = () => (
  <div className="min-h-screen bg-background overflow-x-hidden">
    <NeuralCanvas />
    <SiteHeader />
    <main>
      <HeroSection />
      <AboutSection />
      <QuestionsSection />
      <BehindSection />
    </main>
    <Footer />
  </div>
);

export default Index;
