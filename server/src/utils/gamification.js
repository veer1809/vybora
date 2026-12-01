import UserProgress from '../models/UserProgress.js';
import Achievement from '../models/Achievement.js';

const DAILY_CHALLENGE_TEMPLATES = [
  {
    key: 'daily_spin',
    title: 'Spin the Conversation Roulette twice',
    actionType: 'spinsCount',
    target: 2,
    xpReward: 60,
  },
  {
    key: 'daily_studio',
    title: 'Generate 3 questions in Conversation Studio',
    actionType: 'questionsGenerated',
    target: 3,
    xpReward: 50,
  },
  {
    key: 'daily_vibe',
    title: 'Run a Vibe Score analysis',
    actionType: 'vibeChecksRun',
    target: 1,
    xpReward: 55,
  },
];

const LEVEL_REWARDS = [
  { level: 2, key: 'badge_spark', title: 'Spark Initiate Aura', description: 'Unlocked Silver-tier profile frame.' },
  { level: 3, key: 'deck_deep', title: 'Midnight Deep-Dive Deck', description: 'Unlocked bonus Deep & Hypothetical prompts.' },
  { level: 5, key: 'aura_obsidian', title: 'Obsidian Elite Title', description: 'Recognized as a Master Conversation Catalyst.' },
];

export function computeLevelFromXp(xp) {
  // Level 1: 0-99, Level 2: 100-249, Level 3: 250-449, etc.
  let level = 1;
  let threshold = 100;
  let remaining = xp;
  while (remaining >= threshold) {
    remaining -= threshold;
    level += 1;
    threshold = 100 + (level - 1) * 50;
  }
  return {
    level,
    currentLevelXp: remaining,
    nextLevelXp: threshold,
  };
}

function getTodayKey() {
  return new Date().toISOString().slice(0, 10);
}

export async function getOrCreateProgress(userId) {
  let progress = await UserProgress.findOne({ user: userId }).populate(
    'unlockedAchievements.achievement'
  );

  const today = getTodayKey();

  if (!progress) {
    progress = await UserProgress.create({
      user: userId,
      xp: 25,
      level: 1,
      streakDays: 1,
      lastActiveDate: today,
      dailyChallenges: DAILY_CHALLENGE_TEMPLATES.map((t) => ({
        ...t,
        progress: 0,
        completed: false,
        date: today,
      })),
    });
    progress = await UserProgress.findById(progress._id).populate(
      'unlockedAchievements.achievement'
    );
  } else {
    // Refresh daily challenges if new day
    const needsRefresh =
      !progress.dailyChallenges?.length || progress.dailyChallenges[0]?.date !== today;

    if (needsRefresh) {
      // Update streak
      const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
      if (progress.lastActiveDate === yesterday) {
        progress.streakDays += 1;
      } else if (progress.lastActiveDate !== today) {
        progress.streakDays = 1;
      }
      progress.lastActiveDate = today;
      progress.dailyChallenges = DAILY_CHALLENGE_TEMPLATES.map((t) => ({
        ...t,
        progress: 0,
        completed: false,
        date: today,
      }));
      await progress.save();
    }
  }

  return progress;
}

/**
 * Record an action, award XP, advance daily challenges, and unlock eligible achievements.
 */
export async function recordActivity(userId, statKey, increment = 1, baseXp = 15) {
  if (!userId) return { xpAwarded: 0, newlyUnlocked: [], levelUp: false };

  const progress = await getOrCreateProgress(userId);
  const prevLevel = progress.level;

  if (statKey && progress.stats[statKey] !== undefined) {
    progress.stats[statKey] += increment;
  }

  let totalXpAwarded = baseXp;

  // Advance matching daily challenges
  for (const ch of progress.dailyChallenges) {
    if (!ch.completed && ch.actionType === statKey) {
      ch.progress = Math.min(ch.target, ch.progress + increment);
      if (ch.progress >= ch.target) {
        ch.completed = true;
        totalXpAwarded += ch.xpReward;
      }
    }
  }

  // Check achievements
  const allAchievements = await Achievement.find({});
  const unlockedIds = new Set(
    progress.unlockedAchievements.map((u) => String(u.achievement?._id || u.achievement))
  );
  const newlyUnlocked = [];

  for (const ach of allAchievements) {
    if (unlockedIds.has(String(ach._id))) continue;
    const currentStat = progress.stats[ach.criteriaType] || 0;
    if (currentStat >= ach.threshold) {
      progress.unlockedAchievements.push({ achievement: ach._id, unlockedAt: new Date() });
      totalXpAwarded += ach.xpReward;
      newlyUnlocked.push(ach);
    }
  }

  progress.xp += totalXpAwarded;
  const levelInfo = computeLevelFromXp(progress.xp);
  progress.level = levelInfo.level;

  // Check level rewards
  const existingRewards = new Set(progress.unlockableRewards.map((r) => r.key));
  for (const reward of LEVEL_REWARDS) {
    if (progress.level >= reward.level && !existingRewards.has(reward.key)) {
      progress.unlockableRewards.push({
        key: reward.key,
        title: reward.title,
        description: reward.description,
        unlockedAtLevel: reward.level,
      });
    }
  }

  await progress.save();

  return {
    xpAwarded: totalXpAwarded,
    xp: progress.xp,
    level: progress.level,
    levelUp: progress.level > prevLevel,
    levelInfo,
    newlyUnlocked,
  };
}
