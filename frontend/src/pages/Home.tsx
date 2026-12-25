import Hero from '../sections/Hero';
import TrustedClients from '../sections/TrustedClients';
import Statement from '../sections/Statement';
import Services from '../sections/Services';
import OurProcess from '../sections/OurProcess';
import FeaturedWork from '../sections/FeaturedWork';
import About from '../sections/About';
import Values from '../sections/Values';
import Testimonials from '../sections/Testimonials';
import Blog from '../sections/Blog';
import FAQ from '../sections/FAQ';
import ContactCTA from '../sections/ContactCTA';
import PhoneRise from '../components/PhoneRise';

export default function Home() {
  return (
    <>
      <Hero />
      {/* <BigWordBand />  */}
      {/* <KeywordMarquee /> */}
      <Statement />
      <TrustedClients />
      <OurProcess />
      <PhoneRise><Values /></PhoneRise>
      <PhoneRise><Services /></PhoneRise>
      <PhoneRise><FeaturedWork /></PhoneRise>
      <PhoneRise><About /></PhoneRise>
      {/* <OurClients /> */}
      <PhoneRise><Testimonials /></PhoneRise>
      <PhoneRise><Blog /></PhoneRise>
      <PhoneRise><FAQ /></PhoneRise>
      <PhoneRise><ContactCTA /></PhoneRise>
    </>
  );
}
