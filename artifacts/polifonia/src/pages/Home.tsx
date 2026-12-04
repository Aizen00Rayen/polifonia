import { AnimatePresence, useReducedMotion } from 'framer-motion';
import { useCallback, useEffect, useState } from 'react';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { Preloader } from '@/components/Preloader';
import { RibbonDivider } from '@/components/RibbonDivider';
import { PreviewBadge } from '@/components/PreviewBadge';
import { Hero } from '@/sections/Hero';
import { Manifesto } from '@/sections/Manifesto';
import { Pillars } from '@/sections/Pillars';
import { Gallery } from '@/sections/Gallery';
import { Stage } from '@/sections/Stage';
import { Voices } from '@/sections/Voices';
import { Events } from '@/sections/Events';
import { Join } from '@/sections/Join';

const INTRO_KEY = 'polifonia.intro.seen';

export default function Home() {
  const reduce = useReducedMotion();
  const [loading, setLoading] = useState(() => {
    // Deep links should open their destination without an intro curtain.
    if (window.location.hash) return false;
    try {
      return sessionStorage.getItem(INTRO_KEY) !== '1';
    } catch {
      return true;
    }
  });
  const done = useCallback(() => {
    setLoading(false);
    try {
      sessionStorage.setItem(INTRO_KEY, '1');
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    if (reduce) setLoading(false);
  }, [reduce]);

  useEffect(() => {
    document.title = 'Polifonía — Many languages, one family · Tlemcen';
  }, []);

  return (
    <>
      <AnimatePresence>{loading && !reduce && <Preloader key="pre" onDone={done} />}</AnimatePresence>
      <Navbar />
      <main id="main">
        <Hero ready={!loading || !!reduce} />
        <RibbonDivider />
        <Manifesto />
        <Pillars />
        <RibbonDivider />
        <Gallery />
        <Stage />
        <RibbonDivider />
        <Voices />
        <Events />
        <Join />
      </main>
      <Footer />
      <PreviewBadge />
    </>
  );
}
