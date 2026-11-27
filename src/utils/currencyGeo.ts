import { LocationCurrencyState } from '../types/budget';

export const COUNTRY_TO_CURRENCY: Record<string, string> = {
  AD: 'EUR', AE: 'AED', AF: 'AFN', AG: 'XCD', AI: 'XCD', AL: 'ALL', AM: 'AMD',
  AO: 'AOA', AR: 'ARS', AS: 'USD', AT: 'EUR', AU: 'AUD', AW: 'AWG', AX: 'EUR',
  AZ: 'AZN', BA: 'BAM', BB: 'BBD', BD: 'BDT', BE: 'EUR', BF: 'XOF', BG: 'BGN',
  BH: 'BHD', BI: 'BIF', BJ: 'XOF', BL: 'EUR', BM: 'BMD', BN: 'BND', BO: 'BOB',
  BQ: 'USD', BR: 'BRL', BS: 'BSD', BT: 'BTN', BW: 'BWP', BY: 'BYN', BZ: 'BZD',
  CA: 'CAD', CC: 'AUD', CD: 'CDF', CF: 'XAF', CG: 'XAF', CH: 'CHF', CI: 'XOF',
  CK: 'NZD', CL: 'CLP', CM: 'XAF', CN: 'CNY', CO: 'COP', CR: 'CRC', CU: 'CUP',
  CV: 'CVE', CW: 'ANG', CX: 'AUD', CY: 'EUR', CZ: 'CZK', DE: 'EUR', DJ: 'DJF',
  DK: 'DKK', DM: 'XCD', DO: 'DOP', DZ: 'DZD', EC: 'USD', EE: 'EUR', EG: 'EGP',
  EH: 'MAD', ER: 'ERN', ES: 'EUR', ET: 'ETB', FI: 'EUR', FJ: 'FJD', FK: 'FKP',
  FM: 'USD', FO: 'DKK', FR: 'EUR', GA: 'XAF', GB: 'GBP', GD: 'XCD', GE: 'GEL',
  GF: 'EUR', GG: 'GBP', GH: 'GHS', GI: 'GIP', GL: 'DKK', GM: 'GMD', GN: 'GNF',
  GP: 'EUR', GQ: 'XAF', GR: 'EUR', GT: 'GTQ', GU: 'USD', GW: 'XOF', GY: 'GYD',
  HK: 'HKD', HN: 'HNL', HR: 'EUR', HT: 'HTG', HU: 'HUF', ID: 'IDR', IE: 'EUR',
  IL: 'ILS', IM: 'GBP', IN: 'INR', IO: 'USD', IQ: 'IQD', IR: 'IRR', IS: 'ISK',
  IT: 'EUR', JE: 'GBP', JM: 'JMD', JO: 'JOD', JP: 'JPY', KE: 'KES', KG: 'KGS',
  KH: 'KHR', KI: 'AUD', KM: 'KMF', KN: 'XCD', KP: 'KPW', KR: 'KRW', KW: 'KWD',
  KY: 'KYD', KZ: 'KZT', LA: 'LAK', LB: 'LBP', LC: 'XCD', LI: 'CHF', LK: 'LKR',
  LR: 'LRD', LS: 'LSL', LT: 'EUR', LU: 'EUR', LV: 'EUR', LY: 'LYD', MA: 'MAD',
  MC: 'EUR', MD: 'MDL', ME: 'EUR', MF: 'EUR', MG: 'MGA', MH: 'USD', MK: 'MKD',
  ML: 'XOF', MM: 'MMK', MN: 'MNT', MO: 'MOP', MP: 'USD', MQ: 'EUR', MR: 'MRU',
  MS: 'XCD', MT: 'EUR', MU: 'MUR', MV: 'MVR', MW: 'MWK', MX: 'MXN', MY: 'MYR',
  MZ: 'MZN', NA: 'NAD', NC: 'XPF', NE: 'XOF', NF: 'AUD', NG: 'NGN', NI: 'NIO',
  NL: 'EUR', NO: 'NOK', NP: 'NPR', NR: 'AUD', NU: 'NZD', NZ: 'NZD', OM: 'OMR',
  PA: 'PAB', PE: 'PEN', PF: 'XPF', PG: 'PGK', PH: 'PHP', PK: 'PKR', PL: 'PLN',
  PM: 'EUR', PR: 'USD', PS: 'ILS', PT: 'EUR', PW: 'USD', PY: 'PYG', QA: 'QAR',
  RE: 'EUR', RO: 'RON', RS: 'RSD', RU: 'RUB', RW: 'RWF', SA: 'SAR', SB: 'SBD',
  SC: 'SCR', SD: 'SDG', SE: 'SEK', SG: 'SGD', SH: 'SHP', SI: 'EUR', SJ: 'NOK',
  SK: 'EUR', SL: 'SLE', SM: 'EUR', SN: 'XOF', SO: 'SOS', SR: 'SRD', SS: 'SSP',
  ST: 'STN', SV: 'USD', SX: 'ANG', SY: 'SYP', SZ: 'SZL', TC: 'USD', TD: 'XAF',
  TG: 'XOF', TH: 'THB', TJ: 'TJS', TK: 'NZD', TL: 'USD', TM: 'TMT', TN: 'TND',
  TO: 'TOP', TR: 'TRY', TT: 'TTD', TV: 'AUD', TW: 'TWD', TZ: 'TZS', UA: 'UAH',
  UG: 'UGX', UK: 'GBP', UM: 'USD', US: 'USD', UY: 'UYU', UZ: 'UZS', VA: 'EUR',
  VC: 'XCD', VE: 'VES', VG: 'USD', VI: 'USD', VN: 'VND', VU: 'VUV', WF: 'XPF',
  WS: 'WST', XK: 'EUR', YE: 'YER', YT: 'EUR', ZA: 'ZAR', ZM: 'ZMW', ZW: 'ZWL',
};

const TIMEZONE_TO_COUNTRY: Record<string, string> = {
  // Africa
  'Africa/Johannesburg': 'ZA',
  'Africa/Maseru': 'LS',
  'Africa/Mbabane': 'SZ',
  'Africa/Windhoek': 'NA',
  'Africa/Gaborone': 'BW',
  'Africa/Harare': 'ZW',
  'Africa/Lusaka': 'ZM',
  'Africa/Maputo': 'MZ',
  'Africa/Lagos': 'NG',
  'Africa/Nairobi': 'KE',
  'Africa/Cairo': 'EG',
  'Africa/Casablanca': 'MA',
  'Africa/Algiers': 'DZ',
  'Africa/Tunis': 'TN',
  'Africa/Accra': 'GH',
  'Africa/Addis_Ababa': 'ET',
  'Africa/Dar_es_Salaam': 'TZ',
  'Africa/Kampala': 'UG',
  'Africa/Kigali': 'RW',
  'Africa/Dakar': 'SN',
  'Africa/Abidjan': 'CI',
  // Americas
  'America/New_York': 'US',
  'America/Chicago': 'US',
  'America/Denver': 'US',
  'America/Los_Angeles': 'US',
  'America/Phoenix': 'US',
  'America/Anchorage': 'US',
  'Pacific/Honolulu': 'US',
  'America/Detroit': 'US',
  'America/Indiana/Indianapolis': 'US',
  'America/Toronto': 'CA',
  'America/Vancouver': 'CA',
  'America/Edmonton': 'CA',
  'America/Winnipeg': 'CA',
  'America/Halifax': 'CA',
  'America/St_Johns': 'CA',
  'America/Montreal': 'CA',
  'America/Mexico_City': 'MX',
  'America/Monterrey': 'MX',
  'America/Tijuana': 'MX',
  'America/Cancun': 'MX',
  'America/Sao_Paulo': 'BR',
  'America/Rio_Branco': 'BR',
  'America/Manaus': 'BR',
  'America/Fortaleza': 'BR',
  'America/Argentina/Buenos_Aires': 'AR',
  'America/Buenos_Aires': 'AR',
  'America/Santiago': 'CL',
  'America/Bogota': 'CO',
  'America/Lima': 'PE',
  'America/Caracas': 'VE',
  'America/Guayaquil': 'EC',
  'America/Montevideo': 'UY',
  'America/La_Paz': 'BO',
  'America/Asuncion': 'PY',
  'America/Costa_Rica': 'CR',
  'America/Panama': 'PA',
  'America/Jamaica': 'JM',
  'America/Puerto_Rico': 'PR',
  'America/Santo_Domingo': 'DO',
  // Europe
  'Europe/London': 'GB',
  'Europe/Dublin': 'IE',
  'Europe/Paris': 'FR',
  'Europe/Berlin': 'DE',
  'Europe/Munich': 'DE',
  'Europe/Madrid': 'ES',
  'Europe/Rome': 'IT',
  'Europe/Amsterdam': 'NL',
  'Europe/Brussels': 'BE',
  'Europe/Zurich': 'CH',
  'Europe/Vienna': 'AT',
  'Europe/Lisbon': 'PT',
  'Europe/Stockholm': 'SE',
  'Europe/Oslo': 'NO',
  'Europe/Copenhagen': 'DK',
  'Europe/Helsinki': 'FI',
  'Europe/Warsaw': 'PL',
  'Europe/Prague': 'CZ',
  'Europe/Budapest': 'HU',
  'Europe/Athens': 'GR',
  'Europe/Bucharest': 'RO',
  'Europe/Sofia': 'BG',
  'Europe/Istanbul': 'TR',
  'Europe/Kiev': 'UA',
  'Europe/Kyiv': 'UA',
  'Europe/Moscow': 'RU',
  'Atlantic/Reykjavik': 'IS',
  // Asia
  'Asia/Tokyo': 'JP',
  'Asia/Seoul': 'KR',
  'Asia/Shanghai': 'CN',
  'Asia/Beijing': 'CN',
  'Asia/Hong_Kong': 'HK',
  'Asia/Taipei': 'TW',
  'Asia/Singapore': 'SG',
  'Asia/Kuala_Lumpur': 'MY',
  'Asia/Bangkok': 'TH',
  'Asia/Jakarta': 'ID',
  'Asia/Manila': 'PH',
  'Asia/Ho_Chi_Minh': 'VN',
  'Asia/Saigon': 'VN',
  'Asia/Kolkata': 'IN',
  'Asia/Calcutta': 'IN',
  'Asia/Karachi': 'PK',
  'Asia/Dhaka': 'BD',
  'Asia/Colombo': 'LK',
  'Asia/Kathmandu': 'NP',
  'Asia/Dubai': 'AE',
  'Asia/Riyadh': 'SA',
  'Asia/Qatar': 'QA',
  'Asia/Kuwait': 'KW',
  'Asia/Muscat': 'OM',
  'Asia/Bahrain': 'BH',
  'Asia/Jerusalem': 'IL',
  'Asia/Tel_Aviv': 'IL',
  'Asia/Amman': 'JO',
  'Asia/Beirut': 'LB',
  'Asia/Almaty': 'KZ',
  'Asia/Tashkent': 'UZ',
  // Oceania
  'Australia/Sydney': 'AU',
  'Australia/Melbourne': 'AU',
  'Australia/Brisbane': 'AU',
  'Australia/Perth': 'AU',
  'Australia/Adelaide': 'AU',
  'Australia/Hobart': 'AU',
  'Australia/Darwin': 'AU',
  'Pacific/Auckland': 'NZ',
  'Pacific/Fiji': 'FJ',
};

export interface CurrencyOption {
  code: string;
  name: string;
  symbol: string;
}

const MAJOR_CURRENCY_CODES = [
  'USD', 'ZAR', 'EUR', 'GBP', 'CAD', 'AUD', 'NZD', 'CHF', 'JPY', 'CNY',
  'INR', 'SGD', 'HKD', 'AED', 'SAR', 'NGN', 'KES', 'GHS', 'EGP', 'MAD',
  'BWP', 'NAD', 'BRL', 'MXN', 'ARS', 'CLP', 'COP', 'PEN', 'KRW', 'TWD',
  'THB', 'MYR', 'IDR', 'PHP', 'VND', 'PKR', 'BDT', 'LKR', 'ILS', 'TRY',
  'PLN', 'SEK', 'NOK', 'DKK', 'CZK', 'HUF', 'RON', 'UAH', 'QAR', 'KWD',
];

export function getCurrencyName(code: string): string {
  try {
    const displayNames = new Intl.DisplayNames(['en'], { type: 'currency' });
    return displayNames.of(code) || code;
  } catch {
    return code;
  }
}

export function getCountryName(countryCode: string): string {
  try {
    const displayNames = new Intl.DisplayNames(['en'], { type: 'region' });
    return displayNames.of(countryCode.toUpperCase()) || countryCode;
  } catch {
    return countryCode;
  }
}

export function getCurrencySymbol(currencyCode: string): string {
  try {
    const parts = new Intl.NumberFormat(undefined, {
      style: 'currency',
      currency: currencyCode,
      currencyDisplay: 'narrowSymbol',
    }).formatToParts(0);
    const sym = parts.find((p) => p.type === 'currency')?.value;
    return sym || currencyCode;
  } catch {
    try {
      const parts = new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: currencyCode,
      }).formatToParts(0);
      return parts.find((p) => p.type === 'currency')?.value || currencyCode;
    } catch {
      return currencyCode;
    }
  }
}

export function getCurrencyDecimals(currencyCode: string): number {
  try {
    const opts = new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currencyCode,
    }).resolvedOptions();
    return opts.maximumFractionDigits ?? 2;
  } catch {
    return 2;
  }
}

export function formatCurrency(amount: number, currencyCode: string): string {
  const safeValue = Number.isFinite(amount) ? amount : 0;
  try {
    return new Intl.NumberFormat(undefined, {
      style: 'currency',
      currency: currencyCode,
      currencyDisplay: 'narrowSymbol',
    }).format(safeValue);
  } catch {
    try {
      return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: currencyCode,
      }).format(safeValue);
    } catch {
      return `${currencyCode} ${safeValue.toFixed(2)}`;
    }
  }
}

export function getCurrencyOptions(extraCode?: string): CurrencyOption[] {
  const codes = new Set(MAJOR_CURRENCY_CODES);
  if (extraCode) codes.add(extraCode.toUpperCase());
  return Array.from(codes)
    .map((code) => ({
      code,
      name: getCurrencyName(code),
      symbol: getCurrencySymbol(code),
    }))
    .sort((a, b) => a.code.localeCompare(b.code));
}

function getCountryFromLocale(): string | null {
  const candidates = Array.from(
    new Set([...(navigator.languages || []), navigator.language].filter(Boolean))
  );
  for (const locale of candidates) {
    try {
      const parsed = new Intl.Locale(locale);
      if (parsed.region && COUNTRY_TO_CURRENCY[parsed.region.toUpperCase()]) {
        return parsed.region.toUpperCase();
      }
    } catch {
      const match = locale.match(/[-_]([A-Za-z]{2})\b/);
      if (match && COUNTRY_TO_CURRENCY[match[1].toUpperCase()]) {
        return match[1].toUpperCase();
      }
    }
  }
  return null;
}

export function detectLocalFallbackLocation(): LocationCurrencyState {
  const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
  const tzCountry = TIMEZONE_TO_COUNTRY[timezone] || null;
  const localeCountry = getCountryFromLocale();

  const countryCode = tzCountry || localeCountry || 'US';
  const currencyCode = COUNTRY_TO_CURRENCY[countryCode] || 'USD';

  const cityFromTz = timezone.includes('/')
    ? timezone.split('/').pop()?.replace(/_/g, ' ')
    : undefined;

  return {
    currencyCode,
    countryCode,
    countryName: getCountryName(countryCode),
    city: cityFromTz,
    detectionSource: 'timezone',
    timezone,
  };
}

async function fetchWithTimeout(url: string, timeoutMs = 3500): Promise<Response> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { signal: controller.signal });
  } finally {
    window.clearTimeout(timer);
  }
}

export async function detectIpLocation(): Promise<LocationCurrencyState | null> {
  const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';

  // Primary IP geolocation lookup (no API key, CORS enabled, HTTPS)
  try {
    const res = await fetchWithTimeout('https://ipwho.is/', 3500);
    if (res.ok) {
      const data = await res.json();
      if (data && data.success !== false && data.country_code) {
        const countryCode = String(data.country_code).toUpperCase();
        const apiCurrency = data.currency?.code ? String(data.currency.code).toUpperCase() : null;
        const currencyCode = apiCurrency || COUNTRY_TO_CURRENCY[countryCode] || 'USD';
        return {
          currencyCode,
          countryCode,
          countryName: data.country || getCountryName(countryCode),
          city: data.city || undefined,
          region: data.region || undefined,
          detectionSource: 'ip',
          timezone: data.timezone?.id || timezone,
        };
      }
    }
  } catch {
    // Fallback to secondary IP geo endpoint
  }

  try {
    const res = await fetchWithTimeout('https://get.geojs.io/v1/ip/geo.json', 3500);
    if (res.ok) {
      const data = await res.json();
      if (data && data.country_code) {
        const countryCode = String(data.country_code).toUpperCase();
        const currencyCode = COUNTRY_TO_CURRENCY[countryCode] || 'USD';
        return {
          currencyCode,
          countryCode,
          countryName: data.country || getCountryName(countryCode),
          city: data.city || undefined,
          region: data.region || undefined,
          detectionSource: 'ip',
          timezone: data.timezone || timezone,
        };
      }
    }
  } catch {
    // Ignore network failures and rely on local timezone/locale detection
  }

  return null;
}

export async function detectGpsLocation(): Promise<LocationCurrencyState> {
  if (!('geolocation' in navigator)) {
    throw new Error('Browser geolocation is not supported on this device.');
  }

  const position = await new Promise<GeolocationPosition>((resolve, reject) => {
    navigator.geolocation.getCurrentPosition(resolve, reject, {
      enableHighAccuracy: false,
      timeout: 8000,
      maximumAge: 300000,
    });
  });

  const { latitude, longitude } = position.coords;
  const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';

  const res = await fetchWithTimeout(
    `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${encodeURIComponent(
      latitude
    )}&longitude=${encodeURIComponent(longitude)}&localityLanguage=en`,
    5000
  );

  if (!res.ok) {
    throw new Error('Could not resolve country from GPS coordinates.');
  }

  const data = await res.json();
  const countryCode = String(data.countryCode || '').toUpperCase();
  if (!countryCode) {
    throw new Error('Unable to determine country from your coordinates.');
  }

  const currencyCode = COUNTRY_TO_CURRENCY[countryCode] || 'USD';
  return {
    currencyCode,
    countryCode,
    countryName: data.countryName || getCountryName(countryCode),
    city: data.city || data.locality || undefined,
    region: data.principalSubdivision || undefined,
    detectionSource: 'gps',
    timezone,
  };
}
