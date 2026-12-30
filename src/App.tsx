import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { MarqueeRibbons } from './components/MarqueeRibbons';
import { FestivalOverview } from './components/FestivalOverview';
import { EventGrid } from './components/EventGrid';
import { Schedule } from './components/Schedule';
import { Registration } from './components/Registration';
import { RegistrationPage } from './components/RegistrationPage';
import { AdminPage } from './components/AdminPage';
import { Contact } from './components/Contact';
import { Footer } from './components/Footer';
import { ScrollToTop } from './components/ScrollToTop';
import { navigateToHome, parseHashRoute, RouteState } from './utils/navigation';
import { updateDocumentSeo } from './utils/seo';

export const App: React.FC = () => {
  const [route, setRoute] = useState<RouteState>(() => parseHashRoute());
  const [activeSection, setActiveSection] = useState('home');
  const [isViewAllOpen, setIsViewAllOpen] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    updateDocumentSeo(route);
  }, [route]);

  useEffect(() => {
    const handleHashChange = () => {
      const nextRoute = parseHashRoute();
      setRoute(nextRoute);

      if (nextRoute.page === 'home') {
        const targetId = window.location.hash.replace(/^#/, '');
        if (targetId && !targetId.startsWith('/')) {
          requestAnimationFrame(() => {
            const el = document.getElementById(targetId);
            if (el) {
              const top = el.getBoundingClientRect().top + window.pageYOffset - 80;
              window.scrollTo({ top, behavior: 'smooth' });
            }
          });
        }
      } else {
        setIsViewAllOpen(false);
        setIsModalOpen(false);
      }
    };

    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  useEffect(() => {
    if (route.page !== 'home') return;

    const sections = ['home', 'overview', 'events', 'schedule', 'register', 'contact'];
    const elements = sections
      .map((id) => document.getElementById(id))
      .filter(Boolean) as HTMLElement[];

    if (elements.length === 0 || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        }
      },
      {
        rootMargin: '-20% 0px -60% 0px',
        threshold: 0,
      }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [route.page]);

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-[#f4f4f5] relative overflow-x-clip">
        <Navbar
          activeSection={route.page === 'register' ? 'register' : route.page === 'admin' ? '' : activeSection}
          hidden={isViewAllOpen || isModalOpen}
        />

        <main className="pt-20">
          {route.page === 'admin' ? (
            <AdminPage onBack={() => navigateToHome('home')} />
          ) : route.page === 'register' ? (
            <RegistrationPage
              preselectedEventId={route.preselectedEventId}
              onBack={() => navigateToHome('events')}
            />
          ) : (
            <>
              <Hero />
              <MarqueeRibbons />
              <FestivalOverview />
              <EventGrid
                onViewAllChange={setIsViewAllOpen}
                onModalChange={setIsModalOpen}
              />
              <Schedule />
              <Registration />
              <Contact />
            </>
          )}
        </main>

        <Footer />

        <ScrollToTop hidden={isViewAllOpen || isModalOpen} />
      </div>
  );
};

export default App;
