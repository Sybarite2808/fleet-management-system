import redis from "../config/redis.js";

/**
 * Blacklist an access token until it expires
 */
export const blacklistToken = async (token, expiresInSeconds) => {
  if (!expiresInSeconds || expiresInSeconds <= 0) return;

  await redis.set(
    `blacklist:${token}`,
    "true",
    "EX",
    expiresInSeconds
  );
};

/**
 * Check if token is blacklisted
 */
export const isTokenBlacklisted = async (token) => {
  const result = await redis.get(`blacklist:${token}`);
  return result === "true";
};
