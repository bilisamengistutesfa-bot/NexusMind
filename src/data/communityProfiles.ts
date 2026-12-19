import { User } from '../types';

export interface CommunityPersona {
  id: string;
  name: string;
  username: string;
  email: string;
  avatar: string;
  reputation: number;
  bio: string;
  location: string;
  work: string;
  expertise: string[];
  interests: string[];
  streak: number;
}

interface CultureCluster {
  weight: number;
  firstNames: string[];
  lastNames: string[];
  locations: string[];
}

const CULTURE_CLUSTERS: CultureCluster[] = [
  {
    weight: 30,
    firstNames: [
      'Dawit', 'Tigist', 'Bereket', 'Meron', 'Yonas', 'Selamawit', 'Abebe', 'Kidist',
      'Nahom', 'Rahel', 'Biniyam', 'Mekdes', 'Eyob', 'Bethlehem', 'Natnael', 'Hanna',
      'Robel', 'Rediet', 'Chala', 'Chaltu', 'Tolossa', 'Bontu', 'Biruk', 'Ayantu',
      'Henok', 'Hiwot', 'Tewodros', 'Mahlet', 'Fikadu', 'Feven', 'Samuel', 'Eden',
      'Mikias', 'Tsion', 'Kirubel', 'Lulit', 'Amanuel', 'Sosina', 'Yared', 'kalkidan'
    ],
    lastNames: [
      'Bekele', 'Alemu', 'Tadesse', 'Haile', 'Girma', 'Tesfaye', 'Kebede', 'Mekonnen',
      'Desta', 'Worku', 'Gemechu', 'Bulti', 'Assefa', 'Mengistu', 'Fekadu', 'Lemma',
      'Getachew', 'Kassahun', 'Hailu', 'Gebremedhin', 'Negash', 'Abera', 'Demissie',
      'Seyoum', 'Mulatu', 'Wolde', 'Zerihun', 'Shiferaw', 'Tilahun', 'Belay'
    ],
    locations: [
      'Addis Ababa, Ethiopia', 'Addis Ababa, Ethiopia', 'Addis Ababa, Ethiopia',
      'Adama, Ethiopia', 'Hawassa, Ethiopia', 'Bahir Dar, Ethiopia',
      'Dire Dawa, Ethiopia', 'Mekelle, Ethiopia', 'Gondar, Ethiopia',
      'Washington, DC', 'London, UK', 'Toronto, Canada'
    ]
  },
  {
    weight: 22,
    firstNames: [
      'Omar', 'Fatima', 'Tariq', 'Layla', 'Youssef', 'Mariam', 'Karim', 'Nadia',
      'Hamza', 'Salma', 'Zaid', 'Noor', 'Khalid', 'Yasmin', 'Ibrahim', 'Huda',
      'Rami', 'Rania', 'Fadi', 'Amira', 'Bilal', 'Zainab', 'Sami', 'Lina',
      'Nasser', 'Dalia', 'Walid', 'Reem', 'Adel', 'Mona'
    ],
    lastNames: [
      'Al-Mansoor', 'Al-Harbi', 'Haddad', 'Benali', 'Al-Qasimi', 'Nassar', 'Khoury',
      'El-Masri', 'Darwish', 'Al-Otaibi', 'Al-Hashimi', 'Mansour', 'Farouk', 'Zaki',
      'Barakat', 'Suleiman', 'Sabbagh', 'Al-Rashid', 'Al-Zahrani', 'Tawfik'
    ],
    locations: [
      'Dubai, UAE', 'Riyadh, Saudi Arabia', 'Cairo, Egypt', 'Amman, Jordan',
      'Casablanca, Morocco', 'Doha, Qatar', 'Beirut, Lebanon', 'Muscat, Oman',
      'Alexandria, Egypt', 'Abu Dhabi, UAE'
    ]
  },
  {
    weight: 14,
    firstNames: [
      'Chinedu', 'Amara', 'Kwame', 'Wanjiku', 'Kofi', 'Amina', 'Tunde', 'Zuri',
      'Jabari', 'Kamau', 'Adebayo', 'Nia', 'Sekou', 'Fatou', 'Tendai', 'Thabo'
    ],
    lastNames: [
      'Okafor', 'Nwosu', 'Mensah', 'Boateng', 'Adeyemi', 'Otieno', 'Mwangi',
      'Diallo', 'Ndiaye', 'Kamara', 'Mbeki', 'Ndlovu', 'Banda', 'Kone'
    ],
    locations: [
      'Nairobi, Kenya', 'Lagos, Nigeria', 'Accra, Ghana', 'Kigali, Rwanda',
      'Johannesburg, South Africa', 'Kampala, Uganda', 'Dakar, Senegal'
    ]
  },
  {
    weight: 16,
    firstNames: [
      'Priya', 'Rohan', 'Arjun', 'Ananya', 'Vikram', 'Neha', 'Mei-Ling', 'Kenji',
      'Ji-hoon', 'Min-ji', 'Haruto', 'Linh', 'Siti', 'Budi', 'Kavita', 'Dev'
    ],
    lastNames: [
      'Nair', 'Kulkarni', 'Patel', 'Sharma', 'Rao', 'Zhou', 'Takahashi', 'Park',
      'Kim', 'Tran', 'Santoso', 'Wijaya', 'Tanaka', 'Chen', 'Gupta', 'Verma'
    ],
    locations: [
      'Bengaluru, India', 'Singapore', 'Tokyo, Japan', 'Seoul, South Korea',
      'Jakarta, Indonesia', 'Ho Chi Minh City, Vietnam', 'Mumbai, India', 'Kuala Lumpur, Malaysia'
    ]
  },
  {
    weight: 18,
    firstNames: [
      'Mateo', 'Sofia', 'Lucas', 'Camila', 'Elena', 'Henrik', 'Claire', 'Liam',
      'Giulia', 'Tomasz', 'Anna', 'Daniel', 'Rachel', 'Noah', 'Clara', 'Gabriel'
    ],
    lastNames: [
      'Morales', 'Castillo', 'Ferreira', 'Popescu', 'Lindqvist', 'Dubois', 'Conti',
      'Nowak', 'OConnor', 'Silva', 'Moreau', 'Rossi', 'Bergstrom', 'Kowalski'
    ],
    locations: [
      'London, UK', 'Berlin, Germany', 'Toronto, Canada', 'Austin, USA',
      'Sao Paulo, Brazil', 'Bogota, Colombia', 'Stockholm, Sweden', 'Paris, France',
      'Dublin, Ireland', 'Chicago, USA'
    ]
  }
];

const WORK_ROLES = [
  'Operations Lead at a regional logistics company',
  'Full-stack developer (TypeScript & Postgres)',
  'Small business owner — retail & wholesale',
  'Product designer working on mobile fintech',
  'Independent accounting & tax consultant',
  'Supply chain coordinator',
  'Clinical pharmacist & community health educator',
  'High school STEM teacher',
  'Agritech field specialist',
  'UX researcher & content strategist',
  'Civil engineer managing site contractors',
  'E-commerce store founder',
  'Data analyst in telecoms',
  'Freelance video editor & storyteller',
  'HR & remote team coordinator',
  'Coffee exporter & quality grader',
  'Cloud infrastructure engineer',
  'University lecturer & thesis advisor',
  'Solar microgrid project manager',
  'Physical therapist & mobility coach'
];

const BIO_SNIPPETS = [
  'Mostly here to swap practical workflows that actually survive real budgets.',
  'Building small, resilient systems for teams without huge budgets.',
  'Always learning from people who have already shipped or solved it.',
  'Trying to balance steady growth with a sustainable daily routine.',
  'Happy to share notes on operations, hiring, and day-to-day execution.',
  'Interested in local business realities, clear thinking, and honest feedback.',
  'Debugging work, life, and side projects one week at a time.',
  'Documenting lessons learned from scaling small teams from scratch.',
  'Looking for grounded perspectives from practitioners around the world.',
  'Focused on practical habits, better tools, and meaningful collaboration.'
];

const EXPERTISE_POOLS = [
  ['Business', 'Operations', 'Strategy'],
  ['Technology', 'Software Development', 'Data'],
  ['Money & Finance', 'Accounting', 'Cash Flow'],
  ['Career', 'Leadership', 'Remote Work'],
  ['Health & Wellness', 'Habits', 'Productivity'],
  ['Education', 'Teaching', 'Research'],
  ['Creativity', 'Design', 'Storytelling'],
  ['Lifestyle', 'Minimalism', 'Time Management'],
  ['Science', 'Engineering', 'Analytics'],
  ['Relationships', 'Communication', 'Community']
];

const AVATAR_PALETTES: Array<[string, string]> = [
  ['#1E3A8A', '#3B82F6'],
  ['#065F46', '#10B981'],
  ['#7C2D12', '#F97316'],
  ['#581C87', '#A855F7'],
  ['#9F1239', '#FB7185'],
  ['#0F766E', '#2DD4BF'],
  ['#3730A3', '#6366F1'],
  ['#854D0E', '#EAB308'],
  ['#1E293B', '#64748B'],
  ['#831843', '#EC4899'],
  ['#155E75', '#06B6D4'],
  ['#3F6212', '#84CC16']
];

export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function capitalizeName(raw: string): string {
  return raw.charAt(0).toUpperCase() + raw.slice(1);
}

export function createAvatarDataUri(name: string, index: number): string {
  const parts = name.trim().split(/\s+/);
  const initials = ((parts[0]?.[0] || 'N') + (parts[1]?.[0] || '')).toUpperCase();
  const [startColor, endColor] = AVATAR_PALETTES[index % AVATAR_PALETTES.length];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" viewBox="0 0 120 120"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${startColor}"/><stop offset="100%" stop-color="${endColor}"/></linearGradient></defs><rect width="120" height="120" rx="60" fill="url(#g)"/><circle cx="60" cy="60" r="54" fill="none" stroke="rgba(255,255,255,0.2)" stroke-width="2"/><text x="60" y="62" dominant-baseline="central" text-anchor="middle" fill="#ffffff" font-family="system-ui,-apple-system,Segoe UI,Roboto,sans-serif" font-size="42" font-weight="700" letter-spacing="1">${initials}</text></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

function pickCluster(rand: () => number): CultureCluster {
  const total = CULTURE_CLUSTERS.reduce((sum, c) => sum + c.weight, 0);
  let target = rand() * total;
  for (const cluster of CULTURE_CLUSTERS) {
    target -= cluster.weight;
    if (target <= 0) return cluster;
  }
  return CULTURE_CLUSTERS[0];
}

function buildCommunityPersonas(count: number): CommunityPersona[] {
  const personas: CommunityPersona[] = [];
  const usedUsernames = new Set<string>();

  for (let i = 0; i < count; i++) {
    const rand = mulberry32(9102026 + i * 7919);
    const cluster = pickCluster(rand);
    const first = capitalizeName(cluster.firstNames[Math.floor(rand() * cluster.firstNames.length)]);
    const last = capitalizeName(cluster.lastNames[Math.floor(rand() * cluster.lastNames.length)]);
    const name = `${first} ${last}`;

    const cleanFirst = first.toLowerCase().replace(/[^a-z]/g, '');
    const cleanLast = last.toLowerCase().replace(/[^a-z]/g, '');
    const separator = rand() > 0.5 ? '.' : '_';
    let username = `${cleanFirst}${separator}${cleanLast}`;
    if (usedUsernames.has(username)) {
      username = `${cleanFirst}${cleanLast.slice(0, 3)}${10 + (i % 89)}`;
    }
    usedUsernames.add(username);

    const location = cluster.locations[Math.floor(rand() * cluster.locations.length)];
    const work = WORK_ROLES[Math.floor(rand() * WORK_ROLES.length)];
    const bio = BIO_SNIPPETS[Math.floor(rand() * BIO_SNIPPETS.length)];
    const expertise = EXPERTISE_POOLS[Math.floor(rand() * EXPERTISE_POOLS.length)];
    const reputation = Math.floor(85 + rand() * 4800);
    const streak = Math.floor(1 + rand() * 48);

    personas.push({
      id: `nm-user-${String(i + 1).padStart(4, '0')}`,
      name,
      username,
      email: `${username}@community.nexusmind.app`,
      avatar: createAvatarDataUri(name, i),
      reputation,
      bio,
      location,
      work,
      expertise,
      interests: expertise.map((e) => e.toLowerCase().replace(/[^a-z0-9]+/g, '-')),
      streak
    });
  }

  return personas;
}

export const COMMUNITY_PERSONAS: CommunityPersona[] = buildCommunityPersonas(650);

const PERSONA_BY_ID = new Map<string, CommunityPersona>(
  COMMUNITY_PERSONAS.map((persona) => [persona.id, persona])
);

export function getCommunityPersonaById(userId: string): CommunityPersona | undefined {
  return PERSONA_BY_ID.get(userId);
}

export function personaToUser(persona: CommunityPersona): User {
  return {
    id: persona.id,
    name: persona.name,
    username: persona.username,
    email: persona.email,
    avatar: persona.avatar,
    reputation: persona.reputation,
    bio: persona.bio,
    location: persona.location,
    work: persona.work,
    expertise: persona.expertise,
    interests: persona.interests,
    streak: persona.streak,
    longestStreak: persona.streak + 5,
    onboardingComplete: true
  };
}
