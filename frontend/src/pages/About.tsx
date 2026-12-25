import AboutHero from '../components/about/AboutHero';
import { Crafts, OurWork, Process, StartProject, Values, WhoWeAre } from '../components/about/AboutSections';
import useSeo, { breadcrumbSchema, evmOrg } from '../lib/useSeo';
import { aboutSeo } from '../data/about';

const schema = [
  { '@context': 'https://schema.org', '@type': 'AboutPage', name: 'About Elite Vision Media', url: 'https://elitevisionmedia.com/about', about: evmOrg },
  breadcrumbSchema([{ name: 'Home', path: '/' }, { name: 'About Us', path: '/about' }]),
];

/**
 * About page. Navbar, footer and floating social links come from App.tsx.
 * The journey timeline is left out until real years and milestones are supplied (data/about.ts → journey).
 */
export default function About() {
  useSeo({ ...aboutSeo, schema });
  return (
    <>
      <AboutHero />
      <WhoWeAre />
      <OurWork />
      <Crafts />
      <Values />
      <Process />
      <StartProject />
    </>
  );
}
