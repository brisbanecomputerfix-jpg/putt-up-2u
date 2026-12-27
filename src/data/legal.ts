export type LegalTab = 'terms' | 'privacy';

export interface LegalSection {
  heading: string;
  body: string[];
}

export interface LegalDocument {
  id: LegalTab;
  title: string;
  updated: string;
  intro: string;
  sections: LegalSection[];
}

export const LEGAL_DOCUMENTS: Record<LegalTab, LegalDocument> = {
  terms: {
    id: 'terms',
    title: 'Hire Terms & Conditions',
    updated: 'Effective December 2026',
    intro:
      'These terms keep every PUTT UP 2U event straightforward, safe, and fair across Greater Brisbane, Logan, Ipswich, the Gold Coast, and the Sunshine Coast.',
    sections: [
      {
        heading: '1. Quotes & Booking Confirmation',
        body: [
          'Submitting an event brief via our website is a no-obligation quote request. Your date is held once we confirm stock availability, issue a written quote, and receive your booking confirmation and deposit (or full payment for short-notice events).',
          'Standard rates cover Brisbane, Logan, Ipswich, the Gold Coast, and the Sunshine Coast. Locations outside those borders receive a clear, upfront travel rate before you confirm.',
        ],
      },
      {
        heading: '2. Refundable $200 Security Bond',
        body: [
          'A refundable $200 security bond applies to every booking (full-service and DIY dry-hire).',
          'Once all modular turf greens, obstacles, putters, balls, and any hired backyard games are returned or collected complete and undamaged, your bond is refunded promptly. Normal wear and light scuffing from play are always covered by us.',
        ],
      },
      {
        heading: '3. Wet & Severe Weather Policy',
        body: [
          'Light drizzle won’t stop play—our modular turf handles damp conditions easily.',
          'If heavy rain, storms, or severe weather warnings roll in, you can shift the greens undercover (we’ll supply soft indoor foam balls at no charge) or reschedule your booking date with a full credit.',
        ],
      },
      {
        heading: '4. Cancellations & Date Changes',
        body: [
          'If your plans change, let us know as early as possible by emailing hello@puttup2u.com.au or calling 0430 790 730 so we can reschedule your hire or release the weekend slot for another event.',
          'Custom-branded course decals or signage ordered specifically for your event cannot be refunded once sent to print.',
        ],
      },
      {
        heading: '5. Venue Surfaces, Access & DIY Dry-Hire',
        body: [
          'Greens must be placed on reasonably flat, stable surfaces such as grass, concrete, pavers, timber decks, or low-pile carpet. For indoor venues, let us know ahead of time so we pack soft foam balls to protect walls, glass, and furniture.',
          'For DIY dry-hire pickups, the hirer is responsible for safe loading, transport, securing items against theft or weather overnight, and returning all equipment clean and accounted for at the agreed time.',
        ],
      },
      {
        heading: '6. Insurance & Safe Supervision',
        body: [
          'PUTT UP 2U holds $20 million in public liability insurance suitable for councils, schools, corporate offices, and private venues. Certificates of Currency are available on request.',
          'Putters are designed for gentle putting strokes only. Please ensure children are supervised by a responsible adult and that players avoid swinging above knee height or standing on course obstacle props.',
        ],
      },
    ],
  },
  privacy: {
    id: 'privacy',
    title: 'Privacy Policy',
    updated: 'Effective December 2026',
    intro:
      'PUTT UP 2U respects your privacy and handles personal information in line with the Australian Privacy Principles under the Privacy Act 1988 (Cth).',
    sections: [
      {
        heading: '1. Information We Collect',
        body: [
          'When you submit a quote enquiry, we collect only the details you choose to share: your name, email address, phone number, event date, suburb or postcode, estimated guest count, event type, course preferences, and any optional notes.',
          'We do not collect payment card numbers through this website.',
        ],
      },
      {
        heading: '2. How We Use Your Details',
        body: [
          'We use your information strictly to check date availability, prepare your quote, coordinate delivery or dry-hire pickup, communicate weather updates, and process bond refunds.',
          'We never sell, rent, or trade your personal details to third parties or marketing brokers.',
        ],
      },
      {
        heading: '3. Email Delivery & Storage',
        body: [
          'Quote briefs submitted on our website are logged securely on our hosting server and relayed to hello@puttup2u.com.au (plus a confirmation copy to your email address) via trusted email delivery infrastructure.',
          'We keep enquiry records only as long as reasonably required to manage your booking, invoicing, insurance compliance, or legal obligations.',
        ],
      },
      {
        heading: '4. Access, Updates & Deletion',
        body: [
          'You may request access to, correction of, or deletion of the personal information we hold about you at any time.',
          'To make a privacy request or ask a question, contact us at hello@puttup2u.com.au or call 0430 790 730.',
        ],
      },
    ],
  },
};
