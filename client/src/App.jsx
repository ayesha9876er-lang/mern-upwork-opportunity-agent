import { useState, useEffect } from "react";
import axios from "axios";
import "./App.css";

const API =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const DEFAULT_PROFILE = {
  skills: [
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
  hourlyRate: 10,
  experienceLevel: "Entry",
  jobPreferences: [
    "Data Analysis",
    "Business Intelligence",
    "Dashboard Development",
  ],
  minimumBudget: 50,
  matchThreshold: 70,
};

function App() {
  const [token, setToken] = useState(
    localStorage.getItem("token") || ""
  );

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isRegister, setIsRegister] = useState(false);

  const [jobs, setJobs] = useState([]);
  const [showJobForm, setShowJobForm] = useState(false);
  const [jobPasteText, setJobPasteText] = useState("");

  const [newJob, setNewJob] = useState({
    title: "",
    description: "",
    clientName: "",
    budget: 0,
    jobType: "Fixed",
    skills: "",
    sourceUrl: "",
  });
  const [proposals, setProposals] = useState({});

  const [profile, setProfile] = useState(DEFAULT_PROFILE);
  const [newSkill, setNewSkill] = useState("");
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileMessage, setProfileMessage] = useState("");

  const [loading, setLoading] = useState(false);
  const [updatingStatusId, setUpdatingStatusId] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const authHeaders = {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };

  // Load jobs from MongoDB
  const loadJobs = async (currentToken = token) => {
    try {
      const response = await axios.get(`${API}/jobs`, {
        headers: {
          Authorization: `Bearer ${currentToken}`,
        },
      });

      setJobs(response.data.jobs || []);
      setError("");
    } catch (err) {
      console.error(
        "LOAD JOBS ERROR:",
        err.response?.status,
        err.response?.data || err.message
      );

      setError(
        err.response?.data?.message || "Could not load jobs."
      );
    }
  };

  // Load profile from MongoDB
  const loadProfile = async (currentToken = token) => {
    try {
      const response = await axios.get(`${API}/profile`, {
        headers: {
          Authorization: `Bearer ${currentToken}`,
        },
      });

      setProfile({
        ...DEFAULT_PROFILE,
        ...response.data,
      });
    } catch (err) {
      console.error(
        "LOAD PROFILE ERROR:",
        err.response?.data || err.message
      );
    }
  };

  // Save profile to MongoDB
  const saveProfile = async () => {
    setProfileLoading(true);
    setProfileMessage("");

    try {
      const response = await axios.put(
        `${API}/profile`,
        profile,
        authHeaders
      );

      setProfile({
        ...DEFAULT_PROFILE,
        ...response.data.profile,
      });

      setProfileMessage("Profile saved successfully!");
    } catch (err) {
      console.error(
        "SAVE PROFILE ERROR:",
        err.response?.data || err.message
      );

      setProfileMessage(
        err.response?.data?.message || "Could not save profile."
      );
    } finally {
      setProfileLoading(false);
    }
  };

  // Load dashboard data whenever user logs in
  useEffect(() => {
    if (token) {
      loadJobs(token);
      loadProfile(token);
    }
  }, [token]);

  // Add a new skill
  const addSkill = () => {
    const skill = newSkill.trim();

    if (!skill) return;

    const alreadyExists = profile.skills.some(
      (item) => item.toLowerCase() === skill.toLowerCase()
    );

    if (alreadyExists) {
      setProfileMessage("This skill already exists.");
      return;
    }

    setProfile({
      ...profile,
      skills: [...profile.skills, skill],
    });

    setNewSkill("");
    setProfileMessage("");
  };

  // Remove a skill
  const removeSkill = (skillToRemove) => {
    setProfile({
      ...profile,
      skills: profile.skills.filter(
        (skill) => skill !== skillToRemove
      ),
    });
  };

  // Login and Register
  const handleAuth = async (event) => {
    event.preventDefault();

    setError("");
    setMessage("");
    setLoading(true);

    try {
      const endpoint = isRegister
        ? "/auth/register"
        : "/auth/login";

      const body = isRegister
        ? { name, email, password }
        : { email, password };

      const response = await axios.post(
        `${API}${endpoint}`,
        body
      );

      const newToken = response.data.token;

      localStorage.setItem("token", newToken);
      setToken(newToken);

      setMessage(
        isRegister
          ? "Account created successfully!"
          : "Login successful!"
      );
    } catch (err) {
      setError(
        err.response?.data?.message || "Authentication failed."
      );
    } finally {
      setLoading(false);
    }
  };

  // Parse pasted Upwork job details
  const handleParseJob = () => {
    const text = jobPasteText.trim();

    if (!text) {
      setError("Please paste a job description first.");
      return;
    }

    const lines = text
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);

    const title =
      lines.find((line) =>
        /power bi|excel|data analyst|tableau|sql/i.test(line)
      ) || lines[0];

    const urlMatch = text.match(/https?:\/\/[^\s]+/i);
    const clientMatch = text.match(/Client(?: Name)?\s*:\s*(.+)/i);
    const clientName = clientMatch ? clientMatch[1].trim() : "Unknown";

    // Detect budget amount
    const budgetMatch = text.match(
      /\$\s?([\d,]+(?:\.\d{1,2})?)/i
    );

    // Detect job type
    const jobType = /\bhourly\b/i.test(text)
      ? "Hourly"
      : "Fixed";

    const skillOptions = [
      "Power BI",
      "Microsoft Excel",
      "Excel",
      "SQL",
      "Tableau",
      "Alteryx",
      "Microsoft Fabric",
      "Smartsheet",
      "Power Query",
      "Data Analysis",
      "Data Analytics",
      "Data Visualization",
      "Data Modeling",
      "Business Intelligence",
    ];

    const foundSkills = skillOptions.filter((skill) =>
      text.toLowerCase().includes(skill.toLowerCase())
    );

    setNewJob((previous) => ({
      ...previous,
      title,
      clientName,
      description: text,
      budget: budgetMatch
        ? Number(budgetMatch[1].replace(/,/g, ""))
        : 0,
      jobType: jobType,
      skills: foundSkills.join(", "),
      sourceUrl: urlMatch ? urlMatch[0] : "",
    }));

    setShowJobForm(true);
    setError("");
    setMessage("Job details extracted. Please review them before adding.");
  };

  // Add new job
  const handleAddJob = async (event) => {
    event.preventDefault();

    try {
      setLoading(true);
      setError("");
      setMessage("");

      const jobData = {
        ...newJob,
        budget: Number(newJob.budget),
        skills: newJob.skills
          .split(",")
          .map((skill) => skill.trim())
          .filter(Boolean),
        source: "Manual",
      };

      await axios.post(
        `${API}/jobs`,
        jobData,
        authHeaders
      );

      setMessage("Job added successfully!");

      setNewJob({
        title: "",
        description: "",
        clientName: "",
        budget: 0,
        jobType: "Fixed",
        skills: "",
        sourceUrl: "",
      });

      setShowJobForm(false);
      await loadJobs(token);
    } catch (err) {
      setError(
        err.response?.data?.message || "Could not add job."
      );
    } finally {
      setLoading(false);
    }
  };

  // Match jobs
  const handleMatchJobs = async () => {
    try {
      setLoading(true);
      setMessage("");
      setError("");

      const response = await axios.get(
        `${API}/jobs/match`,
        authHeaders
      );

      await loadJobs(token);

      setMessage(
        `Job matching completed! ${response.data.totalJobs} jobs checked.`
      );
    } catch (err) {
      setError(
        err.response?.data?.message || "Could not match jobs."
      );
    } finally {
      setLoading(false);
    }
  };

  // Update job status
  const handleUpdateJobStatus = async (jobId, status) => {
    try {
      setUpdatingStatusId(jobId);
      setError("");
      setMessage("");

      const response = await axios.put(
        `${API}/jobs/${jobId}/status`,
        { status },
        authHeaders
      );

      setJobs((previousJobs) =>
        previousJobs.map((job) =>
          job._id === jobId ? response.data.job : job
        )
      );

      setMessage("Job status updated successfully!");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Could not update job status."
      );
    } finally {
      setUpdatingStatusId("");
    }
  };

  // Save edited proposal
  const handleSaveProposal = async (jobId, proposalDraft) => {
    try {
      setLoading(true);
      setError("");
      setMessage("");

      const response = await axios.put(
        `${API}/jobs/${jobId}/proposal`,
        { proposalDraft },
        authHeaders
      );

      await loadJobs(token);
      setMessage(response.data.message);
    } catch (err) {
      setError(
        err.response?.data?.message || "Could not save proposal."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateProposal = async (jobId) => {
    setError("");
    setMessage("");
    setLoading(true);

    try {
      const response = await axios.post(
        `${API}/jobs/${jobId}/proposal`,
        {},
        authHeaders
      );

      setProposals((previous) => ({
        ...previous,
        [jobId]: response.data.proposal,
      }));

      setMessage("Proposal generated and saved successfully!");
      await loadJobs();
    } catch (err) {
      setError(
        err.response?.data?.message || "Could not generate proposal."
      );
    } finally {
      setLoading(false);
    }
  };

  // Logout
  const handleLogout = () => {
    localStorage.removeItem("token");

    setToken("");
    setJobs([]);
    setProposals({});
    setProfile(DEFAULT_PROFILE);
    setMessage("");
    setError("");
    setProfileMessage("");
  };

  // Login screen
  if (!token) {
    return (
      <main className="auth-page">
        <form className="auth-card" onSubmit={handleAuth}>
          <div className="brand-icon">U</div>

          <h1>Upwork Opportunity Agent</h1>

          <p className="subtitle">
            Find relevant jobs and prepare better proposals.
          </p>

          {isRegister && (
            <label>
              Your name
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your name"
                required
              />
            </label>
          )}

          <label>
            Email
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              required
            />
          </label>

          <label>
            Password
            <div className="password-field">
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                required
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
          </label>

          {error && <p className="error">{error}</p>}
          {message && <p className="success">{message}</p>}

          <button className="primary-button" disabled={loading}>
            {loading
              ? "Please wait..."
              : isRegister
                ? "Create Account"
                : "Login"}
          </button>

          <button
            type="button"
            className="text-button"
            onClick={() => {
              setIsRegister(!isRegister);
              setError("");
              setMessage("");
            }}
          >
            {isRegister
              ? "Already have an account? Login"
              : "New here? Create an account"}
          </button>
        </form>
      </main>
    );
  }

  // Dashboard
  return (
    <main className="dashboard">
      <header className="topbar">
        <div>
          <div className="brand-name">UPWORK AGENT</div>
          <p>Freelance opportunity dashboard</p>
        </div>

        <button className="logout-button" onClick={handleLogout}>
          Logout
        </button>
      </header>

      <section className="welcome">
        <div>
          <span className="eyebrow">YOUR WORKSPACE</span>
          <h1>Find your next opportunity.</h1>
          <p>
            Review matching jobs and prepare tailored proposal drafts.
          </p>
        </div>

        <button
          className="secondary-button"
          onClick={() => loadJobs()}
        >
          Refresh Jobs
        </button>
        <button onClick={handleMatchJobs} disabled={loading}>
          {loading ? "Matching..." : "Match Jobs"}
        </button>

        <button
          className="primary-button"
          onClick={() => setShowJobForm(!showJobForm)}
        >
          {showJobForm ? "Cancel" : "+ Add New Job"}
        </button>

        {showJobForm && (
          <section className="job-card">
            <h2>Add New Job</h2>

            <form onSubmit={handleAddJob}>
              <h3>Import Job from Upwork</h3>

              <label>Paste Full Job Details</label>
              <textarea
                rows={8}
                value={jobPasteText}
                onChange={(e) => setJobPasteText(e.target.value)}
                placeholder="Paste the complete Upwork job title, description, budget, skills and link here..."
              />

              <button
                type="button"
                className="secondary-button"
                onClick={handleParseJob}
              >
                Extract Job Details
              </button>
              <label>Job Title</label>
              <input
                required
                value={newJob.title}
                onChange={(e) =>
                  setNewJob({ ...newJob, title: e.target.value })
                }
                placeholder="Enter job title"
              />

              <label>Job Description</label>
              <textarea
                required
                rows={5}
                value={newJob.description}
                onChange={(e) =>
                  setNewJob({ ...newJob, description: e.target.value })
                }
                placeholder="Paste job description"
              />

              <label>Client Name</label>
              <input
                value={newJob.clientName}
                onChange={(e) =>
                  setNewJob({ ...newJob, clientName: e.target.value })
                }
                placeholder="Enter client name"
              />

              <label>Fixed Budget (USD)</label>
              <input
                type="number"
                min="0"
                value={newJob.budget}
                onChange={(e) =>
                  setNewJob({ ...newJob, budget: e.target.value })
                }
              />

              <label>Job Type</label>
              <select
                value={newJob.jobType}
                onChange={(e) =>
                  setNewJob({ ...newJob, jobType: e.target.value })
                }
              >
                <option value="Fixed">Fixed</option>
                <option value="Hourly">Hourly</option>
              </select>

              <label>Skills (comma separated)</label>
              <input
                value={newJob.skills}
                onChange={(e) =>
                  setNewJob({ ...newJob, skills: e.target.value })
                }
                placeholder="Power BI, SQL, Excel"
              />

              <label>Upwork Job Link</label>
              <input
                type="url"
                value={newJob.sourceUrl}
                onChange={(e) =>
                  setNewJob({ ...newJob, sourceUrl: e.target.value })
                }
                placeholder="https://www.upwork.com/jobs/..."
              />

              <button
                type="submit"
                className="primary-button"
                disabled={loading}
              >
                {loading ? "Adding..." : "Add Job"}
              </button>
            </form>
          </section>
        )}
      </section>

      {error && <p className="notice error">{error}</p>}
      {message && <p className="notice success">{message}</p>}

      {/* Profile Settings */}
      <section className="jobs-section">
        <div className="section-heading">
          <div>
            <span className="eyebrow">YOUR ACCOUNT</span>
            <h2>Profile Settings</h2>
          </div>
        </div>

        <div className="job-card">
          <label>
            Your Skills
          </label>

          <div className="skill-list">
            {profile.skills.map((skill) => (
              <span key={skill}>
                {skill}{" "}
                <button
                  type="button"
                  onClick={() => removeSkill(skill)}
                  title={`Remove ${skill}`}
                  style={{
                    border: "none",
                    background: "transparent",
                    color: "#b42318",
                    cursor: "pointer",
                    fontWeight: "bold",
                  }}
                >
                  ×
                </button>
              </span>
            ))}
          </div>

          <div style={{ display: "flex", gap: "10px", marginTop: "15px" }}>
            <input
              value={newSkill}
              onChange={(e) => setNewSkill(e.target.value)}
              placeholder="Add a new skill"
              style={{
                flex: 1,
                minWidth: 0,
                padding: "12px",
                border: "1px solid #dce2ec",
                borderRadius: "8px",
              }}
            />

            <button
              type="button"
              className="secondary-button"
              onClick={addSkill}
            >
              Add Skill
            </button>
          </div>

          <div style={{ display: "grid", gap: "16px", marginTop: "25px" }}>
            <label>
              Hourly Rate (USD)
              <input
                type="number"
                min="0"
                value={profile.hourlyRate}
                onChange={(e) =>
                  setProfile({
                    ...profile,
                    hourlyRate: Number(e.target.value),
                  })
                }
                style={{
                  display: "block",
                  width: "100%",
                  padding: "12px",
                  marginTop: "8px",
                  border: "1px solid #dce2ec",
                  borderRadius: "8px",
                }}
              />
            </label>

            <label>
              Experience Level
              <select
                value={profile.experienceLevel}
                onChange={(e) =>
                  setProfile({
                    ...profile,
                    experienceLevel: e.target.value,
                  })
                }
                style={{
                  display: "block",
                  width: "100%",
                  padding: "12px",
                  marginTop: "8px",
                  border: "1px solid #dce2ec",
                  borderRadius: "8px",
                }}
              >
                <option value="Entry">Entry</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Expert">Expert</option>
              </select>
            </label>

            <label>
              Minimum Fixed Budget (USD)
              <input
                type="number"
                min="0"
                value={profile.minimumBudget}
                onChange={(e) =>
                  setProfile({
                    ...profile,
                    minimumBudget: Number(e.target.value),
                  })
                }
                style={{
                  display: "block",
                  width: "100%",
                  padding: "12px",
                  marginTop: "8px",
                  border: "1px solid #dce2ec",
                  borderRadius: "8px",
                }}
              />
            </label>

            <label>
              Minimum Match Score: {profile.matchThreshold}%
              <input
                type="range"
                min="0"
                max="100"
                value={profile.matchThreshold}
                onChange={(e) =>
                  setProfile({
                    ...profile,
                    matchThreshold: Number(e.target.value),
                  })
                }
                style={{
                  display: "block",
                  width: "100%",
                  marginTop: "12px",
                }}
              />
            </label>
          </div>

          {profileMessage && (
            <p className="notice success">{profileMessage}</p>
          )}

          <button
            className="primary-button"
            onClick={saveProfile}
            disabled={profileLoading}
            style={{ marginTop: "20px" }}
          >
            {profileLoading ? "Saving..." : "Save Profile"}
          </button>
        </div>
      </section>

      {/* Statistics */}
      <section className="stats">
        <div className="stat-card">
          <span>Total jobs</span>
          <strong>{jobs.length}</strong>
        </div>

        <div className="stat-card">
          <span>Matched jobs</span>
          <strong>
            {jobs.filter((job) => job.status === "Matched").length}
          </strong>
        </div>

        <div className="stat-card">
          <span>Proposal drafts</span>
          <strong>
            {jobs.filter(
              (job) => job.proposalDraft || proposals[job._id]
            ).length}
          </strong>
        </div>
      </section>

      {/* Jobs */}
      <section className="jobs-section">
        <div className="section-heading">
          <div>
            <span className="eyebrow">OPPORTUNITIES</span>
            <h2>Your jobs</h2>
          </div>

          <span className="job-count">{jobs.length} jobs</span>
        </div>

        {jobs.length === 0 ? (
          <div className="empty-state">
            <h3>No jobs found yet</h3>
            <p>
              Add a job through the backend API, then refresh this page.
            </p>
          </div>
        ) : (
          <div className="job-list">
            {jobs.map((job) => {
              const proposalText =
                proposals[job._id] ?? job.proposalDraft ?? "";

              return (
                <article className="job-card" key={job._id}>
                  <div className="job-card-top">
                    <div>
                      <div className="job-status-control">
                        <label htmlFor={`status-${job._id}`}>
                          Job Status
                        </label>

                        <select
                          id={`status-${job._id}`}
                          value={job.status || "New"}
                          disabled={updatingStatusId === job._id}
                          onChange={(e) =>
                            handleUpdateJobStatus(job._id, e.target.value)
                          }
                        >
                          <option value="New">New</option>
                          <option value="Matched">Matched</option>
                          <option value="Rejected">Rejected</option>
                          <option value="Applied">Applied</option>
                        </select>

                        {updatingStatusId === job._id && (
                          <small>Updating...</small>
                        )}
                      </div>

                      <h3>{job.title}</h3>

                      <p className="client-name">
                        Client: {job.clientName || "Unknown"}
                      </p>
                    </div>

                    <div className="match-score">
                      <strong>{job.matchScore || 0}%</strong>
                      <span>Match</span>
                    </div>
                  </div>

                  <p className="job-description">{job.description}</p>

                  <div className="job-meta">
                    <span>
                      Budget:{" "}
                      {job.jobType === "Hourly"
                        ? `$${job.hourlyRate || 0}/hr`
                        : `$${job.budget || 0}`}
                    </span>

                    <span>Type: {job.jobType || "Fixed"}</span>
                  </div>

                  <div className="skill-list">
                    {(job.skills || []).map((skill) => (
                      <span key={skill}>{skill}</span>
                    ))}
                  </div>

                  <button
                    className="primary-button generate-button"
                    onClick={() => handleGenerateProposal(job._id)}
                    disabled={loading}
                  >
                    {loading ? "Please wait..." : "Generate Proposal"}
                  </button>

                  {proposalText && (
                    <div className="proposal-area">
                      <label htmlFor={`proposal-${job._id}`}>
                        Proposal draft
                      </label>

                      <textarea
                        id={`proposal-${job._id}`}
                        value={proposalText}
                        onChange={(e) =>
                          setProposals((previous) => ({
                            ...previous,
                            [job._id]: e.target.value,
                          }))
                        }
                        rows={12}
                      />

                      <p className="helper-text">
                        You can edit this draft here. Review it carefully
                        before submitting it yourself on Upwork.
                      </p>
                      <button
                        className="primary-button"
                        onClick={() => handleSaveProposal(job._id, proposalText)}
                        disabled={loading}
                      >
                        {loading ? "Saving..." : "Save Proposal"}
                      </button>
                    </div>
                  )}

                  {job.sourceUrl && (
                    <a
                      className="job-link"
                      href={job.sourceUrl}
                      target="_blank"
                      rel="noreferrer"
                    >
                      Open job link
                    </a>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </section>

      <footer>
        Upwork Opportunity Agent · Human review before submission
      </footer>
    </main>
  );
}

export default App;

