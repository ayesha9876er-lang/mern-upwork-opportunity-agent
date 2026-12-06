const mongoose = require("mongoose");

const jobSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },

    description: {
      type: String,
      required: true,
    },

    clientName: {
      type: String,
      default: "Unknown",
    },

    budget: {
      type: Number,
      default: 0,
    },

    hourlyRate: {
      type: Number,
      default: 0,
    },

    jobType: {
      type: String,
      enum: ["Fixed", "Hourly"],
      default: "Fixed",
    },

    skills: {
      type: [String],
      default: [],
    },

    source: {
      type: String,
      default: "Manual",
    },

    sourceUrl: {
      type: String,
      default: "",
    },

    matchScore: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },

    status: {
      type: String,
      enum: ["New", "Matched", "Rejected", "Applied"],
      default: "New",
    },

    proposalDraft: {
      type: String,
      default: "",
    },
    emailNotifiedAt: {
  type: Date,
  default: null,
},
  },
  { timestamps: true }
);

module.exports = mongoose.model("Job", jobSchema);