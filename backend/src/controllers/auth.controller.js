import jwt from "jsonwebtoken";
import * as AuthService from "../services/auth.service.js";
import RefreshToken from "../models/RefreshToken.js";
import { blacklistToken } from "../services/tokenBlacklist.service.js";

/* ================================
   REGISTER
================================ */
export const register = async (req, res, next) => {
  try {
    const user = await AuthService.registerUser(req.body);
    res.status(201).json({ success: true, data: { user } });
  } catch (err) {
    if (err.status === 400) {
      return res.status(400).json({ success: false, message: err.message });
    }
    if (err.status === 409) {
      return res.status(409).json({ success: false, message: err.message });
    }
    next(err);
  }
};

/* ================================
   LOGIN
================================ */
export const login = async (req, res, next) => {
  try {
    const result = await AuthService.loginUser(req.body);
    // Flatten user object and add tokens
    const data = {
      ...result.user,
      accessToken: result.accessToken,
      refreshToken: result.refreshToken,
    };
    res.status(200).json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

/* ================================
   REFRESH (ROTATE)
================================ */
export const refresh = async (req, res, next) => {
  try {
    const { refreshToken } = req.body || {};
    if (!refreshToken) {
      return res
        .status(400)
        .json({ success: false, message: "refreshToken is required" });
    }
    const tokens = await AuthService.rotateRefreshToken({ refreshToken });
    return res.status(200).json({ success: true, ...tokens });
  } catch (err) {
    return res
      .status(401)
      .json({
        success: false,
        message: err.message || "Invalid refresh token",
      });
  }
};

/* ================================
   LOGOUT
================================ */
export const logout = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(" ")[1];
    if (!token) throw new Error("No token provided");

    const decoded = jwt.decode(token);
    const expSeconds = decoded.exp - Math.floor(Date.now() / 1000);

    await blacklistToken(token, expSeconds);

    await RefreshToken.updateMany(
      { userId: decoded.userId },
      { isRevoked: true }
    );

    res.status(200).json({ success: true, message: "Logged out" });
  } catch (err) {
    next(err);
  }
};
