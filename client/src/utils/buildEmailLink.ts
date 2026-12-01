/**
 * Construct a mailto link with encoded subject and body.
 */
export const buildEmailLink = (
  email: string,
  bookTitle: string,
  buyerName?: string,
  listingUrl?: string
): string => {
  const subject = `Inquiry regarding "${bookTitle}" on CampusBookExchange`;
  const body = `Hi,\n\nI saw your listing for "${bookTitle}" on CampusBookExchange.${
    buyerName ? ` My name is ${buyerName}.` : ''
  }\n\nIs the book still available for meetup/exchange on campus?${
    listingUrl ? `\n\nListing link: ${listingUrl}` : ''
  }\n\nThanks!`;

  return `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
};

export default buildEmailLink;
