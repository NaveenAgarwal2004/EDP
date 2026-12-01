/**
 * Construct a pre-filled WhatsApp direct chat link or share link.
 */
export const buildWhatsAppContactLink = (
  phone: string,
  bookTitle: string,
  buyerName?: string
): string => {
  // Clean phone number (strip spaces, dashes, +91)
  let cleanNumber = phone.replace(/\D/g, '');
  if (cleanNumber.length === 10) {
    cleanNumber = `91${cleanNumber}`;
  }

  const message = `Hi! I found your book "${bookTitle}" on CampusBookExchange.${
    buyerName ? ` My name is ${buyerName}.` : ''
  } Is it still available to exchange on campus?`;

  return `https://wa.me/${cleanNumber}?text=${encodeURIComponent(message)}`;
};

export const buildWhatsAppShareLink = (bookTitle: string, price: number, url: string): string => {
  const text = `Hey, check out "${bookTitle}" for ₹${price} on CampusBookExchange: ${url}`;
  return `https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`;
};

export const buildWhatsAppDemandResponseLink = (
  phone: string,
  bookTitle: string,
  responderName?: string
): string => {
  let cleanNumber = phone.replace(/\D/g, '');
  if (cleanNumber.length === 10) {
    cleanNumber = `91${cleanNumber}`;
  }

  const message = `Hi! I saw your request for "${bookTitle}" on CampusBookExchange.${
    responderName ? ` I'm ${responderName}.` : ''
  } I have a copy available on campus!`;

  return `https://wa.me/${cleanNumber}?text=${encodeURIComponent(message)}`;
};

