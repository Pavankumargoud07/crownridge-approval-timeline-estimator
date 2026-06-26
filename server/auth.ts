import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { executeQuery, logAuditEvent } from "./db.js";

if (!process.env.JWT_SECRET) {
  throw new Error("JWT_SECRET environment variable is required");
}
const JWT_SECRET = process.env.JWT_SECRET;
const TOKEN_EXPIRY = "24h";

export interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    email: string;
    fullName: string;
    role: string;
  };
}

// ==========================================
// MIDDLEWARES
// ==========================================

export function authenticateToken(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];

  if (!token) {
    return res.status(401).json({ error: "Access denied. Private session token missing." });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as any;
    req.user = {
      id: decoded.id,
      email: decoded.email,
      fullName: decoded.fullName,
      role: decoded.role || "Project Analyst"
    };
    next();
  } catch (err) {
    return res.status(403).json({ error: "Session expired or invalid token key." });
  }
}

// Helper to sign JWT tokens
function signToken(user: { id: string; email: string; fullName: string; role: string }) {
  return jwt.sign(
    { id: user.id, email: user.email, fullName: user.fullName, role: user.role },
    JWT_SECRET,
    { expiresIn: TOKEN_EXPIRY }
  );
}

// ==========================================
// AUTH HANDLERS
// ==========================================

export async function handleRegister(req: Request, res: Response) {
  try {
    const { email, password, fullName, role } = req.body;

    const normalizedEmail = email.toLowerCase().trim();

    // Verify email uniqueness
    const existing = await executeQuery("SELECT id FROM users WHERE email = ?", [normalizedEmail]);
    if (existing && existing.length > 0) {
      return res.status(400).json({ error: "This email address is already registered in Crownridge database." });
    }

    // Password requirements verification (double check in controller)
    if (!password || password.length < 8) {
      return res.status(400).json({ error: "Password must have at least 8 characters." });
    }
    if (!/[A-Z]/.test(password) || !/[a-z]/.test(password) || !/[0-9]/.test(password) || !/[^A-Za-z0-9]/.test(password)) {
      return res.status(400).json({ 
        error: "Password must contain an uppercase letter, lowercase letter, number, and special character." 
      });
    }

    // Create unique ID
    const userId = `usr-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
    
    // Hash password securely with bcryptjs
    const passwordHash = await bcrypt.hash(password, 10);
    const userRole = role || "Project Analyst";

    // Insert user
    await executeQuery(
      "INSERT INTO users (id, email, password_hash, full_name, role) VALUES (?, ?, ?, ?, ?)",
      [userId, normalizedEmail, passwordHash, fullName, userRole]
    );

    await logAuditEvent(
      "USER_REGISTERED",
      normalizedEmail,
      `Registered user context created for ${fullName}`,
      JSON.stringify({ userId, role: userRole }),
      (req.headers["x-forwarded-for"] as string) || req.socket.remoteAddress || "local"
    );

    // Auto log in on successful registration
    const signedUser = { id: userId, email: normalizedEmail, fullName, role: userRole };
    const token = signToken(signedUser);

    return res.status(201).json({
      message: "Account registered successfully.",
      token,
      user: signedUser
    });

  } catch (err: any) {
    console.error("Registration error:", err);
    return res.status(500).json({ error: "Backend failed to process user registration." });
  }
}

export async function handleLogin(req: Request, res: Response) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: "Email address and password are required fields." });
    }

    const normalizedEmail = email.toLowerCase().trim();

    // Retrieve user details
    const rows = await executeQuery("SELECT * FROM users WHERE email = ?", [normalizedEmail]);
    if (!rows || rows.length === 0) {
      return res.status(401).json({ error: "Invalid email or matching credentials not found." });
    }

    const dbUser = rows[0];

    // Check credentials against salted hash using bcryptjs
    const match = await bcrypt.compare(password, dbUser.password_hash);
    if (!match) {
      return res.status(401).json({ error: "Invalid email or password combination." });
    }

    const signedUser = {
      id: dbUser.id,
      email: dbUser.email,
      fullName: dbUser.full_name,
      role: dbUser.role || "Project Analyst"
    };

    const token = signToken(signedUser);

    await logAuditEvent(
      "USER_LOGGED_IN",
      normalizedEmail,
      `User ${signedUser.fullName} successfully authenticated.`,
      null,
      (req.headers["x-forwarded-for"] as string) || req.socket.remoteAddress || "local"
    );

    return res.json({
      message: "Authentication successful.",
      token,
      user: signedUser
    });

  } catch (err: any) {
    console.error("Login endpoint error:", err);
    return res.status(500).json({ error: "System encountered an error during authentication." });
  }
}

// Temporary sandbox store for forgot password PINs
// Since we are running in sandboxed container, we mock-send PIN code via server logs & response
interface ResetCodeStore {
  email: string;
  code: string;
  expires: number;
}
const resetCodes: ResetCodeStore[] = [];

export async function handleForgotPassword(req: Request, res: Response) {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ error: "Email address is required." });
    }

    const normalizedEmail = email.toLowerCase().trim();

    const existing = await executeQuery("SELECT id, full_name FROM users WHERE email = ?", [normalizedEmail]);
    if (!existing || existing.length === 0) {
      // In high-security systems, keep error message ambiguous to prevent account enumeration, 
      // but for enterprise demo, verify existence for better developer/user guide!
      return res.status(404).json({ error: "No registered Crownridge account found with this email." });
    }

    const user = existing[0];
    const securePin = `RESET-${Math.floor(100000 + Math.random() * 90000).toString()}`;
    const codeExpiry = Date.now() + 15 * 60 * 1000; // 15 mins expiry

    // Save reset pin internally
    resetCodes.push({ email: normalizedEmail, code: securePin, expires: codeExpiry });

    console.log(`\n🔑 [CROWNRIDGE PASS RESET SECRET LOG]:\n   Applicant: ${user.full_name} (${normalizedEmail})\n   Bypass PIN: ${securePin}\n`);

    await logAuditEvent(
      "FORGOT_PASSWORD_REQUESTED",
      normalizedEmail,
      `A password reset bypass code was generated for ${user.full_name}.`,
      JSON.stringify({ code: securePin }),
      (req.headers["x-forwarded-for"] as string) || req.socket.remoteAddress || "local"
    );

    return res.json({
      message: "Security bypass PIN code has been successfully processed.",
      details: "For live testing with our sandboxed container environment, the system has logged and pre-filled the PIN on the reset page.",
      sandboxBypassCode: securePin,
      email: normalizedEmail
    });

  } catch (err) {
    console.error("Forgot password failure:", err);
    return res.status(500).json({ error: "Authentication server failed forgot password pipeline." });
  }
}

export async function handleResetPassword(req: Request, res: Response) {
  try {
    const { email, code, newPassword } = req.body;

    if (!email || !code || !newPassword) {
      return res.status(400).json({ error: "Please enter your email, validation PIN, and new password." });
    }

    const normalizedEmail = email.toLowerCase().trim();

    // Verify valid OTP code
    const index = resetCodes.findIndex(rc => rc.email === normalizedEmail && rc.code === code && rc.expires > Date.now());
    if (index === -1) {
      return res.status(400).json({ error: "The recovery code is invalid, mismatched, or has expired." });
    }

    // Password validation checks
    if (newPassword.length < 8) {
      return res.status(400).json({ error: "Password must have at least 8 characters." });
    }
    if (!/[A-Z]/.test(newPassword) || !/[a-z]/.test(newPassword) || !/[0-9]/.test(newPassword) || !/[^A-Za-z0-9]/.test(newPassword)) {
      return res.status(400).json({ 
        error: "Password must contain an uppercase letter, lowercase letter, number, and special character." 
      });
    }

    // Securely update database
    const passwordHash = await bcrypt.hash(newPassword, 10);
    await executeQuery("UPDATE users SET password_hash = ? WHERE email = ?", [passwordHash, normalizedEmail]);

    // Clean up used OTP pin Code
    resetCodes.splice(index, 1);

    await logAuditEvent(
      "USER_PASSWORD_RESET",
      normalizedEmail,
      `User password successfully changed using reset bypass pin.`,
      null,
      (req.headers["x-forwarded-for"] as string) || req.socket.remoteAddress || "local"
    );

    return res.json({ message: "Password reset complete. You can now log in." });

  } catch (err) {
    console.error("Reset password failure:", err);
    return res.status(500).json({ error: "Server failed to update user credentials." });
  }
}

export async function handleChangePassword(req: AuthenticatedRequest, res: Response) {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = req.user;

    if (!user) {
      return res.status(401).json({ error: "Unauthorized session access." });
    }

    // Pull database hashed password
    const rows = await executeQuery("SELECT password_hash FROM users WHERE id = ?", [user.id]);
    if (!rows || rows.length === 0) {
      return res.status(404).json({ error: "User record does not exist." });
    }

    const dbUser = rows[0];

    const match = await bcrypt.compare(currentPassword, dbUser.password_hash);
    if (!match) {
      return res.status(400).json({ error: "The current password you entered is incorrect." });
    }

    if (newPassword.length < 8) {
      return res.status(400).json({ error: "New password must have at least 8 characters." });
    }

    const newHash = await bcrypt.hash(newPassword, 10);
    await executeQuery("UPDATE users SET password_hash = ? WHERE id = ?", [newHash, user.id]);

    await logAuditEvent(
      "USER_PASSWORD_CHANGED",
      user.email,
      `User ${user.fullName} changed password via account settings.`,
      null,
      (req.headers["x-forwarded-for"] as string) || req.socket.remoteAddress || "local"
    );

    return res.json({ message: "Your password has been changed successfully." });

  } catch (err) {
    console.error("Change password failure:", err);
    return res.status(500).json({ error: "Server endpoint failed to update password settings." });
  }
}

export async function handleUpdateProfile(req: AuthenticatedRequest, res: Response) {
  try {
    const { fullName, role } = req.body;
    const user = req.user;

    if (!user) {
      return res.status(401).json({ error: "Unauthorized session access." });
    }

    if (!fullName || fullName.trim().length < 2) {
      return res.status(400).json({ error: "Proper full name should have at least 2 characters." });
    }

    const userRole = role || user.role;

    // Update real user record fields
    await executeQuery(
      "UPDATE users SET full_name = ?, role = ? WHERE id = ?",
      [fullName, userRole, user.id]
    );

    await logAuditEvent(
      "USER_PROFILE_UPDATED",
      user.email,
      `Updated profile information details: ${fullName} (${userRole})`,
      JSON.stringify({ fullName, role: userRole }),
      (req.headers["x-forwarded-for"] as string) || req.socket.remoteAddress || "local"
    );

    // Create a fresh sign token incorporating profile adjustments
    const updatedUser = { id: user.id, email: user.email, fullName, role: userRole };
    const renewedToken = signToken(updatedUser);

    return res.json({
      message: "Profile settings saved successfully.",
      user: updatedUser,
      token: renewedToken
    });

  } catch (err) {
    console.error("Update profile failure:", err);
    return res.status(500).json({ error: "Server failed to update profile setup details." });
  }
}

export async function handleCurrentUserDetails(req: AuthenticatedRequest, res: Response) {
  try {
    const reqUser = req.user;
    if (!reqUser) {
      return res.status(401).json({ error: "Access denied. Private session expired." });
    }

    const rows = await executeQuery("SELECT id, email, full_name, role, created_at FROM users WHERE id = ?", [reqUser.id]);
    if (!rows || rows.length === 0) {
      return res.status(404).json({ error: "User session node is obsolete." });
    }

    const dbUser = rows[0];

    // Query audit logs to extract the precise previous authenticated timestamp for compliance tracking
    const loginLogs = await executeQuery(
      "SELECT created_at FROM audit_logs WHERE event_type = 'USER_LOGGED_IN' AND actor = ? ORDER BY created_at DESC LIMIT 2",
      [dbUser.email]
    );
    const lastLogin = loginLogs[1]?.created_at || loginLogs[0]?.created_at || dbUser.created_at;

    // Query database audit trail ledger for password modification events
    const pwdLogs = await executeQuery(
      "SELECT created_at FROM audit_logs WHERE event_type IN ('USER_PASSWORD_CHANGED', 'USER_PASSWORD_RESET') AND actor = ? ORDER BY created_at DESC LIMIT 1",
      [dbUser.email]
    );
    const passwordLastUpdated = pwdLogs[0]?.created_at || dbUser.created_at;

    return res.json({
      user: {
        id: dbUser.id,
        email: dbUser.email,
        fullName: dbUser.full_name,
        role: dbUser.role || "Project Analyst",
        createdAt: dbUser.created_at,
        lastLogin: lastLogin,
        passwordLastUpdated: passwordLastUpdated
      }
    });

  } catch (err) {
    console.error("Profile query error:", err);
    return res.status(500).json({ error: "Database failed to supply profile telemetry info." });
  }
}
