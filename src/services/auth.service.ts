import { prisma } from "@/lib/prisma";
import { hashToken } from "@/lib/auth/cookies";
import { hashPassword, verifyPassword } from "@/lib/auth/password";
import { signAccessToken, signRefreshToken, verifyAccessToken, verifyRefreshToken } from "@/lib/auth/jwt";
import { ApiError } from "@/lib/api";
import type { User, RoleName } from "@prisma/client";

const userInclude = {
  roles: { include: { role: { include: { permissions: { include: { permission: true } } } } } },
} as const;

export type AuthUser = User & {
  roles: { role: { name: RoleName; permissions: { permission: { key: string } }[] } }[];
};

export function getUserPermissions(user: AuthUser): string[] {
  const set = new Set<string>();
  for (const ur of user.roles) {
    for (const rp of ur.role.permissions) set.add(rp.permission.key);
  }
  return [...set];
}

export function getUserRoleNames(user: AuthUser): RoleName[] {
  return user.roles.map((ur) => ur.role.name);
}

export const STAFF_ROLES: RoleName[] = ["AGENT", "SUPPORT_OFFICER", "CLAIMS_OFFICER", "ADMIN", "SUPER_ADMIN"];

export function isStaff(user: AuthUser): boolean {
  return getUserRoleNames(user).some((r) => STAFF_ROLES.includes(r));
}

export async function requireStaff() {
  const user = await getCurrentUser();
  if (!user) throw new ApiError(401, "UNAUTHENTICATED", "Authentication required");
  if (!isStaff(user)) throw new ApiError(403, "FORBIDDEN", "Staff access required");
  return user;
}

export async function createSession(userId: string, userAgent?: string, ipAddress?: string) {
  const session = await prisma.session.create({
    data: {
      userId,
      refreshHash: "pending",
      userAgent,
      ipAddress,
      expiresAt: new Date(Date.now() + 30 * 24 * 3600 * 1000),
    },
  });
  const realRefresh = signRefreshToken(userId, session.id);
  const hashed = hashToken(realRefresh);
  await prisma.session.update({ where: { id: session.id }, data: { refreshHash: hashed } });
  const access = signAccessToken(userId, session.id);
  return { session, accessToken: access, refreshToken: realRefresh };
}

export async function revokeSession(sessionId: string) {
  await prisma.session.updateMany({
    where: { id: sessionId, revokedAt: null },
    data: { revokedAt: new Date() },
  });
}

export async function revokeAllUserSessions(userId: string) {
  await prisma.session.updateMany({
    where: { userId, revokedAt: null },
    data: { revokedAt: new Date() },
  });
}

export async function getCurrentUser(): Promise<AuthUser | null> {
  const { getAccessToken } = await import("@/lib/auth/cookies");
  const token = await getAccessToken();
  if (!token) return null;
  const payload = verifyAccessToken(token);
  if (!payload) return null;
  const session = await prisma.session.findUnique({ where: { id: payload.sid } });
  if (!session || session.revokedAt || session.expiresAt < new Date()) return null;
  const user = await prisma.user.findUnique({ where: { id: payload.sub }, include: userInclude });
  if (!user || !isUsableStatus(user.status)) return null;
  return user as AuthUser;
}

// PENDING_VERIFICATION users can use the portal until email verification lands;
// only hard-disabled accounts are blocked.
function isUsableStatus(status: User["status"]) {
  return status === "ACTIVE" || status === "PENDING_VERIFICATION";
}

export async function rotateRefreshSession(refreshToken: string, userAgent?: string, ipAddress?: string) {
  const payload = verifyRefreshToken(refreshToken);
  if (!payload) throw new ApiError(401, "INVALID_REFRESH_TOKEN", "Invalid or expired refresh token");

  const session = await prisma.session.findUnique({ where: { id: payload.sid } });
  if (!session || session.revokedAt || session.expiresAt < new Date()) {
    throw new ApiError(401, "SESSION_EXPIRED", "Session expired or revoked");
  }
  if (session.refreshHash !== hashToken(refreshToken)) {
    // Possible token reuse — revoke the whole session for safety.
    await revokeSession(session.id);
    throw new ApiError(401, "TOKEN_REUSE", "Refresh token reuse detected; session revoked");
  }

  const user = await prisma.user.findUnique({ where: { id: payload.sub }, include: userInclude });
  if (!user || !isUsableStatus(user.status)) {
    throw new ApiError(401, "ACCOUNT_INACTIVE", "Account is not active");
  }

  // Rotate: revoke old session, create new one.
  await revokeSession(session.id);
  const next = await createSession(user.id, userAgent, ipAddress);
  return { user: user as AuthUser, ...next };
}

export async function requirePermission(permission: string) {
  const user = await getCurrentUser();
  if (!user) throw new ApiError(401, "UNAUTHENTICATED", "Authentication required");
  const perms = getUserPermissions(user);
  if (!perms.includes(permission)) {
    throw new ApiError(403, "FORBIDDEN", "Insufficient permissions");
  }
  return user;
}

// ───────────────────────────── Registration / Login ─────────────────────────────

export type RegisterInput = {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phone?: string;
};

export async function registerUser(input: RegisterInput) {
  const existing = await prisma.user.findUnique({ where: { email: input.email.toLowerCase() } });
  if (existing) throw new ApiError(409, "EMAIL_TAKEN", "An account with this email already exists");

  const customerRole = await prisma.role.findUnique({ where: { name: "CUSTOMER" } });
  const passwordHash = await hashPassword(input.password);

  const user = await prisma.user.create({
    data: {
      email: input.email.toLowerCase(),
      passwordHash,
      firstName: input.firstName,
      lastName: input.lastName,
      phone: input.phone,
      status: "PENDING_VERIFICATION",
      roles: customerRole ? { create: { roleId: customerRole.id } } : undefined,
    },
    include: userInclude,
  });
  return user as AuthUser;
}

export async function loginUser(email: string, password: string, userAgent?: string, ipAddress?: string) {
  const user = await prisma.user.findUnique({
    where: { email: email.toLowerCase() },
    include: userInclude,
  });
  // Uniform error to avoid user enumeration.
  if (!user) throw new ApiError(401, "INVALID_CREDENTIALS", "Invalid email or password");

  if (user.lockedUntil && user.lockedUntil > new Date()) {
    throw new ApiError(423, "ACCOUNT_LOCKED", "Account temporarily locked. Try again later.");
  }

  const ok = await verifyPassword(password, user.passwordHash);
  if (!ok) {
    const failed = user.failedLoginCount + 1;
    await prisma.user.update({
      where: { id: user.id },
      data: {
        failedLoginCount: failed,
        lockedUntil: failed >= 10 ? new Date(Date.now() + 15 * 60 * 1000) : null,
      },
    });
    throw new ApiError(401, "INVALID_CREDENTIALS", "Invalid email or password");
  }

  if (user.status === "DISABLED" || user.status === "SUSPENDED") {
    throw new ApiError(403, "ACCOUNT_INACTIVE", "This account is not active");
  }

  await prisma.user.update({
    where: { id: user.id },
    data: { failedLoginCount: 0, lockedUntil: null, lastLoginAt: new Date() },
  });

  const session = await createSession(user.id, userAgent, ipAddress);
  return { user: user as AuthUser, ...session };
}

export async function changePassword(userId: string, currentPassword: string, newPassword: string) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw new ApiError(404, "NOT_FOUND", "User not found");
  const ok = await verifyPassword(currentPassword, user.passwordHash);
  if (!ok) throw new ApiError(400, "INVALID_PASSWORD", "Current password is incorrect");
  const passwordHash = await hashPassword(newPassword);
  await prisma.user.update({ where: { id: userId }, data: { passwordHash } });
  // Revoke all other sessions for security.
  await revokeAllUserSessions(userId);
}

export async function listUserSessions(userId: string) {
  return prisma.session.findMany({
    where: { userId, revokedAt: null, expiresAt: { gt: new Date() } },
    orderBy: { createdAt: "desc" },
    select: { id: true, userAgent: true, ipAddress: true, createdAt: true, lastUsedAt: true, expiresAt: true },
  });
}

export function serializeUser(user: AuthUser) {
  return {
    id: user.id,
    email: user.email,
    firstName: user.firstName,
    lastName: user.lastName,
    phone: user.phone,
    avatarUrl: user.avatarUrl,
    dateOfBirth: user.dateOfBirth,
    addressLine1: user.addressLine1,
    addressLine2: user.addressLine2,
    postalCode: user.postalCode,
    city: user.city,
    canton: user.canton,
    country: user.country,
    language: user.language,
    lastLoginAt: user.lastLoginAt,
    status: user.status,
    emailVerifiedAt: user.emailVerifiedAt,
    roles: getUserRoleNames(user),
    permissions: getUserPermissions(user),
    createdAt: user.createdAt,
  };
}
