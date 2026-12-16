import { env } from "../../config/env";
import { prisma } from "../../config/prisma";
import { AppError } from "../../middleware/errorHandler";
import { signAdminToken } from "../../utils/jwt";
import { comparePassword, hashPassword } from "../../utils/password";
import type {
  ChangePasswordInput,
  LoginInput,
  UpdateProfileInput,
} from "./auth.validation";

export interface SafeAdminProfile {
  id: string;
  name: string;
  email: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface LoginResult {
  admin: SafeAdminProfile;
  token: string;
  rememberMe: boolean;
}

const ensureDatabaseReady = (): void => {
  if (!env.databaseUrl) {
    throw new AppError(
      "Database connection is not configured. Set DATABASE_URL in backend/.env.",
      503,
      "DATABASE_UNAVAILABLE"
    );
  }
};

export const loginAdmin = async (input: LoginInput): Promise<LoginResult> => {
  ensureDatabaseReady();

  if (!env.jwtSecret) {
    throw new AppError(
      "JWT authentication is not configured on the server.",
      500,
      "AUTH_CONFIG_ERROR"
    );
  }

  let adminRecord: {
    id: string;
    name: string;
    email: string;
    passwordHash: string;
    isActive: boolean;
    tokenVersion: number;
    createdAt: Date;
    updatedAt: Date;
  } | null = null;

  try {
    adminRecord = await prisma.admin.findUnique({
      where: { email: input.email },
    });
  } catch {
    throw new AppError(
      "Unable to reach the database to verify credentials.",
      503,
      "DATABASE_UNAVAILABLE"
    );
  }

  if (!adminRecord || !adminRecord.isActive) {
    throw new AppError(
      "Invalid email or password.",
      401,
      "INVALID_CREDENTIALS"
    );
  }

  const passwordValid = await comparePassword(
    input.password,
    adminRecord.passwordHash
  );

  if (!passwordValid) {
    throw new AppError(
      "Invalid email or password.",
      401,
      "INVALID_CREDENTIALS"
    );
  }

  const token = signAdminToken(
    {
      sub: adminRecord.id,
      email: adminRecord.email,
      tv: adminRecord.tokenVersion,
    },
    input.rememberMe ? "7d" : undefined
  );

  return {
    admin: {
      id: adminRecord.id,
      name: adminRecord.name,
      email: adminRecord.email,
      isActive: adminRecord.isActive,
      createdAt: adminRecord.createdAt,
      updatedAt: adminRecord.updatedAt,
    },
    token,
    rememberMe: input.rememberMe,
  };
};

export const getAdminProfileById = async (
  adminId: string
): Promise<SafeAdminProfile> => {
  ensureDatabaseReady();

  try {
    const admin = await prisma.admin.findUnique({
      where: { id: adminId },
      select: {
        id: true,
        name: true,
        email: true,
        isActive: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!admin || !admin.isActive) {
      throw new AppError(
        "Administrator session is no longer active.",
        401,
        "UNAUTHORIZED"
      );
    }

    return admin;
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }
    throw new AppError(
      "Unable to fetch administrator session from database.",
      503,
      "DATABASE_UNAVAILABLE"
    );
  }
};

export const updateAdminProfile = async (
  adminId: string,
  input: UpdateProfileInput
): Promise<SafeAdminProfile> => {
  ensureDatabaseReady();

  try {
    const existing = await prisma.admin.findUnique({
      where: { id: adminId },
      select: { id: true, isActive: true },
    });

    if (!existing || !existing.isActive) {
      throw new AppError(
        "Administrator session is no longer active.",
        401,
        "UNAUTHORIZED"
      );
    }

    return await prisma.admin.update({
      where: { id: adminId },
      data: { name: input.name },
      select: {
        id: true,
        name: true,
        email: true,
        isActive: true,
        createdAt: true,
        updatedAt: true,
      },
    });
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }
    throw new AppError(
      "Unable to update administrator profile.",
      500,
      "INTERNAL_SERVER_ERROR"
    );
  }
};

export const changeAdminPassword = async (
  adminId: string,
  input: ChangePasswordInput
): Promise<void> => {
  ensureDatabaseReady();

  const existing = await prisma.admin.findUnique({
    where: { id: adminId },
    select: {
      id: true,
      isActive: true,
      passwordHash: true,
    },
  });

  if (!existing || !existing.isActive) {
    throw new AppError(
      "Administrator session is no longer active.",
      401,
      "UNAUTHORIZED"
    );
  }

  const currentValid = await comparePassword(
    input.currentPassword,
    existing.passwordHash
  );

  if (!currentValid) {
    throw new AppError(
      "Current password is incorrect.",
      400,
      "INVALID_CURRENT_PASSWORD"
    );
  }

  const nextHash = await hashPassword(input.newPassword);

  await prisma.admin.update({
    where: { id: adminId },
    data: {
      passwordHash: nextHash,
      tokenVersion: { increment: 1 },
    },
  });
};
