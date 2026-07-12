import { z } from "zod";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import crypto from "node:crypto";
import { prisma } from "../../config/db.js";
import { env } from "../../config/env.js";
import { AppError } from "../../middleware/error.middleware.js";
import {
  sendEmail,
  passwordResetEmail,
  loginOtpEmail,
} from "../../shared/email/index.js";

// ─── Zod Schemas ──────────────────────────────────────────────────────────────

export const signupSchema = z.object({
  name: z.string().min(1, "Name is required").max(100),
  email: z.string().email("Invalid email"),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .regex(/\d/, "Password must contain at least one number"),
  departmentId: z.string().min(1, "Department is required"),
});

export const loginSchema = z.object({
  email: z.string().email("Invalid email"),
  password: z.string().min(1, "Password is required"),
});

export const verifyOtpSchema = z.object({
  email: z.string().email("Invalid email"),
  code: z
    .string()
    .min(6, "Enter the 6-digit code")
    .max(6, "Enter the 6-digit code")
    .regex(/^\d{6}$/, "OTP must be 6 digits"),
});

export const resendOtpSchema = z.object({
  email: z.string().email("Invalid email"),
});

export const forgotPasswordSchema = z.object({
  email: z.string().email("Invalid email"),
});

export const resetPasswordSchema = z.object({
  token: z.string().min(1, "Token is required"),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .regex(/\d/, "Password must contain at least one number"),
});

// ─── Helpers ──────────────────────────────────────────────────────────────────

function signToken(payload: {
  id: string;
  email: string;
  role: string;
  name: string;
  departmentId: string | null;
}) {
  return jwt.sign(payload, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn as jwt.SignOptions["expiresIn"],
  });
}

function safeUser(user: {
  id: string;
  name: string;
  email: string;
  role: string;
  departmentId: string | null;
  department?: { id: string; name: string } | null;
}) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    departmentId: user.departmentId,
    departmentName: user.department?.name ?? null,
  };
}

const userWithDepartment = {
  include: { department: { select: { id: true, name: true } } },
} as const;

function generateOtpCode() {
  return String(crypto.randomInt(100000, 1000000));
}

async function issueLoginOtp(user: {
  id: string;
  name: string;
  email: string;
}) {
  const code = generateOtpCode();
  const codeHash = await bcrypt.hash(code, 10);
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

  await prisma.emailOtp.deleteMany({
    where: { email: user.email, purpose: "login" },
  });

  await prisma.emailOtp.create({
    data: {
      email: user.email,
      codeHash,
      purpose: "login",
      expiresAt,
    },
  });

  const template = loginOtpEmail(user.name, code);
  const sent = await sendEmail({ to: user.email, ...template });

  if (env.nodeEnv !== "production") {
    console.info(`[otp] login code for ${user.email}: ${code} (email sent: ${sent})`);
  }

  return {
    requiresOtp: true as const,
    email: user.email,
    message: sent
      ? "We sent a 6-digit verification code to your email."
      : "Verification code generated. Check server logs if email could not be delivered.",
    ...(env.nodeEnv !== "production" ? { devOtp: code } : {}),
  };
}

// ─── Service ──────────────────────────────────────────────────────────────────

export const authService = {
  async signup(body: z.infer<typeof signupSchema>) {
    const { name, email, password, departmentId } = signupSchema.parse(body);

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      throw new AppError(409, "An account with this email already exists.");
    }

    const department = await prisma.department.findFirst({
      where: { id: departmentId, isActive: true },
    });
    if (!department) {
      throw new AppError(400, "Please select a valid department.");
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const user = await prisma.user.create({
      data: {
        name,
        email,
        passwordHash,
        role: "EMPLOYEE",
        departmentId: department.id,
      },
      ...userWithDepartment,
    });

    const token = signToken({
      id: user.id,
      email: user.email,
      role: user.role,
      name: user.name,
      departmentId: user.departmentId,
    });

    return { user: safeUser(user), token };
  },

  async login(body: z.infer<typeof loginSchema>) {
    const { email, password } = loginSchema.parse(body);

    const user = await prisma.user.findUnique({
      where: { email },
      ...userWithDepartment,
    });
    if (!user || !user.isActive) {
      throw new AppError(401, "Invalid email or password.");
    }

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      throw new AppError(401, "Invalid email or password.");
    }

    const token = signToken({
      id: user.id,
      email: user.email,
      role: user.role,
      name: user.name,
      departmentId: user.departmentId,
    });

    return { user: safeUser(user), token };
  },

  async verifyOtp(body: z.infer<typeof verifyOtpSchema>) {
    const { email, code } = verifyOtpSchema.parse(body);

    const user = await prisma.user.findUnique({
      where: { email },
      ...userWithDepartment,
    });
    if (!user || !user.isActive) {
      throw new AppError(400, "Invalid or expired verification code.");
    }

    const otp = await prisma.emailOtp.findFirst({
      where: {
        email,
        purpose: "login",
        expiresAt: { gt: new Date() },
      },
      orderBy: { createdAt: "desc" },
    });

    if (!otp) {
      throw new AppError(400, "Invalid or expired verification code.");
    }

    const match = await bcrypt.compare(code, otp.codeHash);
    if (!match) {
      throw new AppError(400, "Invalid or expired verification code.");
    }

    await prisma.emailOtp.deleteMany({
      where: { email, purpose: "login" },
    });

    const token = signToken({
      id: user.id,
      email: user.email,
      role: user.role,
      name: user.name,
      departmentId: user.departmentId,
    });

    return { user: safeUser(user), token };
  },

  async resendOtp(body: z.infer<typeof resendOtpSchema>) {
    const { email } = resendOtpSchema.parse(body);
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || !user.isActive) {
      // Don't reveal whether the account exists
      return {
        requiresOtp: true,
        email,
        message: "If that account exists, a new code has been sent.",
      };
    }
    return issueLoginOtp(user);
  },

  async me(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      ...userWithDepartment,
    });
    if (!user) throw new AppError(404, "User not found.");
    return safeUser(user);
  },

  async forgotPassword(body: z.infer<typeof forgotPasswordSchema>) {
    const { email } = forgotPasswordSchema.parse(body);
    const generic = {
      message: "If that email exists, a reset link has been sent.",
    };

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || !user.isActive) return generic;

    const resetToken = jwt.sign(
      { id: user.id, purpose: "password_reset" },
      env.jwtSecret,
      { expiresIn: "1h" },
    );

    const template = passwordResetEmail(user.name, resetToken);
    await sendEmail({ to: user.email, ...template });

    return generic;
  },

  async resetPassword(body: z.infer<typeof resetPasswordSchema>) {
    const { token, password } = resetPasswordSchema.parse(body);

    let payload: { id?: string; purpose?: string };
    try {
      payload = jwt.verify(token, env.jwtSecret) as {
        id?: string;
        purpose?: string;
      };
    } catch {
      throw new AppError(400, "Invalid or expired reset link.");
    }

    if (payload.purpose !== "password_reset" || !payload.id) {
      throw new AppError(400, "Invalid or expired reset link.");
    }

    const user = await prisma.user.findUnique({ where: { id: payload.id } });
    if (!user || !user.isActive) {
      throw new AppError(400, "Invalid or expired reset link.");
    }

    const passwordHash = await bcrypt.hash(password, 12);
    await prisma.user.update({
      where: { id: user.id },
      data: { passwordHash },
    });

    return {
      message: "Password updated. You can sign in with your new password.",
    };
  },
};
