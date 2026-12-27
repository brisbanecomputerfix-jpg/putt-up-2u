export type PackageId = 'compact-3' | 'social-6' | 'showcase-9' | 'games-solo';
export type ServiceLevel = 'full-service' | 'dry-hire';
export type SurfaceOption = 'Grass' | 'Concrete / Pavers' | 'Timber Deck' | 'Low-Pile Carpet / Indoor';

export interface NavItem {
  label: string;
  href: string;
  isCta?: boolean;
}

export interface FeatureCardItem {
  id: string;
  title: string;
  description: string;
  chips: string[];
  icon: 'surface' | 'putters' | 'service';
}

export interface CoursePackage {
  id: Exclude<PackageId, 'games-solo'>;
  name: string;
  shortName: string;
  price: number;
  priceLabel: string;
  holes: 3 | 6 | 9;
  description: string;
  bullets: string[];
  guestFlow: string;
  footprint: string;
  featured?: boolean;
}

export interface HoleBlueprint {
  number: string;
  name: string;
  par: 2 | 3;
  difficulty: 'Easy' | 'Medium' | 'Tricky' | 'Finale';
  variant:
    | 'straight'
    | 'gate'
    | 'ramp'
    | 'banked-bend'
    | 'dogleg-left'
    | 'split-island'
    | 'chicane'
    | 'bridge'
    | 'dogleg-right';
  note: string;
}

export interface FlexibleHireItem {
  id: 'overnight' | 'multi-day' | 'branded';
  title: string;
  badge?: string;
  description: string;
  priceText: string;
  actionLabel?: string;
}

export interface ExtraItem {
  id: 'sudden-death' | 'backyard-games' | 'indoor-foam';
  title: string;
  badge: string;
  badgeTone: 'coral' | 'marigold' | 'emerald';
  description: string;
  priceText: string;
  highlights: string[];
}

export interface EventTypeCard {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  recommended: string;
  image?: string;
  imageAlt?: string;
  formEventType: string;
}

export interface StepItem {
  number: string;
  title: string;
  description: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface ReviewItem {
  id: string;
  quote: string;
  author: string;
  eventLabel: string;
  location: string;
  packageUsed: string;
}

export interface DryHireSpec {
  id: Exclude<PackageId, 'games-solo'>;
  name: string;
  vehicle: string;
  setupTime: string;
}

export const BRAND = {
  name: 'PUTT UP 2U',
  tagline: 'Mobile Mini Golf Hire',
  regions: 'Brisbane • Logan • Ipswich • Gold Coast • Sunshine Coast',
  coverageSentence:
    'Servicing Greater Brisbane, Logan, Ipswich, the Gold Coast & Sunshine Coast.',
  email: 'hello@puttup2u.com.au',
  phoneDisplay: '0430 790 730',
  phoneHref: 'tel:0430790730',
  instagramHandle: '@puttup2u',
  instagramUrl: 'https://www.instagram.com/puttup2u',
  facebookLabel: 'PUTT UP 2U',
  facebookUrl: 'https://www.facebook.com/puttup2u',
  liability: '$20M Public Liability Insured',
  bondAmount: 200,
};

export const NAV_ITEMS: NavItem[] = [
  { label: 'The Concept', href: '#concept' },
  { label: 'Lineup & Rates', href: '#lineup' },
  { label: 'Extras', href: '#extras' },
  { label: 'Event Types', href: '#events' },
  { label: 'Common Questions', href: '#faq' },
  { label: 'Lock in a Date', href: '#quote', isCta: true },
];

export const HERO_COPY = {
  eyebrow: 'Mobile Mini Golf Hire • South East Queensland',
  headline: 'Real Greens. Zero Venue Hassle.',
  subheadline:
    'PUTT UP 2U brings a pop-up mini golf course directly to your driveway, boardroom, lawn, or function hall. No permanent fixtures, no crowded arcades—just crisp turf, clever obstacles, and friendly competition wherever you gather.',
  primaryCta: 'Get My Custom Quote',
  secondaryCta: 'See the Layouts',
  coverage: BRAND.coverageSentence,
};

export const CONCEPT_FEATURES: FeatureCardItem[] = [
  {
    id: 'surfaces',
    title: 'Built for Almost Any Flat Surface',
    description:
      'Grass, concrete, pavers, timber decks, or low-pile carpet—our modular frames sit steady indoors and out.',
    chips: ['Grass', 'Concrete', 'Pavers', 'Timber Decks', 'Low-Pile Carpet'],
    icon: 'surface',
  },
  {
    id: 'players',
    title: 'Sized for Every Player',
    description:
      'From toddlers taking their first swing to seasoned office competitors, every booking comes stocked with junior, youth, and adult putters.',
    chips: ['Junior Putters', 'Youth Putters', 'Adult Putters'],
    icon: 'putters',
  },
  {
    id: 'service',
    title: 'Your Level of Service',
    description:
      'Go completely hands-off with our crew handling delivery, setup, and pack-up, or trim the budget with a DIY dry-hire pickup.',
    chips: ['Full-Service Crew', 'DIY Dry-Hire Pickup'],
    icon: 'service',
  },
];

export const COURSE_PACKAGES: CoursePackage[] = [
  {
    id: 'compact-3',
    name: 'Compact 3-Hole Pop-Up',
    shortName: '3-Hole Pop-Up',
    price: 340,
    priceLabel: 'From $340',
    holes: 3,
    description:
      'Built for tighter footprints where you still want a proper talking point. Ideal for backyard catch-ups, kids’ birthdays, and small staff lounges.',
    bullets: [
      'Quick footprint that slips into courtyards, garages, or breakout rooms',
      'Full putter rack, balls, scorecards, and pencils supplied',
      'Best flow for 10–25 guests',
    ],
    guestFlow: '10–25 guests',
    footprint: 'Approx. 5m × 4m flexible layout',
  },
  {
    id: 'social-6',
    name: 'Social 6-Hole Circuit',
    shortName: '6-Hole Circuit',
    price: 650,
    priceLabel: 'From $650',
    holes: 6,
    featured: true,
    description:
      'The sweet spot between space and variety. Enough bends, ramps, and narrow gates to keep groups rotating all afternoon without dominating the venue.',
    bullets: [
      'Balanced mix of beginner-friendly straights and trickier banked holes',
      'Suits engagement parties, school fetes, milestone birthdays, and team socials',
      'Best flow for 25–60 guests',
    ],
    guestFlow: '25–60 guests',
    footprint: 'Approx. 9m × 6m flexible layout',
  },
  {
    id: 'showcase-9',
    name: 'Showcase 9-Hole Tour',
    shortName: '9-Hole Tour',
    price: 1090,
    priceLabel: 'From $1,090',
    holes: 9,
    description:
      'A full-scale attraction engineered to anchor major events and keep big crowds actively engaged.',
    bullets: [
      'Nine distinct greens with varied layouts and escalating difficulty',
      'Tailored for corporate brand activations, weddings, festivals, and end-of-year galas',
      'Best flow for 50+ guests',
    ],
    guestFlow: '50+ guests',
    footprint: 'Approx. 12m × 8m flexible layout',
  },
];

export const HOLE_BLUEPRINTS: HoleBlueprint[] = [
  {
    number: '01',
    name: 'Opening Straight',
    par: 2,
    difficulty: 'Easy',
    variant: 'straight',
    note: 'Clean confidence builder',
  },
  {
    number: '02',
    name: 'Narrow Gate',
    par: 2,
    difficulty: 'Easy',
    variant: 'gate',
    note: 'Twin timber blocker gap',
  },
  {
    number: '03',
    name: 'Fairway Ramp',
    par: 3,
    difficulty: 'Medium',
    variant: 'ramp',
    note: 'Gentle crest to sunken cup',
  },
  {
    number: '04',
    name: 'Banked Bend',
    par: 3,
    difficulty: 'Medium',
    variant: 'banked-bend',
    note: 'Use the outer timber rail',
  },
  {
    number: '05',
    name: 'Dogleg Left',
    par: 3,
    difficulty: 'Medium',
    variant: 'dogleg-left',
    note: 'Angled corner deflection',
  },
  {
    number: '06',
    name: 'Split Island',
    par: 3,
    difficulty: 'Tricky',
    variant: 'split-island',
    note: 'Choose left or right lane',
  },
  {
    number: '07',
    name: 'S-Curve Chicane',
    par: 3,
    difficulty: 'Tricky',
    variant: 'chicane',
    note: 'Offset bumper rhythm',
  },
  {
    number: '08',
    name: 'Ridge Bridge',
    par: 3,
    difficulty: 'Tricky',
    variant: 'bridge',
    note: 'Centre arch & speed control',
  },
  {
    number: '09',
    name: 'Clubhouse Dogleg',
    par: 3,
    difficulty: 'Finale',
    variant: 'dogleg-right',
    note: 'Dramatic closing pin',
  },
];

export const FLEXIBLE_HIRE_OPTIONS: FlexibleHireItem[] = [
  {
    id: 'overnight',
    title: 'Keep It Overnight (+$95)',
    badge: 'Popular Add-On',
    priceText: '+$95',
    description:
      'Don’t rush pack-up—play under the lights and wrap up the following morning.',
    actionLabel: 'Add Overnight',
  },
  {
    id: 'multi-day',
    title: 'Extended & Multi-Day Rates',
    badge: 'Custom Pricing',
    priceText: 'Custom Quote',
    description:
      'Custom pricing available for conferences, trade shows, and school holiday programs.',
    actionLabel: 'Request Multi-Day',
  },
  {
    id: 'branded',
    title: 'Branded Play',
    badge: 'Custom Branding',
    priceText: 'Custom Quote',
    description:
      'Showcase your company logo, event hashtag, or custom wedding crests right on the course.',
    actionLabel: 'Include Branding',
  },
];

export const EXTRAS_ITEMS: ExtraItem[] = [
  {
    id: 'sudden-death',
    title: 'Sudden-Death Finale Hole (+$70)',
    badge: 'Tie-Breaker',
    badgeTone: 'coral',
    priceText: '+$70',
    description:
      'One high-stakes bonus green designed purely to break tied scorecards.',
    highlights: ['Bonus 10th/finale green', 'Instant crowd-pleaser climax', 'Includes tie-break flagstick'],
  },
  {
    id: 'backyard-games',
    title: 'Backyard Game Add-Ons',
    badge: 'Paired or Solo',
    badgeTone: 'marigold',
    priceText: 'Custom Quote',
    description:
      'Tack on Giant Jenga, Cornhole, oversized Connect 4, or Ring Toss—either paired with your course or booked solo.',
    highlights: ['Giant Jenga', 'Cornhole', 'Oversized Connect 4', 'Ring Toss'],
  },
  {
    id: 'indoor-foam',
    title: 'Indoor Foam Balls (No Charge)',
    badge: 'Free Upgrade',
    badgeTone: 'emerald',
    priceText: '$0',
    description:
      'Just tick the indoor box when enquiring and we’ll swap in soft foam balls to protect windows, walls, and furniture.',
    highlights: ['Zero extra fee', 'Safe for offices & halls', 'Quiet indoor roll'],
  },
];

export const EVENT_TYPES: EventTypeCard[] = [
  {
    id: 'corporate',
    title: 'Corporate, Conferences & Team Socials',
    subtitle: 'Boardrooms to rooftops',
    description:
      'Turn breakout rooms, courtyards, and end-of-year galas into lively friendly tournaments with optional company branding.',
    recommended: '6-Hole or 9-Hole',
    image: '/images/event-corporate.webp',
    imageAlt: 'Smart-casual colleagues playing pop-up mini golf on a sunny Brisbane office deck',
    formEventType: 'Corporate / Team Social',
  },
  {
    id: 'weddings',
    title: 'Weddings & Engagement Parties',
    subtitle: 'Cocktail-hour crowd pleaser',
    description:
      'Give guests something effortless to gather around between photos and speeches—complete with custom wedding crest branding.',
    recommended: '6-Hole or 9-Hole',
    image: '/images/event-wedding.webp',
    imageAlt: 'Golden-hour Australian garden wedding lawn reception with modular mini golf greens',
    formEventType: 'Wedding / Engagement',
  },
  {
    id: 'backyard',
    title: 'Backyard Birthdays & Catch-Ups',
    subtitle: 'Driveways, patios & lawns',
    description:
      'From kids’ birthdays to milestone evenings, mix junior, youth, and adult putters with Giant Jenga and Cornhole.',
    recommended: '3-Hole or 6-Hole',
    image: '/images/event-backyard.webp',
    imageAlt: 'Sunny Australian backyard birthday party with families playing mini golf and lawn games',
    formEventType: 'Birthday / Backyard Party',
  },
  {
    id: 'schools',
    title: 'Schools, Fetes & Community Festivals',
    subtitle: '$20M Public Liability ready',
    description:
      'Easy council, school, and venue sign-off with high-throughput circuits built to keep big crowds rotating smoothly.',
    recommended: '6-Hole or 9-Hole',
    formEventType: 'School / Fete / Festival',
  },
];

export const STEPS: StepItem[] = [
  {
    number: '01',
    title: 'Choose Your Footprint',
    description: 'Decide on 3, 6, or 9 holes and any extras that match your crowd.',
  },
  {
    number: '02',
    title: 'Send Your Event Brief',
    description:
      'Tell us the date, suburb, and ground surface. We’ll confirm stock and send back a clear, upfront quote.',
  },
  {
    number: '03',
    title: 'Tees Up',
    description:
      'Our team rolls in, builds the course, and clears it away when you’re done—or grabs you at the depot for a quick dry-hire load-out.',
  },
];

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'included',
    question: 'What comes with a PUTT UP 2U booking?',
    answer:
      'You get your selected modular turf greens, all course obstacles, a mixed-size set of putters, balls, scorecards, and pencils. Full-service hires also cover transport, setup, and collection.',
  },
  {
    id: 'travel',
    question: 'How far do you travel?',
    answer:
      'Our standard service zone covers Brisbane, Logan, Ipswich, the Gold Coast, and the Sunshine Coast. Outside those borders? Send your postcode and we’ll quote a straightforward travel rate.',
  },
  {
    id: 'weather',
    question: 'What’s the plan if the weather turns?',
    answer:
      'Light drizzle won’t stop play—our turf handles damp conditions easily. If heavy storms or severe weather roll in, you can shift the greens undercover (we’ll supply soft indoor balls) or move your booking date with a full credit.',
  },
  {
    id: 'liability',
    question: 'Do you hold public liability cover?',
    answer:
      'Yes. PUTT UP 2U is backed by $20 million in public liability insurance, meeting requirements for councils, schools, corporate offices, and private venues.',
  },
  {
    id: 'bond',
    question: 'Is a bond payable?',
    answer:
      'A refundable $200 security bond applies to every booking. Once everything comes back accounted for and undamaged after your event, it’s refunded promptly.',
  },
];

export const EVENT_TYPE_OPTIONS = [
  'Birthday / Backyard Party',
  'Corporate / Team Social',
  'Wedding / Engagement',
  'School / Fete / Festival',
  'Conference / Trade Show',
  'End-of-Year Gala / Function',
  'Other Gathering',
];

export const SURFACE_OPTIONS: SurfaceOption[] = [
  'Grass',
  'Concrete / Pavers',
  'Timber Deck',
  'Low-Pile Carpet / Indoor',
];

export const OVERNIGHT_PRICE = 95;
export const SUDDEN_DEATH_PRICE = 70;

export const REVIEWS: ReviewItem[] = [
  {
    id: 'rev-corp',
    quote:
      'Set up on our Level 4 terrace in under half an hour with zero fuss. People stayed chatting and playing long after Friday drinks finished.',
    author: 'Matt H.',
    eventLabel: 'Corporate Team Social',
    location: 'Brisbane CBD',
    packageUsed: '6-Hole Circuit',
  },
  {
    id: 'rev-wedding',
    quote:
      'Hands down the highlight between our ceremony and reception. The greens looked sharp on the lawn and the custom crest sign made every photo.',
    author: 'Chloe & Sam',
    eventLabel: 'Engagement Party',
    location: 'New Farm',
    packageUsed: '9-Hole Tour',
  },
  {
    id: 'rev-backyard',
    quote:
      'Loved having junior putters ready for the little kids right alongside proper adult ones. We kept it overnight and played another round Sunday morning.',
    author: 'Bec T.',
    eventLabel: 'Backyard Birthday',
    location: 'Logan',
    packageUsed: '3-Hole Pop-Up',
  },
  {
    id: 'rev-school',
    quote:
      'Paperwork and $20M liability cover came through fast for our P&C committee, and the kids’ queue kept moving smoothly all afternoon.',
    author: 'Darren P.',
    eventLabel: 'School Fete',
    location: 'Sunshine Coast',
    packageUsed: '6-Hole Circuit',
  },
];

export const DRY_HIRE_SPECS: DryHireSpec[] = [
  {
    id: 'compact-3',
    name: '3-Hole Pop-Up',
    vehicle: 'Large SUV (rear seats folded) or station wagon',
    setupTime: '~15 mins',
  },
  {
    id: 'social-6',
    name: '6-Hole Circuit',
    vehicle: 'Ute tray, van, or 6×4 trailer',
    setupTime: '~25 mins',
  },
  {
    id: 'showcase-9',
    name: '9-Hole Tour',
    vehicle: 'Large van or caged trailer',
    setupTime: '~35 mins',
  },
];
