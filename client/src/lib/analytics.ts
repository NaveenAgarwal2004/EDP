/**
 * Google Analytics 4 integration for CampusBookExchange
 * Safely handles tracking when VITE_GA_MEASUREMENT_ID is provided.
 */

declare global {
  interface Window {
    dataLayer: any[];
    gtag?: (...args: any[]) => void;
  }
}

const GA_ID = import.meta.env.VITE_GA_MEASUREMENT_ID as string | undefined;

export const initGA = (): void => {
  if (typeof window === 'undefined' || !GA_ID) return;

  // Avoid duplicate injection
  if (document.getElementById('ga-script')) return;

  const script = document.createElement('script');
  script.id = 'ga-script';
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`;
  document.head.appendChild(script);

  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() {
    window.dataLayer.push(arguments);
  };
  window.gtag('js', new Date());
  window.gtag('config', GA_ID, {
    send_page_view: false, // We trigger pageviews manually on route change
  });
};

/**
 * Track route pageviews
 */
export const trackPageView = (path: string, title?: string): void => {
  if (typeof window !== 'undefined' && window.gtag && GA_ID) {
    window.gtag('event', 'page_view', {
      page_path: path,
      page_title: title || document.title,
    });
  }
};

/**
 * Track contact seller clicks
 */
export const trackContactClick = (listingId: string, bookTitle: string): void => {
  if (typeof window !== 'undefined' && window.gtag && GA_ID) {
    window.gtag('event', 'contact_click', {
      listing_id: listingId,
      book_title: bookTitle,
    });
  }
};

/**
 * Track listing share events
 */
export const trackShareClick = (listingId: string): void => {
  if (typeof window !== 'undefined' && window.gtag && GA_ID) {
    window.gtag('event', 'share_click', {
      listing_id: listingId,
    });
  }
};

/**
 * Track creation of a demand board request
 */
export const trackDemandPostCreated = (bookTitle: string, courseCode?: string): void => {
  if (typeof window !== 'undefined' && window.gtag && GA_ID) {
    window.gtag('event', 'demand_post_created', {
      book_title: bookTitle,
      course_code: courseCode || 'N/A',
    });
  }
};
