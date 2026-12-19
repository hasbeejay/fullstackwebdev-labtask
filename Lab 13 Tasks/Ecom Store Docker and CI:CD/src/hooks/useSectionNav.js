import { useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

/**
 * Smooth-scrolls to a section on the home page, or navigates home first.
 * Works with HashRouter where a URL hash belongs to the router itself.
 */
export function useSectionNav() {
  const location = useLocation();
  const navigate = useNavigate();

  return useCallback(
    (sectionId) => {
      const scroll = () => {
        const target = document.getElementById(sectionId);
        if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      };

      if (location.pathname === '/') scroll();
      else navigate('/', { state: { scrollTo: sectionId } });
    },
    [location.pathname, navigate],
  );
}
