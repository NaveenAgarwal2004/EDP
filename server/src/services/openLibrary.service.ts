import { env } from '../config/env';

export interface BookMetadata {
  title: string;
  author: string;
  coverUrl?: string;
  year?: string;
}

interface OpenLibraryBookData {
  title?: string;
  authors?: Array<{ name: string }>;
  cover?: {
    small?: string;
    medium?: string;
    large?: string;
  };
  publish_date?: string;
}

/**
 * Fetch book details from Open Library Books API using ISBN.
 * Returns null if the book is not found, allowing graceful fallback to manual entry.
 */
export const fetchByISBN = async (isbn: string): Promise<BookMetadata | null> => {
  const cleanIsbn = isbn.replace(/[-\s]/g, '').trim();
  if (!cleanIsbn) return null;

  try {
    const bibKey = `ISBN:${cleanIsbn}`;
    const url = `${env.OPEN_LIBRARY_BASE_URL}?bibkeys=${bibKey}&format=json&jscmd=data`;

    const response = await fetch(url, { signal: AbortSignal.timeout(6000) });
    if (!response.ok) {
      return null;
    }

    const json = (await response.json()) as Record<string, OpenLibraryBookData>;
    const bookData = json[bibKey];

    if (!bookData) {
      return null;
    }

    const title: string = bookData.title || '';
    const author: string =
      bookData.authors && bookData.authors.length > 0
        ? bookData.authors.map((a) => a.name).join(', ')
        : '';
    const coverUrl: string | undefined =
      bookData.cover?.large || bookData.cover?.medium || bookData.cover?.small;
    const year: string | undefined = bookData.publish_date;

    return {
      title,
      author,
      coverUrl,
      year,
    };
  } catch (error) {
    console.error('Open Library API lookup failed:', error);
    return null;
  }
};
