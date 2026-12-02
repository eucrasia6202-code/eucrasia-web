import { useEffect } from 'react';

/**
 * Custom hook to set the document title and restore it on unmount.
 * @param {string} title - The title to set for the page.
 */
const useDocumentTitle = (title) => {
  useEffect(() => {
    const prevTitle = document.title;
    document.title = title ? `${title} | Eucrasia` : 'Eucrasia | Premium Ayurvedic Wellness';

    return () => {
      document.title = prevTitle;
    };
  }, [title]);
};

export default useDocumentTitle;
