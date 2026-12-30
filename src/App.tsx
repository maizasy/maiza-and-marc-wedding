import { useState, useEffect } from 'react';
import Header from './components/Header';
import Hero from './components/Hero';
import Venue from './components/Venue';
import Gifts from './components/Gifts';
import RSVP from './components/RSVP';
import EngagementGallery from './components/EngagementGallery';
import Footer from './components/Footer';
import WeddingPhotosPage from './components/WeddingPhotosPage';

export default function App() {
  const [showPhotosPage, setShowPhotosPage] = useState(
    window.location.hash === '#/photos'
  );

  useEffect(() => {
    const handleHashChange = () => {
      setShowPhotosPage(window.location.hash === '#/photos');
    };

    window.addEventListener('hashchange', handleHashChange);

    return () => {
      window.removeEventListener('hashchange', handleHashChange);
    };
  }, []);

  if (showPhotosPage) {
    return <WeddingPhotosPage />;
  }

  return (
    <main className="w-full min-h-screen bg-base relative selection:bg-dark-bg selection:text-base">
      <Header />
      <Hero />
      <Venue />
      <Gifts />
      <RSVP />
      <EngagementGallery />
      <Footer />
    </main>
  );
}