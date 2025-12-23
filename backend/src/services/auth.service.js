import User from "../models/User.js";
import RefreshToken from "../models/RefreshToken.js";
import { signAccessToken, signRefreshToken, verifyRefreshToken } from "../utils/jwt.js";
import { hashPassword, comparePassword } from "../utils/password.js";
import crypto from "crypto";

/* ================================
   REGISTER USER
================================ */

export const registerUser = async (data) => {
  // Validate required fields
  const { name, email, password, role } = data;
  if (!name || !email || !password || !role) {
    const err = new Error("All fields are required");
    err.status = 400;
    throw err;
  }

  // Validate role
  if (!["OWNER", "DRIVER", "CUSTOMER"].includes(role)) {
    const err = new Error("Invalid role");
    err.status = 400;
    throw err;
  }

  // Check for duplicate email
  const existing = await User.findOne({ email });
  if (existing) {
    const err = new Error("Email already registered");
    err.status = 409;
    throw err;
  }

  // Hash password
  data.password = await hashPassword(password);

  // Create user
  const user = await User.create({ name, email, password: data.password, role });

  return {
    _id: user._id.toString(),
    name: user.name,
    email: user.email,
    role: user.role,
  };
};

/* ================================
   LOGIN USER ✅ FIXED
================================ */

export const loginUser = async ({ email, password }) => {
  const user = await User.findOne({
    email,
    isDeleted: false,
  }).select("+password");

  if (!user) throw new Error("Invalid credentials");

  const match = await comparePassword(password, user.password);
  if (!match) throw new Error("Invalid credentials");

  const payload = { userId: user._id.toString(), role: user.role };

  const accessToken = signAccessToken(payload);
  const refreshToken = signRefreshToken(payload);

  // Hash the refresh token for storage (do not store raw token)
  const hashed = crypto.createHash("sha256").update(refreshToken).digest("hex");

  // Revoke existing tokens for this user (rotation on login)
  await RefreshToken.updateMany({ userId: user._id, isRevoked: false }, { isRevoked: true });

  await RefreshToken.create({
    userId: user._id,
    token: hashed,
    expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    isRevoked: false,
  });

  return {
    user: {
      _id: user._id.toString(),
      name: user.name,
      email: user.email,
      role: user.role,
    },
    accessToken,
    refreshToken,
  };
};

/* ================================
   REFRESH FLOW (ROTATION)
================================ */
export const rotateRefreshToken = async ({ refreshToken }) => {
  // Verify signature & expiry first
  const decoded = verifyRefreshToken(refreshToken);
  const userId = decoded.userId;

  // Check token presence in DB (hashed)
  const hashed = crypto.createHash("sha256").update(refreshToken).digest("hex");
  const record = await RefreshToken.findOne({ userId, token: hashed, isRevoked: false });
  if (!record) throw new Error("Invalid refresh token");
  if (record.expiresAt.getTime() < Date.now()) throw new Error("Refresh token expired");

  // Rotate: revoke old, issue new pair
  record.isRevoked = true;
  await record.save();

  const payload = { userId: decoded.userId, role: decoded.role };
  const newAccess = signAccessToken(payload);
  const newRefresh = signRefreshToken(payload);
  const newHashed = crypto.createHash("sha256").update(newRefresh).digest("hex");

  await RefreshToken.create({
    userId,
    token: newHashed,
    expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    isRevoked: false,
  });

  return { accessToken: newAccess, refreshToken: newRefresh };
};
