const mongoose = require("mongoose");

const profileSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },

    skills: {
      type: [String],
      default: [
        "Microsoft Power BI",
        "Microsoft Excel",
        "SQL",
        "Tableau",
        "Alteryx",
        "Microsoft Fabric",
        "Smartsheet",
        "Data Analysis",
        "Data Analytics",
        "Data Visualization",
      ],
    },

    hourlyRate: {
      type: Number,
      default: 0,
    },

    experienceLevel: {
      type: String,
      enum: ["Entry", "Intermediate", "Expert"],
      default: "Entry",
    },

    jobPreferences: {
      type: [String],
      default: ["Data Analysis", "Business Intelligence", "Dashboard Development"],
    },

    minimumBudget: {
      type: Number,
      default: 0,
    },

    matchThreshold: {
      type: Number,
      default: 70,
      min: 0,
      max: 100,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Profile", profileSchema);