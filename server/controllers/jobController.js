const Job = require("../models/Job");
const { generateProposal } = require("../services/proposalService");
const { sendEmail } = require("../services/emailService");
const Profile = require("../models/Profile");
const { calculateMatchScore } = require("../services/jobMatchingService");

// Create a new job
const createJob = async (req, res) => {
  try {
    const {
      title,
      description,
      clientName,
      budget,
      hourlyRate,
      jobType,
      skills,
      source,
      sourceUrl,
    } = req.body;

    if (!title || !description) {
      return res.status(400).json({
        message: "Job title and description are required",
      });
    }

    const job = await Job.create({
      title,
      description,
      clientName,
      budget,
      hourlyRate,
      jobType,
      skills,
      source,
      sourceUrl,
    });

    res.status(201).json({
      message: "Job created successfully",
      job,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get all jobs
const getJobs = async (req, res) => {
  try {
    const jobs = await Job.find().sort({ createdAt: -1 });

    res.status(200).json({
      count: jobs.length,
      jobs,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Match jobs with user's profile
const matchJobs = async (req, res) => {
  try {
    const profile = await Profile.findOne({ user: req.user.id });

    if (!profile) {
      return res.status(404).json({
        message: "User profile not found",
      });
    }

    const jobs = await Job.find();
    const matchedJobs = [];
    let emailsSent = 0;

    for (const job of jobs) {
      const result = calculateMatchScore(job, profile);

      console.log("PROFILE SKILLS:", profile.skills);
      console.log("JOB SKILLS:", job.skills);
      console.log("MATCH RESULT:", result);

      job.matchScore = result.matchScore;

      if (
        job.status !== "Applied" &&
        job.status !== "Rejected"
      ) {
        job.status =
          result.matchScore >= profile.matchThreshold
            ? "Matched"
            : "New";
      }

      await job.save();

      // Send email only for a new qualifying match
      if (
        result.matchScore >= profile.matchThreshold &&
        job.status === "Matched" &&
        !job.emailNotifiedAt
      ) {
        const emailMessage = `
Hello!

A new job matching your skills has been found.

Job Title: ${job.title}
Client: ${job.clientName}
Budget: ${job.budget}
Match Score: ${result.matchScore}%

Matched Skills: ${result.matchedSkills.join(", ")}

Job Description:
${job.description}

Job Link: ${job.sourceUrl || "Not available"}

Please review this job in your Upwork Agent dashboard.
Remember to review and submit your proposal manually.

Best Regards,
Upwork Opportunity Agent
        `;

        const emailSent = await sendEmail(
          process.env.EMAIL_USER,
          `New Job Match: ${job.title}`,
          emailMessage
        );

        if (emailSent) {
          job.emailNotifiedAt = new Date();
          await job.save();
          emailsSent++;
        }
      }

      matchedJobs.push({
        job,
        matchScore: result.matchScore,
        skillScore: result.skillScore,
        budgetScore: result.budgetScore,
        matchedSkills: result.matchedSkills,
      });
    }

    matchedJobs.sort(
      (a, b) => b.matchScore - a.matchScore
    );

    res.status(200).json({
      message: "Job matching completed successfully",
      totalJobs: matchedJobs.length,
      emailsSent,
      matchedJobs,
    });

  } catch (error) {
    console.error("JOB MATCHING ERROR:", error);

    res.status(500).json({
      message: error.message,
    });
  }
};

// Generate AI proposal for a job
const createJobProposal = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({
        message: "Job not found",
      });
    }

    const profile = await Profile.findOne({
      user: req.user.id,
    });

    if (!profile) {
      return res.status(404).json({
        message: "User profile not found",
      });
    }

    const proposal = await generateProposal(job, profile);

    job.proposalDraft = proposal;
    await job.save();

    res.status(200).json({
      message: "AI proposal generated successfully",
      proposal,
    });
  } catch (error) {
    console.error("PROPOSAL ERROR:", error.message);

    res.status(500).json({
      message: "Could not generate proposal",
      error: error.message,
    });
  }
};
// Save edited proposal
const saveJobProposal = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({
        message: "Job not found",
      });
    }

    const { proposalDraft } = req.body;

    if (
      typeof proposalDraft !== "string" ||
      !proposalDraft.trim()
    ) {
      return res.status(400).json({
        message: "Proposal cannot be empty",
      });
    }

    job.proposalDraft = proposalDraft;
    await job.save();

    console.log("PROPOSAL SAVED:", job.proposalDraft);

    res.status(200).json({
      message: "Proposal saved successfully!",
      proposalDraft: job.proposalDraft,
    });
  } catch (error) {
    console.error("SAVE PROPOSAL ERROR:", error);

    res.status(500).json({
      message: error.message,
    });
  }
};
// Update job status
const updateJobStatus = async (req, res) => {
  try {
    const { status } = req.body;

    const allowedStatuses = [
      "New",
      "Matched",
      "Rejected",
      "Applied",
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        message: "Invalid job status",
      });
    }

    const job = await Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({
        message: "Job not found",
      });
    }

    job.status = status;
    await job.save();

    res.status(200).json({
      message: "Job status updated successfully",
      job,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};


// Get one job by ID
const getJobById = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({
        message: "Job not found",
      });
    }

    res.status(200).json(job);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  createJob,
  getJobs,
  getJobById,
  matchJobs,
  createJobProposal,
  saveJobProposal,
  updateJobStatus,
};