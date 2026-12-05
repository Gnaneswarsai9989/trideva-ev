import "dotenv/config";

const useLocalDb = process.env.USE_LOCAL_DB === "true";

const required = ["JWT_SECRET", ...(useLocalDb ? [] : ["MONGO_URI"])];
for (const key of required) {
  if (!process.env[key]) {
    console.error(`✖ Missing required environment variable: ${key} (see backend/.env.example)`);
    process.exit(1);
  }
}

export const env = {
  nodeEnv: process.env.NODE_ENV || "development",
  isProd: process.env.NODE_ENV === "production",
  port: Number(process.env.PORT) || 5000,
  mongoUri: process.env.MONGO_URI,
  useLocalDb,
  localDbPort: Number(process.env.LOCAL_DB_PORT) || 27018,
  jwtSecret: process.env.JWT_SECRET,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "7d",
  clientUrls: (process.env.CLIENT_URL || "http://localhost:8080")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean),
  cloudinary: {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME || "",
    apiKey: process.env.CLOUDINARY_API_KEY || "",
    apiSecret: process.env.CLOUDINARY_API_SECRET || "",
    get enabled() {
      return Boolean(this.cloudName && this.apiKey && this.apiSecret);
    },
  },
  smtp: {
    host: process.env.SMTP_HOST || "",
    port: Number(process.env.SMTP_PORT) || 587,
    user: process.env.SMTP_USER || "",
    pass: process.env.SMTP_PASS || "",
    from: process.env.SMTP_FROM || process.env.SMTP_USER || "",
    notify: process.env.NOTIFY_EMAIL || process.env.SMTP_USER || "",
    get enabled() {
      return Boolean(this.host && this.user && this.pass);
    },
  },
  admin: {
    name: process.env.ADMIN_NAME || "Administrator",
    email: process.env.ADMIN_EMAIL,
    password: process.env.ADMIN_PASSWORD,
    resetPassword: process.env.ADMIN_RESET_PASSWORD === "true",
  },
};
