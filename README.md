# MERN Upwork Opportunity Agent

A MERN stack web application that helps freelancers match Upwork job opportunities with their skills and budget, manage job statuses, generate proposal drafts, and receive Gmail alerts for high-match jobs.

> Note: Version 1 does not auto-submit proposals on Upwork. Proposal generation uses a template-based draft generator.

## Features
- User authentication (Register, Login, Logout) with JWT and bcrypt
- Freelancer profile management (skills, hourly rate, experience level, minimum budget, match threshold)
- Manual job creation and pasted job description import
- Weighted matching score (80% skills match + 20% budget match)
- Automated Gmail notifications via Nodemailer with duplicate alert prevention
- Template-based proposal generation, editing, and saving
- Job status tracking (New, Matched, Rejected, Applied)
## Demo Video
[Watch Upwork Opportunity Agent Demo on YouTube]https://youtube.com/shorts/mbpGsU1wlZ0?feature=share

## Tech Stack
- Frontend: React (Vite), Axios
- Backend: Node.js, Express.js
- Database: MongoDB Atlas, Mongoose
- Security & Email: JWT, bcryptjs, Nodemailer, dotenv

## Run Locally
1. Install dependencies in `server` and `client` using `npm install`.
2. Copy `server/.env.example` to `server/.env` and add your MongoDB URI, JWT secret, and Gmail credentials.
3. Start backend: `cd server && node index.js`
4. Start frontend: `cd client && npm run dev`
