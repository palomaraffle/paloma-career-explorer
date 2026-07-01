import type { Seniority } from '../types'

/* ------------------------------------------------------------------ */
/* Industries — 8 named clusters + Other (palette-validated colors).   */
/* ------------------------------------------------------------------ */

export const INDUSTRIES = [
  'Technology',
  'Health & Life Sciences',
  'Consumer & Commerce',
  'Public & Social Impact',
  'Finance & Investing',
  'Consulting & Law',
  'Media & Creative',
  'Education & Research',
  'Other',
] as const

export type Industry = (typeof INDUSTRIES)[number]

export const INDUSTRY_COLORS: Record<string, string> = {
  Technology: '#2a78d6',
  'Health & Life Sciences': '#1baf7a',
  'Consumer & Commerce': '#eda100',
  'Public & Social Impact': '#008300',
  'Finance & Investing': '#4a3aa7',
  'Consulting & Law': '#e34948',
  'Media & Creative': '#e87ba4',
  'Education & Research': '#eb6834',
  Other: '#898781',
}

/** Known-company mapping. Lowercase substring match against company name. */
const COMPANY_MAP: Array<[string, Industry]> = [
  // Technology
  ['google', 'Technology'], ['alphabet', 'Technology'], ['meta', 'Technology'],
  ['facebook', 'Technology'], ['apple', 'Technology'], ['microsoft', 'Technology'],
  ['amazon', 'Technology'], ['aws', 'Technology'], ['netflix', 'Technology'],
  ['stripe', 'Technology'], ['airbnb', 'Technology'], ['uber', 'Technology'],
  ['lyft', 'Technology'], ['salesforce', 'Technology'], ['oracle', 'Technology'],
  ['ibm', 'Technology'], ['intel', 'Technology'], ['nvidia', 'Technology'],
  ['openai', 'Technology'], ['anthropic', 'Technology'], ['databricks', 'Technology'],
  ['snowflake', 'Technology'], ['palantir', 'Technology'], ['dropbox', 'Technology'],
  ['slack', 'Technology'], ['atlassian', 'Technology'], ['shopify', 'Technology'],
  ['square', 'Technology'], ['block', 'Technology'], ['twilio', 'Technology'],
  ['linkedin', 'Technology'], ['pinterest', 'Technology'], ['spotify', 'Technology'],
  ['adobe', 'Technology'], ['figma', 'Technology'], ['notion', 'Technology'],
  ['cisco', 'Technology'], ['dell', 'Technology'], ['vmware', 'Technology'],
  // Finance & Investing
  ['goldman', 'Finance & Investing'], ['morgan stanley', 'Finance & Investing'],
  ['jpmorgan', 'Finance & Investing'], ['j.p. morgan', 'Finance & Investing'],
  ['bank of america', 'Finance & Investing'], ['citi', 'Finance & Investing'],
  ['wells fargo', 'Finance & Investing'], ['blackrock', 'Finance & Investing'],
  ['blackstone', 'Finance & Investing'], ['kkr', 'Finance & Investing'],
  ['sequoia', 'Finance & Investing'], ['andreessen', 'Finance & Investing'],
  ['a16z', 'Finance & Investing'], ['fidelity', 'Finance & Investing'],
  ['vanguard', 'Finance & Investing'], ['bridgewater', 'Finance & Investing'],
  ['citadel', 'Finance & Investing'], ['two sigma', 'Finance & Investing'],
  ['visa', 'Finance & Investing'], ['mastercard', 'Finance & Investing'],
  ['amex', 'Finance & Investing'], ['american express', 'Finance & Investing'],
  // Health
  ['pfizer', 'Health & Life Sciences'], ['moderna', 'Health & Life Sciences'],
  ['johnson & johnson', 'Health & Life Sciences'], ['genentech', 'Health & Life Sciences'],
  ['kaiser', 'Health & Life Sciences'], ['unitedhealth', 'Health & Life Sciences'],
  ['cvs', 'Health & Life Sciences'], ['mayo clinic', 'Health & Life Sciences'],
  ['cleveland clinic', 'Health & Life Sciences'], ['novartis', 'Health & Life Sciences'],
  ['merck', 'Health & Life Sciences'], ['abbott', 'Health & Life Sciences'],
  ['medtronic', 'Health & Life Sciences'], ['oscar health', 'Health & Life Sciences'],
  // Consulting & Law
  ['mckinsey', 'Consulting & Law'], ['bain', 'Consulting & Law'],
  ['boston consulting', 'Consulting & Law'], ['bcg', 'Consulting & Law'],
  ['deloitte', 'Consulting & Law'], ['accenture', 'Consulting & Law'],
  ['pwc', 'Consulting & Law'], ['kpmg', 'Consulting & Law'],
  ['ernst & young', 'Consulting & Law'], ['ey', 'Consulting & Law'],
  ['skadden', 'Consulting & Law'], ['latham', 'Consulting & Law'],
  ['wilson sonsini', 'Consulting & Law'], ['cooley', 'Consulting & Law'],
  // Media & Creative
  ['new york times', 'Media & Creative'], ['washington post', 'Media & Creative'],
  ['disney', 'Media & Creative'], ['warner', 'Media & Creative'],
  ['nbc', 'Media & Creative'], ['cnn', 'Media & Creative'],
  ['conde nast', 'Media & Creative'], ['vox', 'Media & Creative'],
  ['npr', 'Media & Creative'], ['a24', 'Media & Creative'],
  ['ideo', 'Media & Creative'], ['pentagram', 'Media & Creative'],
  // Consumer & Commerce
  ['nike', 'Consumer & Commerce'], ['patagonia', 'Consumer & Commerce'],
  ['target', 'Consumer & Commerce'], ['walmart', 'Consumer & Commerce'],
  ['costco', 'Consumer & Commerce'], ['starbucks', 'Consumer & Commerce'],
  ['unilever', 'Consumer & Commerce'], ['procter', 'Consumer & Commerce'],
  ['pepsico', 'Consumer & Commerce'], ['coca-cola', 'Consumer & Commerce'],
  ["trader joe", 'Consumer & Commerce'], ['whole foods', 'Consumer & Commerce'],
  ['glossier', 'Consumer & Commerce'], ['warby parker', 'Consumer & Commerce'],
  // Education & Research
  ['stanford', 'Education & Research'], ['harvard', 'Education & Research'],
  ['mit', 'Education & Research'], ['berkeley', 'Education & Research'],
  ['columbia', 'Education & Research'], ['yale', 'Education & Research'],
  ['princeton', 'Education & Research'], ['nyu', 'Education & Research'],
  ['khan academy', 'Education & Research'], ['coursera', 'Education & Research'],
  ['duolingo', 'Education & Research'],
  // Public & Social Impact
  ['united nations', 'Public & Social Impact'], ['world bank', 'Public & Social Impact'],
  ['gates foundation', 'Public & Social Impact'], ['acumen', 'Public & Social Impact'],
  ['teach for america', 'Public & Social Impact'], ['red cross', 'Public & Social Impact'],
  ['city of ', 'Public & Social Impact'], ['state of ', 'Public & Social Impact'],
  ['peace corps', 'Public & Social Impact'],
]

/** Keyword rules on the company name, applied after the known-company map. */
const COMPANY_KEYWORDS: Array<[RegExp, Industry]> = [
  [/\b(bank|capital|invest|equity|ventures?|vc|fund|asset|wealth|financial|fintech|insurance)\b/i, 'Finance & Investing'],
  [/\b(health|hospital|medical|clinic|pharma|biotech|bio|therapeutics|care|dental|wellness)\b/i, 'Health & Life Sciences'],
  [/\b(university|college|school|academy|education|edtech|institute|research|lab|laboratory)\b/i, 'Education & Research'],
  [/\b(law|legal|llp|consult|advisory|partners)\b/i, 'Consulting & Law'],
  [/\b(media|news|press|studio|film|entertainment|music|records|publishing|magazine|creative|agency|design)\b/i, 'Media & Creative'],
  [/\b(nonprofit|non-profit|foundation|charity|ngo|government|federal|council|coalition|civic)\b/i, 'Public & Social Impact'],
  [/\b(software|tech|digital|data|cloud|cyber|robotics|systems|platform|app|labs)\b/i, 'Technology'],
  [/\b(retail|brand|foods?|beverage|restaurant|hospitality|hotel|fashion|apparel|consumer|goods|grocery)\b/i, 'Consumer & Commerce'],
]

/** Title keywords, weakest signal, applied last. */
const TITLE_INDUSTRY: Array<[RegExp, Industry]> = [
  [/\b(engineer|developer|software|product manager|data scientist|cto)\b/i, 'Technology'],
  [/\b(physician|doctor|nurse|md|clinician|therapist|surgeon)\b/i, 'Health & Life Sciences'],
  [/\b(professor|teacher|researcher|postdoc|dean|lecturer)\b/i, 'Education & Research'],
  [/\b(attorney|lawyer|counsel|paralegal)\b/i, 'Consulting & Law'],
  [/\b(journalist|editor|writer|producer|filmmaker|designer|artist)\b/i, 'Media & Creative'],
  [/\b(investor|portfolio manager|trader|banker|analyst.*equity)\b/i, 'Finance & Investing'],
]

export function inferIndustry(company?: string, position?: string): Industry {
  const c = (company ?? '').toLowerCase()
  if (c) {
    for (const [needle, ind] of COMPANY_MAP) {
      if (c.includes(needle)) return ind
    }
    for (const [re, ind] of COMPANY_KEYWORDS) {
      if (re.test(c)) return ind
    }
  }
  const p = position ?? ''
  for (const [re, ind] of TITLE_INDUSTRY) {
    if (re.test(p)) return ind
  }
  return 'Other'
}

/* ------------------------------------------------------------------ */
/* Functions                                                           */
/* ------------------------------------------------------------------ */

export const FUNCTIONS = [
  'Founder & Leadership',
  'Investing',
  'Engineering',
  'Data & Research',
  'Product',
  'Design',
  'Marketing & Comms',
  'Sales & Partnerships',
  'Operations',
  'Finance',
  'People & Talent',
  'Legal',
  'Clinical & Science',
  'Education',
  'Other',
] as const

const FUNCTION_RULES: Array<[RegExp, string]> = [
  [/\b(founder|co-founder|ceo|chief executive|owner|president)\b/i, 'Founder & Leadership'],
  [/\b(investor|venture|principal.*(capital|ventures)|portfolio manager|angel|gp|general partner|lp)\b/i, 'Investing'],
  [/\b(recruit|talent|people ops|human resources|hr\b|chief people)\b/i, 'People & Talent'],
  [/\b(attorney|lawyer|counsel|legal|compliance)\b/i, 'Legal'],
  [/\b(physician|doctor|nurse|clinician|scientist|biologist|chemist|md\b|phd.*research|clinical)\b/i, 'Clinical & Science'],
  [/\b(professor|teacher|educator|instructor|principal\b.*school|dean|tutor|curriculum)\b/i, 'Education'],
  [/\b(data (scientist|analyst|engineer)|machine learning|ml\b|ai\b|analytics|research(er)?)\b/i, 'Data & Research'],
  [/\b(software|engineer|developer|devops|sre|architect|programmer|cto|technical lead)\b/i, 'Engineering'],
  [/\b(product manager|product lead|head of product|cpo|product owner|program manager)\b/i, 'Product'],
  [/\b(design|ux|ui\b|creative director|art director|illustrator)\b/i, 'Design'],
  [/\b(marketing|brand|communications|comms|content|social media|growth|pr\b|seo)\b/i, 'Marketing & Comms'],
  [/\b(sales|account (executive|manager)|business development|partnerships|bd\b|customer success)\b/i, 'Sales & Partnerships'],
  [/\b(cfo|finance|accounting|controller|treasurer|fp&a)\b/i, 'Finance'],
  [/\b(operations|ops\b|chief of staff|supply chain|logistics|project manager|coo|office manager|admin)\b/i, 'Operations'],
]

export function inferFunction(position?: string): string {
  const p = position ?? ''
  for (const [re, fn] of FUNCTION_RULES) {
    if (re.test(p)) return fn
  }
  return 'Other'
}

/* ------------------------------------------------------------------ */
/* Seniority                                                           */
/* ------------------------------------------------------------------ */

export function inferSeniority(position?: string): Seniority {
  const p = (position ?? '').toLowerCase()
  if (!p) return 'mid'
  if (
    /\b(founder|co-founder|ceo|cto|coo|cfo|cpo|cmo|chief|president|evp|svp|vp|vice president|partner|managing director|executive director|head of|director|owner|dean)\b/.test(p)
  ) {
    return 'exec'
  }
  if (/\b(senior|staff|lead|principal|professor|sr\.?)\b/.test(p)) return 'senior'
  if (/\b(intern|junior|assistant|associate|analyst|coordinator|student|fellow|trainee|jr\.?)\b/.test(p)) {
    return 'early'
  }
  return 'mid'
}

/** Functions that tend to connect otherwise-separate worlds. */
export const CONNECTIVE_FUNCTIONS = new Set([
  'Investing',
  'People & Talent',
  'Sales & Partnerships',
  'Founder & Leadership',
])
