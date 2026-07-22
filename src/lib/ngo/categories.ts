export type NgoCategory =
  | 'animal-welfare'
  | 'street-animals'
  | 'wildlife'
  | 'old-age-home'
  | 'child-care'
  | 'education'
  | 'health'
  | 'environment'
  | 'other';

/** Tailwind utility classes that theme a category across the site — dashboards,
 *  the per-NGO public homepage, and anywhere else content should visually adapt. */
export interface CategoryTheme {
  gradientFrom: string; // e.g. 'from-emerald-500'
  gradientTo: string; // e.g. 'to-emerald-600'
  softBg: string; // light tinted background, e.g. 'bg-emerald-50 dark:bg-emerald-500/10'
  accentText: string; // e.g. 'text-emerald-600 dark:text-emerald-400'
  accentBorder: string; // e.g. 'border-emerald-200 dark:border-emerald-500/30'
  glow: string; // box-shadow tint class, e.g. 'shadow-emerald-500/25'
  heroImage: string; // representative emoji used on themed hero sections
}

export interface CategoryFocusPoint {
  icon: string;
  title: string;
  desc: string;
}

export interface CategoryMeta {
  id: NgoCategory;
  label: string;
  icon: string;
  tagline: string;
  heroHeadline: string; // used on the per-NGO public homepage
  heroCopy: string; // used on the per-NGO public homepage
  beneficiaryLabel: string; // what the "records" in their dashboard are called
  panel: 'animals' | 'elders' | 'beneficiaries';
  theme: CategoryTheme;
  /** Content that makes each category's public homepage genuinely different,
   *  not just recolored — its own focus areas, gallery framing & CTA. */
  sectionTitle: string;
  sectionIntro: string;
  focusPoints: CategoryFocusPoint[];
  galleryLabel: string; // heading for the "recent activity" style strip
  galleryEmptyCopy: string; // shown when the NGO has no records yet
  ctaPrimaryLabel: string;
  ctaSecondaryLabel: string;
}

export const NGO_CATEGORIES: CategoryMeta[] = [
  {
    id: 'street-animals',
    label: 'Street Animals',
    icon: '🐕',
    tagline: 'Stray rescue, feeding drives & sterilization programs',
    heroHeadline: 'Caring for the animals who share our streets',
    heroCopy:
      'From feeding drives to rescue and sterilization, we work every day to make life safer and kinder for street dogs, cats, and cattle in our community.',
    beneficiaryLabel: 'Animals',
    panel: 'animals',
    theme: {
      gradientFrom: 'from-amber-500',
      gradientTo: 'to-orange-600',
      softBg: 'bg-amber-50 dark:bg-amber-500/10',
      accentText: 'text-amber-600 dark:text-amber-400',
      accentBorder: 'border-amber-200 dark:border-amber-500/30',
      glow: 'shadow-amber-500/25',
      heroImage: '🐕',
    },
    sectionTitle: 'How we help street animals',
    sectionIntro: 'Daily feeding, rescue, and sterilization work that keeps our streets safer for animals and people alike.',
    focusPoints: [
      { icon: '🍲', title: 'Daily Feeding Rounds', desc: 'Scheduled feeding routes for stray dogs, cats & cattle across the city.' },
      { icon: '🚑', title: 'Emergency Rescue', desc: 'A rapid-response team for injured or distressed street animals.' },
      { icon: '💉', title: 'Sterilization Drives', desc: 'ABC/ARV camps that humanely control the street animal population.' },
      { icon: '🏠', title: 'Foster & Adoption', desc: 'Connecting rescued animals with foster homes and permanent families.' },
    ],
    galleryLabel: 'Recently rescued',
    galleryEmptyCopy: 'No rescue records yet — check back soon.',
    ctaPrimaryLabel: 'Foster or Adopt',
    ctaSecondaryLabel: 'Report a Street Animal',
  },
  {
    id: 'wildlife',
    label: 'Wild Animals',
    icon: '🦁',
    tagline: 'Wildlife rescue, rehabilitation & conservation',
    heroHeadline: 'Protecting wildlife, one rescue at a time',
    heroCopy:
      'We rescue, rehabilitate, and release wild animals in distress, while working with local communities to reduce human-wildlife conflict and protect natural habitats.',
    beneficiaryLabel: 'Animals',
    panel: 'animals',
    theme: {
      gradientFrom: 'from-orange-500',
      gradientTo: 'to-amber-700',
      softBg: 'bg-orange-50 dark:bg-orange-500/10',
      accentText: 'text-orange-600 dark:text-orange-400',
      accentBorder: 'border-orange-200 dark:border-orange-500/30',
      glow: 'shadow-orange-500/25',
      heroImage: '🦁',
    },
    sectionTitle: 'Our wildlife conservation work',
    sectionIntro: 'Rescue, rehabilitation, and habitat protection for wild species that share our forests and fields.',
    focusPoints: [
      { icon: '🚨', title: 'Rescue & Rehabilitation', desc: 'Trained teams recover injured or displaced wild animals for treatment.' },
      { icon: '🌳', title: 'Habitat Protection', desc: 'Working to preserve natural habitats threatened by encroachment.' },
      { icon: '🤝', title: 'Human-Wildlife Conflict', desc: 'Community programs that reduce conflict and protect both sides.' },
      { icon: '🦅', title: 'Release Tracking', desc: 'Monitoring released animals to ensure a healthy return to the wild.' },
    ],
    galleryLabel: 'Recent rescues & releases',
    galleryEmptyCopy: 'No rescue records yet — check back soon.',
    ctaPrimaryLabel: 'Support a Rescue',
    ctaSecondaryLabel: 'Report Wildlife in Distress',
  },
  {
    id: 'animal-welfare',
    label: 'Animal Welfare',
    icon: '🐾',
    tagline: 'Shelters, rescues & animal care organizations',
    heroHeadline: 'A safe place for every animal in need',
    heroCopy:
      'We run shelters and rescue operations that give injured, abandoned, and vulnerable animals the medical care, food, and home they deserve.',
    beneficiaryLabel: 'Animals',
    panel: 'animals',
    theme: {
      gradientFrom: 'from-amber-500',
      gradientTo: 'to-yellow-600',
      softBg: 'bg-amber-50 dark:bg-amber-500/10',
      accentText: 'text-amber-600 dark:text-amber-400',
      accentBorder: 'border-amber-200 dark:border-amber-500/30',
      glow: 'shadow-amber-500/25',
      heroImage: '🐾',
    },
    sectionTitle: 'Inside our shelter',
    sectionIntro: 'Medical care, shelter, and rehoming for animals who have nowhere else to turn.',
    focusPoints: [
      { icon: '🏥', title: 'On-site Medical Care', desc: 'A resident vet team treats every animal that comes through our doors.' },
      { icon: '🛏️', title: 'Shelter & Housing', desc: 'Clean, safe kennels and enclosures for animals under our care.' },
      { icon: '🍖', title: 'Nutrition Programs', desc: 'Balanced daily meals suited to each animal\u2019s needs.' },
      { icon: '❤️', title: 'Rehoming', desc: 'Matching healthy, recovered animals with loving permanent homes.' },
    ],
    galleryLabel: 'Animals in our care',
    galleryEmptyCopy: 'No animal records yet — check back soon.',
    ctaPrimaryLabel: 'Adopt an Animal',
    ctaSecondaryLabel: 'Volunteer at the Shelter',
  },
  {
    id: 'old-age-home',
    label: 'Old Age Home',
    icon: '🏡',
    tagline: 'Elder care homes & senior citizen support',
    heroHeadline: 'Dignity, care & companionship for our elders',
    heroCopy:
      'Our homes give senior citizens a warm, safe place to live — with medical care, nourishing meals, and a community that treats them like family.',
    beneficiaryLabel: 'Residents',
    panel: 'elders',
    theme: {
      gradientFrom: 'from-sky-500',
      gradientTo: 'to-blue-700',
      softBg: 'bg-sky-50 dark:bg-sky-500/10',
      accentText: 'text-sky-600 dark:text-sky-400',
      accentBorder: 'border-sky-200 dark:border-sky-500/30',
      glow: 'shadow-sky-500/25',
      heroImage: '🏡',
    },
    sectionTitle: 'Daily life at our home',
    sectionIntro: 'A typical day balances medical care, nourishing meals, and real companionship for every resident.',
    focusPoints: [
      { icon: '🩺', title: 'Daily Health Checkups', desc: 'Routine monitoring and on-call medical attention for every resident.' },
      { icon: '🍽️', title: 'Nutritious Meals', desc: 'Three balanced, diet-appropriate meals served every day.' },
      { icon: '🎨', title: 'Recreation & Activities', desc: 'Games, music, and social events that keep residents engaged.' },
      { icon: '👨‍👩‍👧', title: 'Family Visits', desc: 'Open visiting hours so residents stay connected with loved ones.' },
    ],
    galleryLabel: 'Meet our residents',
    galleryEmptyCopy: 'No resident records yet — check back soon.',
    ctaPrimaryLabel: 'Sponsor a Resident',
    ctaSecondaryLabel: 'Plan a Visit',
  },
  {
    id: 'child-care',
    label: 'Child Care & Orphanage',
    icon: '🧒',
    tagline: 'Orphanages, shelter homes & child welfare',
    heroHeadline: 'Giving every child a safe place to grow up',
    heroCopy:
      'We provide shelter, education, and care to children without family support, helping them grow up safe, educated, and full of hope.',
    beneficiaryLabel: 'Children',
    panel: 'beneficiaries',
    theme: {
      gradientFrom: 'from-pink-500',
      gradientTo: 'to-rose-600',
      softBg: 'bg-pink-50 dark:bg-pink-500/10',
      accentText: 'text-pink-600 dark:text-pink-400',
      accentBorder: 'border-pink-200 dark:border-pink-500/30',
      glow: 'shadow-pink-500/25',
      heroImage: '🧒',
    },
    sectionTitle: 'How we care for our children',
    sectionIntro: 'A safe home, an education, and a childhood filled with care rather than hardship.',
    focusPoints: [
      { icon: '🏠', title: 'Safe Shelter', desc: 'A secure, nurturing home environment for children without family support.' },
      { icon: '📖', title: 'Education Support', desc: 'School enrollment, supplies, and tutoring for every child in our care.' },
      { icon: '🧸', title: 'Emotional Counseling', desc: 'Trained counselors help children process trauma and build confidence.' },
      { icon: '🎉', title: 'Play & Community', desc: 'Sports, art, and group activities that let kids just be kids.' },
    ],
    galleryLabel: 'Our children\u2019s milestones',
    galleryEmptyCopy: 'No records yet — check back soon.',
    ctaPrimaryLabel: 'Sponsor a Child',
    ctaSecondaryLabel: 'Donate School Supplies',
  },
  {
    id: 'education',
    label: 'Education',
    icon: '📚',
    tagline: 'Schools, literacy & scholarship programs',
    heroHeadline: 'Opening doors through education',
    heroCopy:
      'We provide study materials, mentorship, and scholarships so every student — regardless of background — gets a real shot at learning.',
    beneficiaryLabel: 'Students',
    panel: 'beneficiaries',
    theme: {
      gradientFrom: 'from-indigo-500',
      gradientTo: 'to-blue-600',
      softBg: 'bg-indigo-50 dark:bg-indigo-500/10',
      accentText: 'text-indigo-600 dark:text-indigo-400',
      accentBorder: 'border-indigo-200 dark:border-indigo-500/30',
      glow: 'shadow-indigo-500/25',
      heroImage: '📚',
    },
    sectionTitle: 'Our education programs',
    sectionIntro: 'Learning centers, mentorship, and scholarships that keep students in school and moving forward.',
    focusPoints: [
      { icon: '🏫', title: 'After-school Learning Centers', desc: 'Trained mentors run free after-school classes in local communities.' },
      { icon: '🎓', title: 'Scholarships', desc: 'Covering fees, books, and transport for students who need it most.' },
      { icon: '🧑‍🏫', title: 'Volunteer Tutoring', desc: 'One-on-one tutoring in math, English, and core subjects.' },
      { icon: '📦', title: 'School Supply Kits', desc: 'Free textbooks, stationery, and school-readiness kits every year.' },
    ],
    galleryLabel: 'Our students',
    galleryEmptyCopy: 'No student records yet — check back soon.',
    ctaPrimaryLabel: 'Sponsor a Student',
    ctaSecondaryLabel: 'Volunteer as a Tutor',
  },
  {
    id: 'health',
    label: 'Health & Medical',
    icon: '⚕️',
    tagline: 'Clinics, health camps & medical relief',
    heroHeadline: 'Healthcare that reaches everyone',
    heroCopy:
      'Through free clinics, health camps, and medical relief drives, we bring essential healthcare to communities who need it most.',
    beneficiaryLabel: 'Patients',
    panel: 'beneficiaries',
    theme: {
      gradientFrom: 'from-red-500',
      gradientTo: 'to-rose-700',
      softBg: 'bg-red-50 dark:bg-red-500/10',
      accentText: 'text-red-600 dark:text-red-400',
      accentBorder: 'border-red-200 dark:border-red-500/30',
      glow: 'shadow-red-500/25',
      heroImage: '⚕️',
    },
    sectionTitle: 'How we deliver care',
    sectionIntro: 'Free clinics and camps that bring essential, often life-saving, healthcare closer to home.',
    focusPoints: [
      { icon: '🏥', title: 'Free Health Camps', desc: 'Regular screening camps for common and chronic conditions.' },
      { icon: '💊', title: 'Medicine Relief', desc: 'Free or subsidized medicines for patients who can\u2019t afford treatment.' },
      { icon: '🚑', title: 'Emergency Referrals', desc: 'Fast-tracked referrals to hospitals for critical cases.' },
      { icon: '🩸', title: 'Awareness Drives', desc: 'Community education on hygiene, nutrition, and preventive care.' },
    ],
    galleryLabel: 'Patients we\u2019ve supported',
    galleryEmptyCopy: 'No patient records yet — check back soon.',
    ctaPrimaryLabel: 'Fund a Health Camp',
    ctaSecondaryLabel: 'Volunteer as Medical Staff',
  },
  {
    id: 'environment',
    label: 'Plantation & Environment',
    icon: '🌱',
    tagline: 'Tree plantation, conservation & sustainability drives',
    heroHeadline: 'Planting today for a greener tomorrow',
    heroCopy:
      'From native tree plantation drives to waste and water conservation workshops, we work to protect the environment block by block.',
    beneficiaryLabel: 'Projects',
    panel: 'beneficiaries',
    theme: {
      gradientFrom: 'from-emerald-500',
      gradientTo: 'to-green-700',
      softBg: 'bg-emerald-50 dark:bg-emerald-500/10',
      accentText: 'text-emerald-600 dark:text-emerald-400',
      accentBorder: 'border-emerald-200 dark:border-emerald-500/30',
      glow: 'shadow-emerald-500/25',
      heroImage: '🌱',
    },
    sectionTitle: 'Our environmental work',
    sectionIntro: 'Plantation drives and conservation workshops measured by survival, not just saplings planted.',
    focusPoints: [
      { icon: '🌳', title: 'Tree Plantation Drives', desc: 'Native and fruit-bearing species planted and tracked for two years.' },
      { icon: '💧', title: 'Water Conservation', desc: 'Rainwater harvesting and water-saving workshops for communities.' },
      { icon: '♻️', title: 'Waste Segregation', desc: 'School and residential programs on recycling and reducing plastic.' },
      { icon: '🌿', title: 'Green Captains', desc: 'Local youth trained to maintain and report on plantation sites.' },
    ],
    galleryLabel: 'Recent plantation sites',
    galleryEmptyCopy: 'No project records yet — check back soon.',
    ctaPrimaryLabel: 'Plant a Tree',
    ctaSecondaryLabel: 'Join a Green Captain Team',
  },
  {
    id: 'other',
    label: 'Other Cause',
    icon: '🤝',
    tagline: 'Any other social or community cause',
    heroHeadline: 'Working together for a better tomorrow',
    heroCopy:
      'We take on community causes wherever the need is greatest, bringing people together to create real, lasting change.',
    beneficiaryLabel: 'Beneficiaries',
    panel: 'beneficiaries',
    theme: {
      gradientFrom: 'from-primary-500',
      gradientTo: 'to-primary-700',
      softBg: 'bg-primary-50 dark:bg-primary-500/10',
      accentText: 'text-primary-600 dark:text-primary-400',
      accentBorder: 'border-primary-200 dark:border-primary-500/30',
      glow: 'shadow-primary-500/25',
      heroImage: '🤝',
    },
    sectionTitle: 'What we focus on',
    sectionIntro: 'Community-led programs that go wherever the need is greatest.',
    focusPoints: [
      { icon: '🤝', title: 'Community Programs', desc: 'Locally-led initiatives designed around real community needs.' },
      { icon: '📣', title: 'Awareness Campaigns', desc: 'Spreading knowledge on the causes that matter most here.' },
      { icon: '🧰', title: 'Skill Building', desc: 'Workshops that help people build independence and opportunity.' },
      { icon: '🙌', title: 'Volunteer Network', desc: 'A growing network of volunteers powering every initiative.' },
    ],
    galleryLabel: 'Our beneficiaries',
    galleryEmptyCopy: 'No records yet — check back soon.',
    ctaPrimaryLabel: 'Get Involved',
    ctaSecondaryLabel: 'Partner with Us',
  },
];

export function getCategoryMeta(id: string | null | undefined): CategoryMeta {
  return NGO_CATEGORIES.find((c) => c.id === id) ?? NGO_CATEGORIES[NGO_CATEGORIES.length - 1];
}

export const REQUIRED_DOCUMENTS = [
  { key: 'registrationCertificate', label: 'NGO Registration Certificate' },
  { key: 'panCard', label: 'PAN Card of the Organization' },
  { key: 'idProof', label: "Authorized Person's ID Proof" },
];

export const OPTIONAL_DOCUMENTS = [
  { key: 'certificate80g12a', label: '80G / 12A Certificate (optional)' },
  { key: 'addressProof', label: 'Address Proof (optional)' },
];
