import type { RawConnection } from './csv'

/**
 * A small, plausible sample network so the app can be felt before any
 * real CSV is uploaded. Two sets: "mine" (direct) and "parent" (introduced).
 */

const FIRST = ['Ava', 'Ben', 'Carla', 'Diego', 'Elena', 'Farid', 'Grace', 'Hiro', 'Iris', 'Jonah', 'Kira', 'Liam', 'Maya', 'Noah', 'Priya', 'Quinn', 'Rosa', 'Sam', 'Tara', 'Victor', 'Wren', 'Yusuf', 'Zoe', 'Omar', 'Nina', 'Marcus', 'Leila', 'Theo', 'Sofia', 'Derek']
const LAST = ['Alvarez', 'Bennett', 'Chen', 'Dubois', 'Eriksen', 'Feld', 'Garcia', 'Huang', 'Ito', 'Jones', 'Kaplan', 'Levin', 'Moreau', 'Nakamura', 'Okafor', 'Park', 'Quist', 'Rivera', 'Silva', 'Tanaka', 'Ueda', 'Vargas', 'Weiss', 'Xu', 'Young', 'Zhang', 'Osei', 'Petrov', 'Rahman', 'Stein']

const MINE: Array<[string, string]> = [
  ['Product Manager', 'Figma'], ['Software Engineer', 'Stripe'], ['Senior Designer', 'Airbnb'],
  ['Data Scientist', 'Spotify'], ['Growth Marketing Manager', 'Notion'], ['UX Researcher', 'Google'],
  ['Engineering Manager', 'Shopify'], ['Product Designer', 'Duolingo'], ['Content Strategist', 'Substack'],
  ['Founder & CEO', 'Seedling Labs'], ['Operations Lead', 'Sweetgreen'], ['Community Manager', 'On Deck'],
  ['Software Engineer', 'Anthropic'], ['Associate Product Manager', 'LinkedIn'], ['Brand Designer', 'Glossier'],
  ['Teacher', 'KIPP Public Schools'], ['Program Coordinator', 'Teach For America'], ['Analyst', 'McKinsey & Company'],
  ['Junior Analyst', 'Goldman Sachs'], ['Marketing Associate', 'Patagonia'], ['Editor', 'Vox Media'],
  ['Freelance Writer', ''], ['Graduate Student', 'Stanford University'], ['Research Assistant', 'MIT Media Lab'],
  ['Product Marketing Manager', 'Canva'], ['Customer Success Manager', 'Slack'], ['Video Producer', 'A24'],
  ['Software Engineer', 'Duolingo'], ['Chief of Staff', 'Oscar Health'], ['Sustainability Analyst', 'Patagonia'],
  ['Founder', 'Marigold Coffee'], ['Data Analyst', 'The New York Times'], ['Product Manager', 'Khan Academy'],
  ['Recruiter', 'Sequoia Capital'], ['Social Media Manager', 'Nike'], ['UX Designer', 'IDEO'],
  ['Policy Analyst', 'City of Oakland'], ['Nurse Practitioner', 'Kaiser Permanente'], ['Event Producer', 'Pop-Up Magazine'],
  ['Software Engineer', 'Coursera'],
]

const PARENT: Array<[string, string]> = [
  ['Chief Medical Officer', 'Cleveland Clinic'], ['Partner', 'Bain & Company'], ['VP of Engineering', 'Salesforce'],
  ['Managing Director', 'Morgan Stanley'], ['Professor of Economics', 'Columbia University'],
  ['Executive Director', 'Gates Foundation'], ['Partner', 'Latham & Watkins'], ['CFO', 'Unilever'],
  ['Head of Cardiology', 'Mayo Clinic'], ['Superintendent', 'Palo Alto Unified School District'],
  ['VP of Product', 'Adobe'], ['Senior Editor', 'The Washington Post'], ['General Partner', 'Andreessen Horowitz'],
  ['Director of Development', 'American Red Cross'], ['Principal', 'BCG'], ['Chief People Officer', 'Target'],
  ['Dean of Admissions', 'Yale University'], ['Founder & President', 'Bright Futures Nonprofit'],
  ['Portfolio Manager', 'Fidelity Investments'], ['VP of Marketing', 'PepsiCo'],
  ['Attorney', 'Wilson Sonsini'], ['Physician', 'UCSF Medical Center'], ['Director of Research', 'Pfizer'],
  ['City Council Member', 'City of Berkeley'], ['Documentary Producer', 'NPR'],
  ['SVP of Operations', 'Marriott International'], ['Chief Sustainability Officer', 'Nike'],
  ['Professor of Computer Science', 'Stanford University'], ['Executive Recruiter', 'Spencer Stuart'],
  ['Managing Partner', 'Acumen Fund'], ['VP of Clinical Affairs', 'Moderna'], ['Head of School', 'The Nueva School'],
  ['Director', 'World Bank'], ['Gallery Owner', 'Hauser & Wirth'], ['Chief Digital Officer', 'Condé Nast'],
]

function build(list: Array<[string, string]>, offset: number): RawConnection[] {
  return list.map(([position, company], i) => {
    const f = FIRST[(i * 7 + offset) % FIRST.length]
    const l = LAST[(i * 11 + offset * 3) % LAST.length]
    return {
      firstName: f,
      lastName: l,
      company: company || undefined,
      position,
      url: `linkedin.com/in/${f.toLowerCase()}-${l.toLowerCase()}-${(i + offset) % 97}`,
      connectedOn: `0${(i % 9) + 1} Mar 2024`,
    }
  })
}

export const SAMPLE_MINE: RawConnection[] = build(MINE, 1)
export const SAMPLE_PARENT: RawConnection[] = build(PARENT, 2)
