import { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Hero from '../components/Hero';
import { PipelineStatus, TrustStrip } from '../components/PipelineStatus';
import ProductSection from '../components/ProductSection';
import ReviewsSection from '../components/ReviewsSection';

export default function HomePage() {
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const targetId = location.state?.scrollTo;
    if (!targetId) return undefined;

    const timer = window.setTimeout(() => {
      document
        .getElementById(targetId)
        ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      navigate(location.pathname, { replace: true, state: null });
    }, 80);

    return () => window.clearTimeout(timer);
  }, [location.pathname, location.state, navigate]);

  return (
    <>
      <Hero />
      <PipelineStatus />
      <ProductSection />
      <TrustStrip />
      <ReviewsSection />
    </>
  );
}
