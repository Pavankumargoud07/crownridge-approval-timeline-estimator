import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";
import { initDatabase } from "./server/db.js";
import { 
  generateEstimation, 
  getEstimations, 
  getEstimationById, 
  deleteEstimation, 
  getTemplates, 
  createTemplate, 
  submitFeedback, 
  getLiveAnalytics 
} from "./server/api.js";
import {
  createRateLimiter,
  sanitizeRequestPayload,
  validateRequestBody,
  GenerateEstimationSchema,
  FeedbackSchema,
  CreateTemplateSchema,
  RegisterSchema,
  LoginSchema
} from "./server/security.js";
import {
  authenticateToken,
  handleRegister,
  handleLogin,
  handleForgotPassword,
  handleResetPassword,
  handleChangePassword,
  handleUpdateProfile,
  handleCurrentUserDetails
} from "./server/auth.js";

dotenv.config();

const app = express();
app.use(express.json());
// Global request sanitizer middleware to shield DB and AI routes
app.use(sanitizeRequestPayload);

// ============================ AUTHENTICATION ENDPOINTS ================================
app.post("/api/auth/register", createRateLimiter(20, 60 * 1000), validateRequestBody(RegisterSchema), handleRegister);
app.post("/api/auth/login", createRateLimiter(30, 60 * 1000), validateRequestBody(LoginSchema), handleLogin);
app.post("/api/auth/forgot-password", createRateLimiter(10, 60 * 1000), handleForgotPassword);
app.post("/api/auth/reset-password", createRateLimiter(10, 60 * 1000), handleResetPassword);

// Protected Auth Routes
app.post("/api/auth/change-password", authenticateToken, handleChangePassword);
app.put("/api/auth/profile", authenticateToken, handleUpdateProfile);
app.get("/api/auth/me", authenticateToken, handleCurrentUserDetails);

// ============================ ESTIMATION PIPELINES =====================================
// Custom structured AI generator
app.post("/api/estimations/generate", authenticateToken, createRateLimiter(15, 60 * 1000), validateRequestBody(GenerateEstimationSchema), generateEstimation);

// Alias Route for backwards compatibility with legacy client integrations
app.post("/api/estimate", authenticateToken, createRateLimiter(15, 60 * 1000), validateRequestBody(GenerateEstimationSchema), generateEstimation);

// Fetch saved reports list
app.get("/api/estimations", authenticateToken, getEstimations);

// Retrieve details for specific reports
app.get("/api/estimations/:id", authenticateToken, getEstimationById);

// Delete/Purge history records
app.delete("/api/estimations/:id", authenticateToken, deleteEstimation);

// ============================ TEMPLATE SERVICES =======================================
app.get("/api/templates", authenticateToken, getTemplates);
app.post("/api/templates", authenticateToken, createRateLimiter(10, 60 * 1000), validateRequestBody(CreateTemplateSchema), createTemplate);

// ============================ FEEDBACK SERVICES =======================================
app.post("/api/feedback", authenticateToken, createRateLimiter(20, 60 * 1000), validateRequestBody(FeedbackSchema), submitFeedback);

// ============================ ANALYTICS STATISTICS ====================================
app.get("/api/analytics", authenticateToken, getLiveAnalytics);


// ============================ API 404 & GLOBAL ERROR HANDLERS =========================
// Capture all invalid API routes and respond with JSON (never falling back to Vite/static index.html)
app.all("/api/*", (req, res) => {
  console.warn(`⚠️ [API] 404 Attempted on non-existent API endpoint: ${req.method} ${req.originalUrl}`);
  res.status(404).json({
    error: "API Endpoint Not Found",
    message: `The requested endpoint ${req.method} ${req.originalUrl} does not exist on this server. All paths must be verified.`
  });
});

// Global Express Error-handling Middleware for API or general router exceptions
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error("❌ [Server Error] Unhandled Exception:", err);
  const status = err.status || err.statusCode || 500;
  res.status(status).json({
    error: err.name || "Internal Server Error",
    message: err.message || "An unexpected error occurred during operation processing.",
    details: err.details || undefined
  });
});


// ========================== COMPILATION & DEV ROUTING ENGINE ==========================
async function startServer() {
  const PORT = 3000;

  // Initialize Core Relational / Memory Database
  try {
    await initDatabase();
  } catch (err) {
    console.error("Database initialization failed. Booting server with offline telemetry mode:", err);
  }

  // Handle Hot Module asset serving or production server static mounts
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    console.log("🚀 Vite hot dev-server asset routing enabled on Port 3000.");
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
    console.log("📦 Production assets mounted directly from dist/ bundle.");
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Crownridge LLP backend running on port ${PORT}`);
  });
}

startServer();
