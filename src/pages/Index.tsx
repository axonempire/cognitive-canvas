import NeuralCanvas from "@/components/NeuralCanvas";
import SiteHeader from "@/components/SiteHeader";
import HeroSection from "@/components/HeroSection";
import FeaturesSection from "@/components/FeaturesSection";
import AboutSection from "@/components/AboutSection";
import BehindSection from "@/components/BehindSection";
import Footer from "@/components/Footer";

const Index = () => {
  return (
    <div className="min-h-screen bg-background overflow-x-hidden">
      <NeuralCanvas />
      <SiteHeader />
      <HeroSection />
      <FeaturesSection />
      <AboutSection />
      <BehindSection />
      <Footer />
      <div style={{display:"none"}}>Hello from Wasmer</div>
    </div>
  );
};

export default Index;
