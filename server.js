// Production entry point for hosts that run one Node.js app from the repository root
// (for example Hostinger). It starts the API, which also serves the built website.
// Settings come from the host's environment variables (see backend/.env.example).
import "./backend/src/index.js";
