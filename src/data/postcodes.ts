export interface PostcodeCheckResult {
  valid: boolean;
  postcode: string;
  inStandardZone: boolean;
  region: string;
  message: string;
}

export const QUICK_POSTCODES = [
  { label: 'Brisbane', code: '4000' },
  { label: 'Logan', code: '4114' },
  { label: 'Ipswich', code: '4305' },
  { label: 'Gold Coast', code: '4217' },
  { label: 'Sunshine Coast', code: '4551' },
  { label: 'Toowoomba', code: '4350' },
] as const;

function inRange(num: number, min: number, max: number): boolean {
  return num >= min && num <= max;
}

export function checkSeqPostcode(raw: string): PostcodeCheckResult {
  const digits = raw.replace(/\D/g, '').slice(0, 4);
  if (digits.length !== 4) {
    return {
      valid: false,
      postcode: digits,
      inStandardZone: false,
      region: '',
      message: 'Enter a 4-digit Queensland or Australian postcode to check coverage.',
    };
  }

  const num = Number(digits);

  // Logan (check before Brisbane for 4114 / 4118-4133)
  if (
    num === 4114 ||
    inRange(num, 4118, 4133) ||
    inRange(num, 4205, 4207) ||
    inRange(num, 4270, 4285)
  ) {
    return {
      valid: true,
      postcode: digits,
      inStandardZone: true,
      region: 'Logan',
      message: `${digits} is inside our standard Logan service zone — zero out-of-area surcharge.`,
    };
  }

  // Greater Brisbane
  if (
    inRange(num, 4000, 4113) ||
    inRange(num, 4115, 4117) ||
    inRange(num, 4151, 4179) ||
    inRange(num, 4500, 4521)
  ) {
    return {
      valid: true,
      postcode: digits,
      inStandardZone: true,
      region: 'Greater Brisbane',
      message: `${digits} is inside our standard Greater Brisbane service zone — zero out-of-area surcharge.`,
    };
  }

  // Ipswich
  if (inRange(num, 4300, 4306)) {
    return {
      valid: true,
      postcode: digits,
      inStandardZone: true,
      region: 'Ipswich',
      message: `${digits} is inside our standard Ipswich service zone — zero out-of-area surcharge.`,
    };
  }

  // Gold Coast
  if (inRange(num, 4208, 4230)) {
    return {
      valid: true,
      postcode: digits,
      inStandardZone: true,
      region: 'Gold Coast',
      message: `${digits} is inside our standard Gold Coast service zone — zero out-of-area surcharge.`,
    };
  }

  // Sunshine Coast
  if (inRange(num, 4550, 4575)) {
    return {
      valid: true,
      postcode: digits,
      inStandardZone: true,
      region: 'Sunshine Coast',
      message: `${digits} is inside our standard Sunshine Coast service zone — zero out-of-area surcharge.`,
    };
  }

  return {
    valid: true,
    postcode: digits,
    inStandardZone: false,
    region: 'Outer Zone',
    message: `${digits} sits outside our standard border — send your brief and we’ll include a straightforward travel rate upfront.`,
  };
}
