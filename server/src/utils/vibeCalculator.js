/**
 * VYBORA Vibe Score Calculator
 * Weights:
 *  - Exact shared interests: 40%
 *  - Related interests: 25%
 *  - Topic diversity: 20%
 *  - Personalization opportunities: 15%
 *
 * Note: This is an estimated compatibility indicator for conversation discovery,
 * not a scientifically validated prediction or guarantee of chemistry.
 */

export function gradeFromScore(score) {
  if (score >= 90) return 'A+';
  if (score >= 80) return 'A';
  if (score >= 70) return 'B';
  if (score >= 60) return 'C';
  if (score >= 40) return 'D';
  return 'F';
}

/**
 * @param {Object} viewerProfile - populated with interests (and each interest's category & relatedInterests)
 * @param {Object} targetProfile - populated with interests (and each interest's category & relatedInterests)
 */
export function calculateVibeScore(viewerProfile, targetProfile) {
  const viewerInterests = viewerProfile?.interests || [];
  const targetInterests = targetProfile?.interests || [];

  const viewerIds = new Set(viewerInterests.map((i) => String(i._id)));
  const targetIds = new Set(targetInterests.map((i) => String(i._id)));

  // 1. Exact Shared Interests (40%)
  const shared = viewerInterests.filter((i) => targetIds.has(String(i._id)));
  const sharedNames = shared.map((i) => i.name);

  // Use overlap coefficient / Jaccard blend so having many interests doesn't unfairly penalize
  const minSize = Math.max(1, Math.min(viewerInterests.length, targetInterests.length));
  const unionSize = Math.max(1, new Set([...viewerIds, ...targetIds]).size);
  const overlapRatio = shared.length / minSize;
  const jaccardRatio = shared.length / unionSize;
  const exactSharedScore = Math.min(
    100,
    Math.round((overlapRatio * 0.72 + jaccardRatio * 0.28) * 100)
  );

  // 2. Related Interests (25%)
  // Check explicit relatedInterests links AND same-category non-identical interests
  const relatedPairs = [];
  const seenPairs = new Set();

  for (const v of viewerInterests) {
    const vRelatedSet = new Set((v.relatedInterests || []).map((r) => String(r._id || r)));
    const vCatId = String(v.category?._id || v.category || '');

    for (const t of targetInterests) {
      if (String(v._id) === String(t._id) || viewerIds.has(String(t._id))) continue;
      const tCatId = String(t.category?._id || t.category || '');
      const isDirectRelated = vRelatedSet.has(String(t._id));
      const isSameCategory = vCatId && tCatId && vCatId === tCatId;

      if (isDirectRelated || isSameCategory) {
        const pairKey = [v.name, t.name].sort().join('::');
        if (!seenPairs.has(pairKey)) {
          seenPairs.add(pairKey);
          relatedPairs.push({ yours: v.name, theirs: t.name });
        }
      }
    }
  }

  const maxPossibleRelated = Math.max(2, Math.min(viewerInterests.length, targetInterests.length));
  const relatedScore = Math.min(100, Math.round((relatedPairs.length / maxPossibleRelated) * 90));

  // 3. Topic Diversity (20%)
  // Measure how many distinct category groups & subcategories the combined conversation spans
  const combinedGroups = new Set();
  const combinedCategories = new Set();
  for (const item of [...viewerInterests, ...targetInterests]) {
    if (item.category?.group) combinedGroups.add(item.category.group);
    if (item.category?._id || item.category) {
      combinedCategories.add(String(item.category._id || item.category));
    }
  }
  const groupCoverage = Math.min(1, combinedGroups.size / 4);
  const categoryCoverage = Math.min(1, combinedCategories.size / 6);
  const topicDiversityScore = Math.round((groupCoverage * 0.55 + categoryCoverage * 0.45) * 100);

  // 4. Personalization Opportunities (15%)
  // Complementary unique interests + conversation style synergy + profile depth
  const uniqueToTarget = targetInterests.filter((i) => !viewerIds.has(String(i._id)));
  const uniqueToViewer = viewerInterests.filter((i) => !targetIds.has(String(i._id)));
  const curiosityBalance = Math.min(1, (uniqueToTarget.length + uniqueToViewer.length) / 6);

  const styleSynergy =
    viewerProfile?.conversationStyle &&
    targetProfile?.conversationStyle &&
    viewerProfile.conversationStyle !== targetProfile.conversationStyle
      ? 22
      : 15;
  const bioDepth = (targetProfile?.bio?.length || 0) > 40 ? 15 : 8;
  const personalizationScore = Math.min(
    100,
    Math.round(curiosityBalance * 63 + styleSynergy + bioDepth)
  );

  // Weighted total
  const overallScore = Math.min(
    100,
    Math.max(
      0,
      Math.round(
        exactSharedScore * 0.4 +
          relatedScore * 0.25 +
          topicDiversityScore * 0.2 +
          personalizationScore * 0.15
      )
    )
  );

  const grade = gradeFromScore(overallScore);

  // Build clear, transparent explanation
  const reasons = [];
  if (sharedNames.length > 0) {
    reasons.push(
      `You share ${sharedNames.length} exact interest${sharedNames.length > 1 ? 's' : ''} (${sharedNames
        .slice(0, 4)
        .join(', ')}${sharedNames.length > 4 ? ', ...' : ''}), anchoring 40% of the score.`
    );
  } else {
    reasons.push(
      'You have no exact overlapping interests yet, leaving room for fresh discovery.'
    );
  }

  if (relatedPairs.length > 0) {
    const sample = relatedPairs
      .slice(0, 2)
      .map((p) => `${p.yours} ↔ ${p.theirs}`)
      .join('; ');
    reasons.push(
      `${relatedPairs.length} adjacent interest bridge${relatedPairs.length > 1 ? 's' : ''} (${sample}) boost your related-topic synergy.`
    );
  }

  reasons.push(
    `Together you span ${combinedGroups.size} of 4 major topic pillars (${topicDiversityScore}% diversity), and ${uniqueToTarget.length} new topics from ${targetProfile?.displayName || 'them'} create strong personalization hooks.`
  );

  return {
    overallScore,
    grade,
    breakdown: {
      exactShared: exactSharedScore,
      relatedInterests: relatedScore,
      topicDiversity: topicDiversityScore,
      personalization: personalizationScore,
    },
    sharedInterestNames: sharedNames,
    relatedPairs: relatedPairs.slice(0, 8),
    explanation: reasons.join(' '),
    disclaimer:
      'Estimated conversation compatibility indicator based on shared interests and topic diversity — not a scientifically validated prediction or guarantee of chemistry.',
  };
}
