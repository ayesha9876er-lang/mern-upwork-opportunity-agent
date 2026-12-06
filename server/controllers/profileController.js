const Profile = require("../models/Profile");

// Get User Profile
const getProfile = async (req, res) => {
  try {
    let profile = await Profile.findOne({ user: req.user.id });

    if (!profile) {
      profile = await Profile.create({
        user: req.user.id,
      });
    }

    res.status(200).json(profile);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update User Profile
const updateProfile = async (req, res) => {
  try {
    const {
      skills,
      hourlyRate,
      experienceLevel,
      jobPreferences,
      minimumBudget,
      matchThreshold,
    } = req.body;

    let profile = await Profile.findOne({ user: req.user.id });

    if (!profile) {
      profile = await Profile.create({
        user: req.user.id,
      });
    }

    profile.skills = skills ?? profile.skills;
    profile.hourlyRate = hourlyRate ?? profile.hourlyRate;
    profile.experienceLevel = experienceLevel ?? profile.experienceLevel;
    profile.jobPreferences = jobPreferences ?? profile.jobPreferences;
    profile.minimumBudget = minimumBudget ?? profile.minimumBudget;
    profile.matchThreshold = matchThreshold ?? profile.matchThreshold;

    const updatedProfile = await profile.save();

    res.status(200).json({
      message: "Profile updated successfully",
      profile: updatedProfile,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getProfile,
  updateProfile,
};