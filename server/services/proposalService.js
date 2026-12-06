const generateProposal = async (job, profile) => {
  const jobSkills = job.skills || [];
  const userSkills = profile.skills || [];

  const matchedSkills = jobSkills.filter((skill) =>
    userSkills.some(
      (userSkill) =>
        userSkill.toLowerCase().replace(/^microsoft\s+/, "") ===
        skill.toLowerCase().replace(/^microsoft\s+/, "")
    )
  );

  const skillsText =
    matchedSkills.length > 0
      ? matchedSkills.join(", ")
      : userSkills.slice(0, 4).join(", ");

  const proposal = `
Hello,

I am interested in your project: ${job.title}.

I have skills in ${skillsText}, which are relevant to your project requirements.

After reviewing your job description, I understand that you need assistance with:

${job.description}

I can help you with this project by using my knowledge of data analysis, reporting, and visualization tools. I will focus on understanding your requirements and delivering organized, accurate work.

I would be happy to discuss your project requirements and understand your expectations in more detail.

Thank you for considering my proposal.

Best regards
`;

  return proposal.trim();
};

module.exports = { generateProposal };
