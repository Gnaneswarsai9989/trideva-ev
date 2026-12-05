import { Router } from "express";
import rateLimit from "express-rate-limit";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { upload, uploadVideo } from "../middleware/upload.js";
import * as v from "../utils/validators.js";
import * as auth from "../controllers/auth.controller.js";
import * as products from "../controllers/product.controller.js";
import * as enquiries from "../controllers/enquiry.controller.js";
import * as messages from "../controllers/message.controller.js";
import * as content from "../controllers/content.controller.js";
import * as users from "../controllers/user.controller.js";
import { settingsSchema } from "../models/Setting.js";
import { storeImages } from "../utils/images.js";
import * as stats from "../controllers/stats.controller.js";

const router = Router();

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { message: "Too many sign-in attempts. Try again in 15 minutes." },
});

const publicFormLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 20,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { message: "Too many submissions. Please try again later." },
});

router.get("/health", (_req, res) => res.json({ status: "ok", time: new Date().toISOString() }));

// ── Auth ────────────────────────────────────────────────
router.post("/auth/login", loginLimiter, validate(v.loginSchema), auth.login);
router.post("/auth/logout", auth.logout);
router.get("/auth/me", requireAuth, auth.me);
router.patch("/auth/profile", requireAuth, validate(v.updateProfileSchema), auth.updateProfile);
router.patch("/auth/password", requireAuth, validate(v.changePasswordSchema), auth.changePassword);

// ── Public ──────────────────────────────────────────────
router.get("/products", products.listPublic);
router.get("/products/:slug", products.getPublic);
router.get("/settings", content.readSettings);
router.get("/content/:type", content.contentType, content.listPublic);
router.post("/enquiries", publicFormLimiter, validate(v.enquirySchema), enquiries.create);
router.post("/messages", publicFormLimiter, validate(v.messageSchema), messages.create);

// ── Admin ───────────────────────────────────────────────
const admin = Router();
admin.use(requireAuth, requireRole("admin", "editor"));

admin.get("/stats", stats.overview);

admin.post("/uploads", upload.array("images", 10), storeImages, products.uploadImages);
admin.post("/uploads/video", uploadVideo.single("video"), storeImages, products.uploadVideo);

admin.get("/products", products.listAdmin);
admin.post("/products", upload.single("imageFile"), validate(v.productSchema), storeImages, products.create);
admin.patch("/products/:id", upload.single("imageFile"), validate(v.productUpdateSchema), storeImages, products.update);
admin.delete("/products/:id", requireRole("admin"), products.remove);

admin.get("/enquiries", enquiries.list);
admin.get("/enquiries/export", enquiries.exportCsv);
admin.get("/enquiries/:id", enquiries.getOne);
admin.patch("/enquiries/:id", validate(v.enquiryUpdateSchema), enquiries.update);
admin.delete("/enquiries/:id", requireRole("admin"), enquiries.remove);

admin.get("/messages", messages.list);
admin.patch("/messages/:id", validate(v.messageUpdateSchema), messages.update);
admin.delete("/messages/:id", requireRole("admin"), messages.remove);

admin.patch("/settings", validate(settingsSchema), content.saveSettings);
admin.get("/content/:type", content.contentType, content.listAdmin);
admin.post("/content/:type", content.contentType, content.validateNew, content.create);
admin.patch("/content/:type/:id", content.contentType, content.validateUpdate, content.update);
admin.delete("/content/:type/:id", requireRole("admin"), content.contentType, content.remove);

admin.get("/integrations", requireRole("admin"), content.integrations);
admin.post("/integrations/test-email", requireRole("admin"), content.testEmail);

admin.get("/users", requireRole("admin"), users.list);
admin.post("/users", requireRole("admin"), validate(v.userCreateSchema), users.create);
admin.patch("/users/:id", requireRole("admin"), validate(v.userUpdateSchema), users.update);
admin.delete("/users/:id", requireRole("admin"), users.remove);

router.use("/admin", admin);

export default router;
