import { useEffect, useState } from 'react';
import Header from './components/Header';
import Hero from './components/Hero';
import CapabilityStrip from './components/CapabilityStrip';
import HowItWorks from './components/HowItWorks';
import Audiences from './components/Audiences';
import Security from './components/Security';
import Contact from './components/Contact';
import Footer from './components/Footer';

export default function App() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>

      <Header scrolled={scrolled} />

      <main id="main">
        <Hero />
        <CapabilityStrip />
        <HowItWorks />
        <Audiences />
        <Security />
        <Contact />
      </main>

      <Footer />
    </>
  );
}
