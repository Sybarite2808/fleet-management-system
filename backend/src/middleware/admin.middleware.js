import jwt from "jsonwebtoken";
import { isTokenBlacklisted } from "../services/tokenBlacklist.service.js";

export const adminOnly = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }

    const token = authHeader.split(" ")[1];
    if (!token) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }

    if (await isTokenBlacklisted(token)) {
      return res.status(401).json({ success: false, message: "Token revoked" });
    }

    const decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET);
    if (!decoded || decoded.role !== "ADMIN") {
      return res.status(403).json({ success: false, message: "Admin access only" });
    }

    // attach user for downstream handlers
    req.user = decoded;
    next();
  } catch (err) {
    if (err?.name === "JsonWebTokenError" || err?.name === "TokenExpiredError") {
      return res.status(401).json({ success: false, message: "Invalid token" });
    }
    next(err);
  }
};
