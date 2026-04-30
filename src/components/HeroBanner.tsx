import { Link } from "react-router-dom";
import bannerMobile from "@/assets/banners/banner-home-mobile.jpg";
import bannerDesktop from "@/assets/banners/banner-home-desktop.jpg";

export const HeroBanner = () => {
  return (
    <section className="relative">
      <Link to="/colecao" className="block">
        {/* Mobile Banner */}
        <img 
          src={bannerMobile}
          alt="Tudo para sua casa em um só lugar - Amalê"
          className="w-full h-auto md:hidden"
        />
        
        {/* Desktop Banner */}
        <img 
          src={bannerDesktop}
          alt="Tudo o que você precisa para sua casa - Amalê"
          className="w-full h-auto hidden md:block"
        />
      </Link>
    </section>
  );
};
