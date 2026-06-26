import { Request, Response, NextFunction } from "express";
import { z } from "zod";

// --- Enterprise Lightweight Rate-Limiter Engine ---
interface RateLimitBucket {
  count: number;
  resetAt: number;
}

const rateLimitStore: Record<string, RateLimitBucket> = {};

export function createRateLimiter(limit: number, windowMs: number) {
  return (req: Request, res: Response, next: NextFunction) => {
    // Determine client identifier safely
    const ip = (req.headers["x-forwarded-for"] as string) || req.socket.remoteAddress || "anonymous-ip";
    const now = Date.now();

    const bucket = rateLimitStore[ip];
    if (!bucket || now > bucket.resetAt) {
      rateLimitStore[ip] = {
        count: 1,
        resetAt: now + windowMs
      };
      return next();
    }

    bucket.count++;
    if (bucket.count > limit) {
      const waitMs = bucket.resetAt - now;
      return res.status(429).json({
        error: "Refused connection due to density restrictions.",
        message: "You are making too many requests. Please wait before submitting more regulatory data.",
        retryAfterMs: waitMs
      });
    }

    next();
  };
}

// Global sanitization helper to extract any HTML payload injection risks to prevent XSS-style breaches
export function sanitizeText(input: string): string {
  if (typeof input !== "string") return input;
  return input
    .replace(/<script[^>]*>([\s\S]*?)<\/script>/gi, "")
    .replace(/<\/?[^>]+(>|$)/g, "") // Strip raw tags
    .trim();
}

export function sanitizeRequestPayload(req: Request, _res: Response, next: NextFunction) {
  if (req.body && typeof req.body === "object") {
    for (const key in req.body) {
      if (typeof req.body[key] === "string") {
        req.body[key] = sanitizeText(req.body[key]);
      } else if (Array.isArray(req.body[key])) {
        req.body[key] = req.body[key].map((item: any) => 
          typeof item === "string" ? sanitizeText(item) : item
        );
      }
    }
  }
  next();
}

// --- Strict Request Schemas (Using Zod) ---

// User schemas
export const RegisterSchema = z.object({
  email: z.string().email({ message: "Invalid email format supplied." }).max(255),
  password: z.string()
    .min(8, { message: "Password must have at least 8 characters." })
    .regex(/[A-Z]/, { message: "Password must contain at least one uppercase letter." })
    .regex(/[a-z]/, { message: "Password must contain at least one lowercase letter." })
    .regex(/[0-9]/, { message: "Password must contain at least one number." })
    .regex(/[^A-Za-z0-9]/, { message: "Password must contain at least one special character." })
    .max(100),
  fullName: z.string().min(2, { message: "Legal fullname should be at least 2 characters." }).max(150)
});

export const LoginSchema = z.object({
  email: z.string().email({ message: "Invalid email format." }),
  password: z.string().min(1, { message: "Password is an essential field." })
});

export const ChangePasswordSchema = z.object({
  currentPassword: z.string().min(1, { message: "Current password is required." }),
  newPassword: z.string()
    .min(8, { message: "Password must have at least 8 characters." })
    .regex(/[A-Z]/, { message: "Password must contain at least one uppercase letter." })
    .regex(/[a-z]/, { message: "Password must contain at least one lowercase letter." })
    .regex(/[0-9]/, { message: "Password must contain at least one number." })
    .regex(/[^A-Za-z0-9]/, { message: "Password must contain at least one special character." })
    .max(100)
});

// Estimation schemas
export const GenerateEstimationSchema = z.object({
  projectName: z.string().min(3, { message: "Project Name must be at least 3 characters." }).max(255),
  projectType: z.string().min(2, { message: "Project Type selection is mandatory." }),
  location: z.string().min(3, { message: "Real location or state details are required." }),
  regulatoryAuthority: z.string().min(2, { message: "Authorized regulatory division is required." }),
  requiredApprovals: z.array(z.string()).default([]),
  projectDescription: z.string().min(10, { message: "Provide a complete project description for thorough assessment." }),
  startDate: z.string().optional().nullable(),
  notes: z.string().optional().nullable()
});

// Feedback schemas
export const FeedbackSchema = z.object({
  email: z.string().email({ message: "Invalid email address style." }),
  feedbackText: z.string().min(5, { message: "Feedback must contain constructive text (min 5 characters)." }),
  rating: z.number().min(1).max(5),
  recommendScore: z.number().min(1).max(10).optional().default(10),
  category: z.string().optional().default("General Information")
});

// Custom Template schemas
export const CreateTemplateSchema = z.object({
  name: z.string().min(3, { message: "Template Name must be at least 3 characters." }),
  description: z.string().min(5, { message: "Constructive template description is required." }),
  projectType: z.string().min(2, { message: "Project Type is mandatory." }),
  location: z.string().min(3, { message: "Target state or region is required." }),
  regulatoryAuthority: z.string().min(2, { message: "Auditing authority identifier is mandatory." }),
  requiredApprovals: z.array(z.string()).default([]),
  projectDescription: z.string().min(10, { message: "Comprehensive project blueprint text is required." }),
  additionalNotes: z.string().optional().nullable(),
  estimatedTimeline: z.string().default("12–18 Months"),
  riskLevel: z.string().default("Medium Risk"),
  riskScore: z.number().min(1).max(100).default(50)
});

// General Validator Middleware helper
export function validateRequestBody(schema: z.ZodSchema) {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      req.body = schema.parse(req.body);
      next();
    } catch (error: any) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({
          error: "Payload validation failure.",
          validationErrors: error.issues.map(err => ({
            field: err.path.join("."),
            message: err.message
          }))
        });
      }
      return res.status(500).json({ error: "System encountered validation logic issues." });
    }
  };
}

export const GeminiResponseSchema = z.object({
  estimatedTimeline: z.enum(["8–12 Months", "12–18 Months", "18–24 Months"]).or(z.string()).optional(),
  expectedApprovalDate: z.string().min(5).optional(),
  riskLevel: z.enum(["Low Risk", "Medium Risk", "High Risk"]).or(z.string()),
  riskScore: z.number().min(1).max(100),
  complexityScore: z.number().min(1).max(100),
  confidencePercentage: z.number().min(1).max(100).optional(),
  confidenceLevel: z.enum(["High", "Medium", "Low"]).or(z.string()).optional(),
  confidenceExplanation: z.string().optional(),
  historicalSimilarityScore: z.number().optional(),
  validationStatus: z.string().optional(),
  historicalDataMatch: z.string().optional(),
  regulatoryBenchmarkMatch: z.string().optional(),
  similarProjectMatch: z.string().optional(),
  calculationConsistency: z.string().optional(),
  keyFactors: z.array(z.string()).optional(),
  riskAdjustments: z.string().optional(),
  regulatoryDependencies: z.string().optional(),
  phases: z.array(z.object({
    name: z.string().min(1),
    duration: z.string().min(1),
    description: z.string().min(1)
  })).optional(),
  potentialDelays: z.array(z.object({
    factor: z.string().min(1),
    risk: z.string().min(1),
    duration: z.string().min(1)
  })),
  recommendations: z.array(z.string()),
  suggestedNextSteps: z.array(z.object({
    task: z.string().min(1),
    timeframe: z.string().min(1),
    priority: z.string().min(1)
  }))
});
