/**
 * Google Analytics 4 integration for CampusBookExchange
 * Safely handles tracking when VITE_GA_MEASUREMENT_ID is provided.
 */

declare global {
  interface Window {
    dataLayer: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

const GA_ID = import.meta.env.VITE_GA_MEASUREMENT_ID as string | undefined;

export const initGA = (): void => {
  if (typeof window === 'undefined' || !GA_ID) return;
  if (document.getElementById('ga-script')) return;

  const script = document.createElement('script');
  script.id = 'ga-script';
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`;
  document.head.appendChild(script);

  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag(...args: unknown[]) {
    window.dataLayer.push(args);
  };
  window.gtag('js', new Date());
  window.gtag('config', GA_ID, {
    send_page_view: false,
  });
};

export const trackPageView = (path: string, title?: string): void => {
  if (typeof window !== 'undefined' && window.gtag && GA_ID) {
    window.gtag('event', 'page_view', {
      page_path: path,
      page_title: title || document.title,
    });
  }
};

export const trackContactClick = (listingId: string, bookTitle: string): void => {
  if (typeof window !== 'undefined' && window.gtag && GA_ID) {
    window.gtag('event', 'contact_click', {
      listing_id: listingId,
      book_title: bookTitle,
    });
  }
};

export const trackShareClick = (listingId: string): void => {
  if (typeof window !== 'undefined' && window.gtag && GA_ID) {
    window.gtag('event', 'share_click', {
      listing_id: listingId,
    });
  }
};

export const trackDemandPostCreated = (bookTitle: string, courseCode?: string): void => {
  if (typeof window !== 'undefined' && window.gtag && GA_ID) {
    window.gtag('event', 'demand_post_created', {
      book_title: bookTitle,
      course_code: courseCode || 'N/A',
    });
  }
};
