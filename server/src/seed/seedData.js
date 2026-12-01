import Category from '../models/Category.js';
import Interest from '../models/Interest.js';
import Question from '../models/Question.js';
import User from '../models/User.js';
import Profile from '../models/Profile.js';
import Achievement from '../models/Achievement.js';
import { getOrCreateProgress } from '../utils/gamification.js';

const CATEGORIES_DATA = [
  // Entertainment
  { name: 'Movies', slug: 'movies', group: 'Entertainment', icon: 'Film', order: 1, description: 'Cinema, directors, plot twists, and midnight theater debates.' },
  { name: 'Web Series', slug: 'web-series', group: 'Entertainment', icon: 'Tv', order: 2, description: 'Binge-worthy seasons, cliffhangers, and streaming gems.' },
  { name: 'Anime', slug: 'anime', group: 'Entertainment', icon: 'Sparkles', order: 3, description: 'Shonen arcs, Studio Ghibli aesthetics, and iconic soundtracks.' },
  { name: 'TV Shows', slug: 'tv-shows', group: 'Entertainment', icon: 'Monitor', order: 4, description: 'Sitcoms, late-night classics, and comfort rewatches.' },
  { name: 'Music', slug: 'music', group: 'Entertainment', icon: 'Music', order: 5, description: 'Playlists, vinyl crates, live gigs, and genre crossovers.' },
  { name: 'Gaming', slug: 'gaming', group: 'Entertainment', icon: 'Gamepad2', order: 6, description: 'Indie masterpieces, co-op raids, lore, and competitive ranks.' },

  // Lifestyle
  { name: 'Travel', slug: 'travel', group: 'Lifestyle', icon: 'Compass', order: 7, description: 'Solo backpacking, hidden cafes, and unforgettable itineraries.' },
  { name: 'Food', slug: 'food', group: 'Lifestyle', icon: 'Utensils', order: 8, description: 'Street food hunts, late-night cooking, and flavor experiments.' },
  { name: 'Fashion', slug: 'fashion', group: 'Lifestyle', icon: 'Shirt', order: 9, description: 'Streetwear, thrifting, silhouettes, and personal expression.' },
  { name: 'Fitness', slug: 'fitness', group: 'Lifestyle', icon: 'Dumbbell', order: 10, description: 'Training rituals, endurance, movement, and mental grit.' },
  { name: 'Photography', slug: 'photography', group: 'Lifestyle', icon: 'Camera', order: 11, description: '35mm film, golden hour portraits, and street framing.' },
  { name: 'Technology', slug: 'technology', group: 'Lifestyle', icon: 'Cpu', order: 12, description: 'Future gadgets, AI, creative coding, and hardware design.' },

  // Books & Learning
  { name: 'Fiction', slug: 'fiction', group: 'Books & Learning', icon: 'BookOpen', order: 13, description: 'Immersive worlds, unreliable narrators, and unforgettable prose.' },
  { name: 'Non-fiction', slug: 'non-fiction', group: 'Books & Learning', icon: 'FileText', order: 14, description: 'History, psychology, biographies, and real-world deep dives.' },
  { name: 'Self-development', slug: 'self-development', group: 'Books & Learning', icon: 'TrendingUp', order: 15, description: 'Habits, mindset shifts, focus systems, and intentional living.' },
  { name: 'Romance', slug: 'romance', group: 'Books & Learning', icon: 'Heart', order: 16, description: 'Slow burns, emotional resonance, and timeless love stories.' },
  { name: 'Mystery', slug: 'mystery', group: 'Books & Learning', icon: 'Search', order: 17, description: 'Whodunits, psychological thrillers, and clever red herrings.' },
  { name: 'Science Fiction', slug: 'science-fiction', group: 'Books & Learning', icon: 'Rocket', order: 18, description: 'Speculative futures, space operas, and philosophical sci-fi.' },
  { name: 'Educational topics', slug: 'educational-topics', group: 'Books & Learning', icon: 'GraduationCap', order: 19, description: 'Astrophysics, linguistics, design theory, and rabbit holes.' },

  // Social Interests
  { name: 'Friendship', slug: 'friendship', group: 'Social Interests', icon: 'Users', order: 20, description: 'Loyalty, inside jokes, and the art of showing up.' },
  { name: 'Relationships', slug: 'relationships', group: 'Social Interests', icon: 'MessageCircleHeart', order: 21, description: 'Communication, emotional intelligence, and modern connection.' },
  { name: 'Personal Growth', slug: 'personal-growth', group: 'Social Interests', icon: 'Flame', order: 22, description: 'Turning points, values, and becoming who you mean to be.' },
  { name: 'Hobbies', slug: 'hobbies', group: 'Social Interests', icon: 'Palette', order: 23, description: 'Weekend crafts, collecting, instruments, and analog joys.' },
  { name: 'Sports', slug: 'sports', group: 'Social Interests', icon: 'Trophy', order: 24, description: 'Matchday energy, underdogs, tactics, and pickup games.' },
  { name: 'Random Topics', slug: 'random-topics', group: 'Social Interests', icon: 'Dices', order: 25, description: '2 AM shower thoughts, weird history, and wild hypotheticals.' },
];

const INTERESTS_BY_CATEGORY = {
  movies: ['A24 Cinema', 'Sci-Fi Thrillers', 'Film Noir'],
  'web-series': ['Limited Series', 'Crime Dramas', 'Dark Comedy Shows'],
  anime: ['Cyberpunk Anime', 'Studio Ghibli', 'Psychological Anime'],
  'tv-shows': ['Sitcom Classics', 'Mockumentaries', 'Anthology Series'],
  music: ['Synthwave & Electronic', 'Indie Rock', 'Vinyl Collecting', 'Lo-Fi Beats'],
  gaming: ['Story-Driven RPGs', 'Indie Roguelikes', 'Co-Op Strategy', 'Esports'],
  travel: ['Solo Backpacking', 'Hidden Coffee Cities', 'Mountain Treks'],
  food: ['Artisan Ramen', 'Specialty Coffee', 'Street Food Markets'],
  fashion: ['Minimalist Streetwear', 'Vintage Thrifting', 'Sneaker Culture'],
  fitness: ['Strength Training', 'Night Running', 'Bouldering'],
  photography: ['35mm Film', 'Street Photography', 'Astrophotography'],
  technology: ['Creative Coding', 'AI & Future Tech', 'Mechanical Keyboards'],
  fiction: ['Magical Realism', 'Literary Fiction', 'Dystopian Worlds'],
  'non-fiction': ['Behavioral Psychology', 'Design History', 'Biographies'],
  'self-development': ['Atomic Habits', 'Deep Work', 'Mindfulness'],
  romance: ['Slow-Burn Stories', 'Modern Rom-Coms'],
  mystery: ['Locked-Room Mysteries', 'True Crime Puzzles'],
  'science-fiction': ['Hard Sci-Fi', 'Time Travel Paradoxes'],
  'educational-topics': ['Space & Cosmology', 'Philosophy & Ethics', 'Urban Architecture'],
  friendship: ['Late-Night Drives', 'Game Nights', 'Deep Check-Ins'],
  relationships: ['Love Languages', 'Healthy Boundaries'],
  'personal-growth': ['Journaling', 'Reinvention'],
  hobbies: ['Analog Synths', 'Specialty Tea', 'Board Game Design'],
  sports: ['Formula 1', 'Football Tactics', 'Table Tennis'],
  'random-topics': ['Shower Thoughts', 'Unexplained History', 'Hot Takes'],
};

const RELATED_PAIRS = [
  ['A24 Cinema', 'Indie Rock'],
  ['A24 Cinema', '35mm Film'],
  ['Sci-Fi Thrillers', 'Hard Sci-Fi'],
  ['Sci-Fi Thrillers', 'Cyberpunk Anime'],
  ['Cyberpunk Anime', 'Synthwave & Electronic'],
  ['Story-Driven RPGs', 'Literary Fiction'],
  ['Story-Driven RPGs', 'Board Game Design'],
  ['Creative Coding', 'AI & Future Tech'],
  ['Creative Coding', 'Mechanical Keyboards'],
  ['Specialty Coffee', 'Hidden Coffee Cities'],
  ['Minimalist Streetwear', 'Vintage Thrifting'],
  ['Street Photography', '35mm Film'],
  ['Behavioral Psychology', 'Philosophy & Ethics'],
  ['Space & Cosmology', 'Astrophotography'],
  ['Space & Cosmology', 'Hard Sci-Fi'],
  ['Bouldering', 'Mountain Treks'],
  ['Late-Night Drives', 'Lo-Fi Beats'],
  ['Locked-Room Mysteries', 'Crime Dramas'],
  ['Formula 1', 'Esports'],
  ['Journaling', 'Mindfulness'],
];

const QUESTIONS_DATA = [
  // Icebreakers
  { type: 'Icebreaker', cat: 'movies', depth: 'Light', text: 'What movie scene lives rent-free in your head because of its soundtrack alone?' },
  { type: 'Icebreaker', cat: 'music', depth: 'Light', text: 'If your current mood had an album cover, what would be on it?' },
  { type: 'Icebreaker', cat: 'food', depth: 'Light', text: 'What is a comfort meal you could eat three nights in a row without getting tired of it?' },
  { type: 'Icebreaker', cat: 'travel', depth: 'Light', text: 'Which city or place felt immediately like home the moment you arrived?' },
  { type: 'Icebreaker', cat: 'gaming', depth: 'Light', text: 'What game tutorial or opening hour hooked you faster than you expected?' },
  { type: 'Icebreaker', cat: 'random-topics', depth: 'Light', text: 'What tiny, oddly specific thing instantly improves your day?' },

  // Deep
  { type: 'Deep', cat: 'personal-growth', depth: 'Deep', text: 'What belief about yourself did you outgrow in the last two years?' },
  { type: 'Deep', cat: 'philosophy', altCat: 'educational-topics', depth: 'Deep', text: 'Do you think people are shaped more by the choices they make or the conversations they stumble into?' },
  { type: 'Deep', cat: 'relationships', depth: 'Deep', text: 'What makes you feel genuinely understood by someone within the first twenty minutes of talking?' },
  { type: 'Deep', cat: 'fiction', depth: 'Deep', text: 'Which fictional character’s flaw hit a little too close to home?' },
  { type: 'Deep', cat: 'non-fiction', depth: 'Deep', text: 'What truth took you the longest to accept even though you knew it intellectually?' },
  { type: 'Deep', cat: 'self-development', depth: 'Deep', text: 'If you could remove one invisible pressure from your life tomorrow, what would change first?' },

  // Funny
  { type: 'Funny', cat: 'random-topics', depth: 'Light', text: 'What is the most dramatic overreaction you have ever had to a minor inconvenience?' },
  { type: 'Funny', cat: 'tv-shows', depth: 'Light', text: 'Which TV character would be an absolute nightmare as your roommate?' },
  { type: 'Funny', cat: 'food', depth: 'Light', text: 'What food opinion are you willing to defend in a courtroom?' },
  { type: 'Funny', cat: 'technology', depth: 'Light', text: 'If your browser tabs were turned into a museum exhibit, what would the curator name it?' },
  { type: 'Funny', cat: 'fitness', depth: 'Light', text: 'What is your most questionable excuse for skipping a workout?' },

  // Would You Rather
  { type: 'Would You Rather', cat: 'science-fiction', depth: 'Balanced', text: 'Would you rather explore a newly discovered habitable planet or unlock 100% of Earth’s unexplored ocean?', optionA: 'Explore a new habitable planet', optionB: 'Unlock Earth’s unexplored ocean' },
  { type: 'Would You Rather', cat: 'anime', depth: 'Light', text: 'Would you rather live inside a peaceful Studio Ghibli town or pilot a mecha in a neon metropolis?', optionA: 'Peaceful Studio Ghibli town', optionB: 'Pilot a mecha in a neon city' },
  { type: 'Would You Rather', cat: 'music', depth: 'Balanced', text: 'Would you rather never hear your favorite song again or only be allowed to listen to one genre forever?', optionA: 'Lose my favorite song', optionB: 'One genre forever' },
  { type: 'Would You Rather', cat: 'travel', depth: 'Balanced', text: 'Would you rather have free first-class flights forever or free boutique hotels anywhere in the world?', optionA: 'Free first-class flights', optionB: 'Free boutique hotels' },
  { type: 'Would You Rather', cat: 'mystery', depth: 'Balanced', text: 'Would you rather solve one famous unsolved historical mystery or know the ending to every book before reading?', optionA: 'Solve one historical mystery', optionB: 'Know every book ending' },

  // This or That
  { type: 'This or That', cat: 'photography', depth: 'Light', text: 'Pick your aesthetic:', optionA: '35mm grainy night film', optionB: 'Crisp golden-hour digital' },
  { type: 'This or That', cat: 'web-series', depth: 'Light', text: 'Friday night watch style:', optionA: 'Binge an entire 8-episode thriller', optionB: 'Two episodes & theory-crafting' },
  { type: 'This or That', cat: 'fashion', depth: 'Light', text: 'Wardrobe energy:', optionA: 'Monochrome tailored minimalism', optionB: 'Vintage thrift & statement pieces' },
  { type: 'This or That', cat: 'friendship', depth: 'Light', text: 'Ideal hangout:', optionA: 'Midnight drive with a great playlist', optionB: 'Chaotic board game night' },
  { type: 'This or That', cat: 'hobbies', depth: 'Light', text: 'Weekend recharge:', optionA: 'Hands-on creative project', optionB: 'Zero plans, pure wandering' },

  // Hypothetical
  { type: 'Hypothetical', cat: 'random-topics', depth: 'Balanced', text: 'If you woke up tomorrow with a skill you have zero practice in, what skill would cause the funniest reaction from your friends?' },
  { type: 'Hypothetical', cat: 'educational-topics', depth: 'Deep', text: 'If humanity could broadcast one 30-second audio clip to another civilization, what should be in it?' },
  { type: 'Hypothetical', cat: 'gaming', depth: 'Balanced', text: 'If your life had a visible HUD, which single stat bar would you want displayed in the corner?' },
  { type: 'Hypothetical', cat: 'movies', depth: 'Balanced', text: 'You get to direct a 10-minute short film with an unlimited budget and one actor — who and what is the premise?' },
  { type: 'Hypothetical', cat: 'technology', depth: 'Balanced', text: 'If you could delete one modern app from existence without anyone remembering it, which one goes?' },

  // Personal
  { type: 'Personal', cat: 'personal-growth', depth: 'Deep', text: 'What is a quiet win from this year that you didn’t celebrate enough?' },
  { type: 'Personal', cat: 'romance', depth: 'Deep', text: 'What small gesture from someone makes you feel instantly cared for?' },
  { type: 'Personal', cat: 'self-development', depth: 'Balanced', text: 'What habit actually stuck for you after failing at it multiple times?' },
  { type: 'Personal', cat: 'sports', depth: 'Balanced', text: 'What moment in sports or competition gave you genuine goosebumps?' },

  // Friendship
  { type: 'Friendship', cat: 'friendship', depth: 'Balanced', text: 'What is the greenest flag you notice in a new friend?' },
  { type: 'Friendship', cat: 'friendship', depth: 'Light', text: 'What kind of friend are you in a group trip: planner, navigator, vibe DJ, or chaos coordinator?' },
  { type: 'Friendship', cat: 'relationships', depth: 'Balanced', text: 'What topic can you talk about with a close friend for three hours straight without checking your phone?' },

  // Random
  { type: 'Random', cat: 'random-topics', depth: 'Light', text: 'What is a niche rabbit hole you fell into at 2 AM and now know way too much about?' },
  { type: 'Random', cat: 'mystery', depth: 'Balanced', text: 'What everyday object would confuse an archaeologist 1,000 years from now?' },
  { type: 'Random', cat: 'science-fiction', depth: 'Balanced', text: 'If time travel had a strict 15-minute tourist limit per trip, where is your first stop?' },
];

const ACHIEVEMENTS_DATA = [
  { key: 'first_spin', title: 'First Spin', description: 'Spin the Conversation Roulette for the first time.', icon: 'Disc3', tier: 'Bronze', xpReward: 50, criteriaType: 'spinsCount', threshold: 1 },
  { key: 'roulette_regular', title: 'Wheel Whisperer', description: 'Complete 5 Conversation Roulette spins.', icon: 'Sparkles', tier: 'Silver', xpReward: 120, criteriaType: 'spinsCount', threshold: 5 },
  { key: 'studio_spark', title: 'Conversation Architect', description: 'Generate 5 prompts in Conversation Studio.', icon: 'MessageSquare', tier: 'Bronze', xpReward: 60, criteriaType: 'questionsGenerated', threshold: 5 },
  { key: 'vibe_analyst', title: 'Vibe Analyst', description: 'Run 3 Vibe Score compatibility checks.', icon: 'Activity', tier: 'Silver', xpReward: 100, criteriaType: 'vibeChecksRun', threshold: 3 },
  { key: 'collector', title: 'Curator of Sparks', description: 'Save 5 items to your Saved vault.', icon: 'Bookmark', tier: 'Bronze', xpReward: 70, criteriaType: 'savedCount', threshold: 5 },
  { key: 'social_catalyst', title: 'Social Catalyst', description: 'Start 2 live conversation sessions.', icon: 'Flame', tier: 'Gold', xpReward: 180, criteriaType: 'conversationsStarted', threshold: 2 },
  { key: 'interest_explorer', title: 'Polymath', description: 'Add at least 5 interests to your profile.', icon: 'Compass', tier: 'Silver', xpReward: 90, criteriaType: 'interestsCount', threshold: 5 },
];

const SEED_PROFILES = [
  {
    username: 'kael_noir',
    email: 'kael@vybora.demo',
    displayName: 'Kael Vance',
    handle: 'kael.vance',
    tagline: 'Midnight cinema, 35mm grain & synthwave drives.',
    bio: 'Film editor by day, analog synth tinkerer by night. Always hunting for people who have strong opinions about movie endings and late-night ramen.',
    location: 'Tokyo / Remote',
    conversationStyle: 'Deep Thinker',
    avatarPalette: 'obsidian',
    interestNames: ['A24 Cinema', '35mm Film', 'Synthwave & Electronic', 'Cyberpunk Anime', 'Artisan Ramen', 'Late-Night Drives'],
  },
  {
    username: 'lyra_chen',
    email: 'lyra@vybora.demo',
    displayName: 'Lyra Chen',
    handle: 'lyra.creates',
    tagline: 'Creative coding, specialty coffee & sci-fi worlds.',
    bio: 'Building interactive web experiments and collecting weird mechanical keyboards. Ask me about hard sci-fi novels or the best pour-over in town.',
    location: 'San Francisco',
    conversationStyle: 'Curious Explorer',
    avatarPalette: 'burgundy',
    interestNames: ['Creative Coding', 'AI & Future Tech', 'Mechanical Keyboards', 'Hard Sci-Fi', 'Specialty Coffee', 'Space & Cosmology'],
  },
  {
    username: 'soren_atlas',
    email: 'soren@vybora.demo',
    displayName: 'Soren Lindqvist',
    handle: 'soren.atlas',
    tagline: 'Bouldering walls, mountain treks & minimalist design.',
    bio: 'Architect who escapes to the mountains whenever the city gets too loud. Big fan of slow travel, hidden cafes, and philosophical debates.',
    location: 'Stockholm',
    conversationStyle: 'Chill Listener',
    avatarPalette: 'silver',
    interestNames: ['Bouldering', 'Mountain Treks', 'Urban Architecture', 'Hidden Coffee Cities', 'Philosophy & Ethics', 'Minimalist Streetwear'],
  },
  {
    username: 'mira_sol',
    email: 'mira@vybora.demo',
    displayName: 'Mira Solis',
    handle: 'mira.solis',
    tagline: 'Story-driven RPGs, vinyl crates & chaotic game nights.',
    bio: 'Narrative designer who cries at indie game soundtracks. Looking for fellow storytellers, mystery lovers, and co-op teammates.',
    location: 'Austin',
    conversationStyle: 'Storyteller',
    avatarPalette: 'rose',
    interestNames: ['Story-Driven RPGs', 'Indie Roguelikes', 'Vinyl Collecting', 'Locked-Room Mysteries', 'Game Nights', 'Board Game Design'],
  },
  {
    username: 'devon_k',
    email: 'devon@vybora.demo',
    displayName: 'Devon Kapoor',
    handle: 'devon.k',
    tagline: 'Formula 1 telemetry, mockumentaries & street food.',
    bio: 'Data nerd with a weak spot for comedy shows and midnight street tacos. Never say no to a good hot take.',
    location: 'London',
    conversationStyle: 'Playful Debater',
    avatarPalette: 'burgundy',
    interestNames: ['Formula 1', 'Mockumentaries', 'Street Food Markets', 'Hot Takes', 'Esports', 'Behavioral Psychology'],
  },
  {
    username: 'aria_novak',
    email: 'aria@vybora.demo',
    displayName: 'Aria Novak',
    handle: 'aria.novak',
    tagline: 'Astrophotography, Studio Ghibli & slow-burn fiction.',
    bio: 'Chasing clear night skies with a camera and a thermos of oolong tea. I love gentle conversations that somehow turn into 3-hour deep dives.',
    location: 'Prague',
    conversationStyle: 'Deep Thinker',
    avatarPalette: 'obsidian',
    interestNames: ['Astrophotography', 'Studio Ghibli', 'Magical Realism', 'Specialty Tea', 'Mindfulness', 'Journaling'],
  },
  {
    username: 'zayd_flux',
    email: 'zayd@vybora.demo',
    displayName: 'Zayd Al-Mansoor',
    handle: 'zayd.flux',
    tagline: 'Streetwear thrifting, indie rock & urban photography.',
    bio: 'Curating vintage fits and shooting candid city portraits. Always down to trade playlists or debate the best album openers.',
    location: 'Toronto',
    conversationStyle: 'Curious Explorer',
    avatarPalette: 'silver',
    interestNames: ['Vintage Thrifting', 'Minimalist Streetwear', 'Indie Rock', 'Street Photography', 'Sneaker Culture', 'Lo-Fi Beats'],
  },
  {
    username: 'elena_v',
    email: 'elena@vybora.demo',
    displayName: 'Elena Vance',
    handle: 'elena.v',
    tagline: 'True crime puzzles, dark comedy & solo backpacking.',
    bio: 'Travel journalist with a notebook full of strange local legends. Tell me your favorite unsolved mystery or weirdest travel story.',
    location: 'Lisbon',
    conversationStyle: 'Storyteller',
    avatarPalette: 'rose',
    interestNames: ['True Crime Puzzles', 'Crime Dramas', 'Dark Comedy Shows', 'Solo Backpacking', 'Unexplained History', 'Biographies'],
  },
];

export async function runSeed({ force = false } = {}) {
  const existingCats = await Category.countDocuments();
  if (existingCats > 0 && !force) {
    return { skipped: true };
  }

  console.log('[Seed] Seeding VYBORA database...');

  // 1. Categories
  const categoryMap = {};
  for (const cat of CATEGORIES_DATA) {
    const doc = await Category.findOneAndUpdate({ slug: cat.slug }, cat, {
      upsert: true,
      new: true,
    });
    categoryMap[cat.slug] = doc;
  }

  // 2. Interests
  const interestMap = {};
  for (const [catSlug, names] of Object.entries(INTERESTS_BY_CATEGORY)) {
    const catDoc = categoryMap[catSlug];
    if (!catDoc) continue;
    for (const name of names) {
      const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
      const doc = await Interest.findOneAndUpdate(
        { slug },
        { name, slug, category: catDoc._id, tags: [catDoc.group.toLowerCase(), catSlug] },
        { upsert: true, new: true }
      );
      interestMap[name] = doc;
    }
  }

  // Link related interests bidirectionally
  for (const [aName, bName] of RELATED_PAIRS) {
    const a = interestMap[aName];
    const b = interestMap[bName];
    if (a && b) {
      await Interest.updateOne({ _id: a._id }, { $addToSet: { relatedInterests: b._id } });
      await Interest.updateOne({ _id: b._id }, { $addToSet: { relatedInterests: a._id } });
    }
  }

  // 3. Questions
  const existingQ = await Question.countDocuments();
  if (existingQ === 0) {
    const qDocs = QUESTIONS_DATA.map((q) => {
      const catDoc = categoryMap[q.altCat || q.cat] || categoryMap['random-topics'];
      return {
        text: q.text,
        type: q.type,
        category: catDoc._id,
        optionA: q.optionA || '',
        optionB: q.optionB || '',
        depth: q.depth || 'Balanced',
        tags: [q.type.toLowerCase(), catDoc.slug],
      };
    });
    await Question.insertMany(qDocs);
  }

  // 4. Achievements
  for (const ach of ACHIEVEMENTS_DATA) {
    await Achievement.findOneAndUpdate({ key: ach.key }, ach, { upsert: true, new: true });
  }

  // 5. Demo User + Seed Profiles
  const passwordHash = await User.hashPassword('VyboraDemo2026!');

  // Main demo account
  let demoUser = await User.findOne({ email: 'demo@vybora.app' });
  if (!demoUser) {
    demoUser = await User.create({
      username: 'vybora_demo',
      email: 'demo@vybora.app',
      passwordHash,
    });
  }
  const demoInterestIds = [
    'A24 Cinema',
    'Synthwave & Electronic',
    'Creative Coding',
    'Specialty Coffee',
    'Hard Sci-Fi',
    'Late-Night Drives',
  ]
    .map((n) => interestMap[n]?._id)
    .filter(Boolean);

  await Profile.findOneAndUpdate(
    { user: demoUser._id },
    {
      user: demoUser._id,
      displayName: 'Nova Sterling',
      handle: 'nova.sterling',
      tagline: 'Exploring unexpected connections & late-night ideas.',
      bio: 'Curious about cinema, creative tech, sci-fi worlds, and the stories people carry. Always down for a Roulette spin.',
      location: 'Seattle',
      conversationStyle: 'Curious Explorer',
      avatarPalette: 'burgundy',
      interests: demoInterestIds,
      isPublic: true,
      isSeedProfile: false,
    },
    { upsert: true, new: true }
  );
  await getOrCreateProgress(demoUser._id);

  // Seed discovery profiles
  for (const p of SEED_PROFILES) {
    let u = await User.findOne({ email: p.email });
    if (!u) {
      u = await User.create({
        username: p.username,
        email: p.email,
        passwordHash,
      });
    }
    const ids = p.interestNames.map((n) => interestMap[n]?._id).filter(Boolean);
    await Profile.findOneAndUpdate(
      { user: u._id },
      {
        user: u._id,
        displayName: p.displayName,
        handle: p.handle,
        tagline: p.tagline,
        bio: p.bio,
        location: p.location,
        conversationStyle: p.conversationStyle,
        avatarPalette: p.avatarPalette,
        interests: ids,
        isPublic: true,
        isSeedProfile: true,
      },
      { upsert: true, new: true }
    );
  }

  console.log('[Seed] VYBORA database seeded successfully.');
  return { skipped: false };
}
