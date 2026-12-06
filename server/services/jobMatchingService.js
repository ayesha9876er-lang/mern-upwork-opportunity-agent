// Normalize skills so similar names can match
const normalizeSkill = (skill) => {
  return skill
    .toLowerCase()
    .trim()
    .replace(/^microsoft\s+/, "")
    .replace(/\s+/g, " ");
};

// Calculate Job Matching Score
const calculateMatchScore = (job, profile) => {
  const jobSkills = (job.skills || []).map(normalizeSkill);

  const userSkills = (profile.skills || []).map(normalizeSkill);

  // Find matching skills
  const matchedSkills = jobSkills.filter((skill) =>
    userSkills.includes(skill)
  );

  // Calculate skill match percentage
  const skillScore =
    jobSkills.length > 0
      ? (new Set(matchedSkills).size / new Set(jobSkills).size) * 100
      : 0;

  // Calculate budget score
  const budgetScore =
    job.jobType === "Hourly"
      ? job.hourlyRate >= profile.hourlyRate
        ? 100
        : 0
      : job.budget >= profile.minimumBudget
        ? 100
        : 0;

  // Calculate final score
  const finalScore = skillScore * 0.8 + budgetScore * 0.2;

  return {
    matchScore: Math.round(finalScore),
    skillScore: Math.round(skillScore),
    budgetScore,
    matchedSkills: [...new Set(matchedSkills)],
  };
};

module.exports = { calculateMatchScore };