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
