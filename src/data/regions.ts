export interface LocalHighlight {
  title: string;
  detail: string;
}

export interface RegionConfig {
  slug: string;
  name: string;
  label: string;
  path: string;
  title: string;
  description: string;
  eyebrow: string;
  headline: string;
  intro: string;
  samplePostcode: string;
  popularSuburbs: string[];
  localHeading: string;
  travelNote: string;
  localHighlights: LocalHighlight[];
}

export const REGIONS: RegionConfig[] = [
  {
    slug: 'brisbane',
    name: 'Greater Brisbane',
    label: 'Brisbane',
    path: '/brisbane',
    title: 'Mobile Mini Golf Hire Brisbane | PUTT UP 2U',
    description:
      'Portable 3, 6 & 9 hole pop-up mini golf hire across Greater Brisbane—New Farm, South Bank, Paddington, West End, Hamilton & CBD. Full-service setup or DIY dry-hire.',
    eyebrow: 'Mobile Mini Golf Hire • Greater Brisbane',
    headline: 'Brisbane’s Pop-Up Mini Golf Course, Delivered.',
    intro:
      'From inner-city courtyards and boardrooms to riverside lawns and backyard parties across Greater Brisbane—zero out-of-area travel surcharge.',
    samplePostcode: '4000',
    popularSuburbs: ['Brisbane CBD', 'New Farm', 'South Bank', 'Paddington', 'West End', 'Hamilton'],
    localHeading: 'Tailored for Brisbane Offices, Courtyards & Queenslanders',
    travelNote: 'Standard Brisbane zone • Zero outer-area surcharge',
    localHighlights: [
      {
        title: 'CBD Boardrooms & Rooftop Socials',
        detail:
          'Modular frames glide through lifts and sit steady on low-pile office carpet or terrace decking—swap in free soft indoor foam balls for Friday socials.',
      },
      {
        title: 'Queenslander Lawns & Sloped Decks',
        detail:
          'Popular 3-hole and 6-hole layouts fit neatly onto Paddington driveways, New Farm courtyards, and West End entertaining decks with zero pegs or turf damage.',
      },
      {
        title: 'Brisbane Council & School Ready',
        detail:
          'Full $20M public liability cover and fast Certificates of Currency for South Bank activations, Hamilton functions, and primary school fetes.',
      },
    ],
  },
  {
    slug: 'gold-coast',
    name: 'Gold Coast',
    label: 'Gold Coast',
    path: '/gold-coast',
    title: 'Mobile Mini Golf Hire Gold Coast | PUTT UP 2U',
    description:
      'Portable 3, 6 & 9 hole pop-up mini golf hire on the Gold Coast—Surfers Paradise, Broadbeach, Burleigh Heads, Southport, Robina & Currumbin. Indoors & out.',
    eyebrow: 'Mobile Mini Golf Hire • Gold Coast',
    headline: 'Gold Coast Mini Golf, Rolled Straight to You.',
    intro:
      'Coastal garden weddings, resort terraces, beachfront functions, and backyard comps across the Gold Coast—no permanent fixtures, zero venue hassle.',
    samplePostcode: '4217',
    popularSuburbs: [
      'Surfers Paradise',
      'Broadbeach',
      'Burleigh Heads',
      'Southport',
      'Robina',
      'Currumbin',
    ],
    localHeading: 'Built for Gold Coast Resorts, Weddings & Coastal Homes',
    travelNote: 'Standard Gold Coast zone • Zero outer-area surcharge',
    localHighlights: [
      {
        title: 'Resort Courtyards & Conferences',
        detail:
          'Branded 6-hole and 9-hole circuits anchor Broadbeach and Surfers Paradise conference mixers, trade shows, and end-of-year corporate retreats.',
      },
      {
        title: 'Hinterland & Lawn Weddings',
        detail:
          'Clean timber-framed greens blend naturally into Currumbin Valley, Tamborine, and Burleigh Heads cocktail lawns with optional custom wedding crests.',
      },
      {
        title: 'Poolside & Paved Patio Friendly',
        detail:
          'Non-marking bases rest gently on Robina pavers, timber decks, and concrete—keep the course overnight (+$95) to play under the festoon lights.',
      },
    ],
  },
  {
    slug: 'sunshine-coast',
    name: 'Sunshine Coast',
    label: 'Sunshine Coast',
    path: '/sunshine-coast',
    title: 'Mobile Mini Golf Hire Sunshine Coast | PUTT UP 2U',
    description:
      'Portable 3, 6 & 9 hole pop-up mini golf hire on the Sunshine Coast—Maroochydore, Caloundra, Mooloolaba, Noosa Heads, Buderim & Coolum. $20M insured.',
    eyebrow: 'Mobile Mini Golf Hire • Sunshine Coast',
    headline: 'Sunshine Coast Pop-Up Greens for Every Gathering.',
    intro:
      'School fetes, hinterland weddings, corporate retreats, and weekend birthdays from Caloundra to Noosa Heads—backed by $20M public liability cover.',
    samplePostcode: '4551',
    popularSuburbs: [
      'Maroochydore',
      'Caloundra',
      'Mooloolaba',
      'Noosa Heads',
      'Buderim',
      'Coolum',
    ],
    localHeading: 'Ready for Sunshine Coast Fetes, Retreats & Garden Parties',
    travelNote: 'Standard Sunshine Coast zone • Zero outer-area surcharge',
    localHighlights: [
      {
        title: 'School Fetes & Community Days',
        detail:
          'High-throughput 6-hole and 9-hole circuits keep queues moving smoothly at Caloundra, Maroochydore, and Buderim ovals with $20M liability cover.',
      },
      {
        title: 'Noosa & Coolum Coastal Events',
        detail:
          'Stylish lawn entertainment for destination engagements, milestone birthdays, and weekend holiday-house gatherings between Mooloolaba and Noosa.',
      },
      {
        title: 'Weather-Ready Coastal Turf',
        detail:
          'Light coastal drizzle won’t stop play—and if a heavy afternoon storm rolls in, shift undercover with free soft foam balls or take a full reschedule credit.',
      },
    ],
  },
  {
    slug: 'logan',
    name: 'Logan',
    label: 'Logan',
    path: '/logan',
    title: 'Mobile Mini Golf Hire Logan | PUTT UP 2U',
    description:
      'Portable 3, 6 & 9 hole pop-up mini golf hire in Logan—Springwood, Beenleigh, Shailer Park, Daisy Hill, Rochedale South & Browns Plains.',
    eyebrow: 'Mobile Mini Golf Hire • Logan',
    headline: 'Logan’s Favourite Backyard & Event Mini Golf.',
    intro:
      'Driveway birthdays, milestone catch-ups, school open days, and community fetes right across Logan—with junior, youth, and adult putters included.',
    samplePostcode: '4114',
    popularSuburbs: [
      'Springwood',
      'Beenleigh',
      'Shailer Park',
      'Daisy Hill',
      'Rochedale South',
      'Browns Plains',
    ],
    localHeading: 'Great Value for Logan Backyards, Schools & Clubs',
    travelNote: 'Standard Logan zone • Zero outer-area surcharge',
    localHighlights: [
      {
        title: 'Big Backyard Birthday Circuits',
        detail:
          'Pair a Compact 3-Hole or Social 6-Hole course with Giant Jenga and Cornhole for effortless family parties across Shailer Park, Daisy Hill, and Beenleigh.',
      },
      {
        title: 'Easy DIY Dry-Hire Savings',
        detail:
          'Pick up the flat-pack kit from our SEQ depot—a 3-hole set fits right inside most large SUVs and sets up in roughly 15 minutes with zero tools.',
      },
      {
        title: 'Sports Clubs & School Open Days',
        detail:
          'Mixed junior, youth, and adult putters mean toddlers and grandparents play side by side—backed by full $20M public liability insurance.',
      },
    ],
  },
  {
    slug: 'ipswich',
    name: 'Ipswich',
    label: 'Ipswich',
    path: '/ipswich',
    title: 'Mobile Mini Golf Hire Ipswich | PUTT UP 2U',
    description:
      'Portable 3, 6 & 9 hole pop-up mini golf hire in Ipswich—Ipswich CBD, Springfield Lakes, Brookwater, Ripley, Goodna & Karalee. Full-service or DIY.',
    eyebrow: 'Mobile Mini Golf Hire • Ipswich',
    headline: 'Pop-Up Mini Golf Delivered Across Ipswich.',
    intro:
      'From Springfield Lakes lawns and Brookwater socials to community festivals and corporate days in Ipswich—fast setup on grass, decks, or concrete.',
    samplePostcode: '4305',
    popularSuburbs: ['Ipswich CBD', 'Springfield Lakes', 'Brookwater', 'Ripley', 'Goodna', 'Karalee'],
    localHeading: 'Designed for Ipswich Acreage, Estates & Community Venues',
    travelNote: 'Standard Ipswich zone • Zero outer-area surcharge',
    localHighlights: [
      {
        title: 'Springfield Lakes & Ripley Parties',
        detail:
          'Compact modular greens fit comfortably onto modern estate yards, alfresco concrete slabs, and double garages without taking over the whole afternoon.',
      },
      {
        title: 'Karalee & Acreage Gatherings',
        detail:
          'Step up to the Showcase 9-Hole Tour plus the Sudden-Death Finale Hole (+$70) to anchor 21sts, engagements, and big family reunions.',
      },
      {
        title: 'Community Halls & Council Events',
        detail:
          'Indoor foam balls protect hall windows and floors at zero extra cost, while $20M public liability documentation sails through Ipswich venue approvals.',
      },
    ],
  },
];

export const REGION_BY_SLUG: Record<string, RegionConfig> = Object.fromEntries(
  REGIONS.map((r) => [r.slug, r])
);

export function getRegionFromPath(pathname: string): RegionConfig | null {
  const cleaned = pathname.replace(/\/+$/, '').replace(/^\/+/, '').toLowerCase();
  if (!cleaned) return null;
  return REGION_BY_SLUG[cleaned] ?? null;
}
