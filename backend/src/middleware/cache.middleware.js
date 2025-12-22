import redis from "../config/redis.js";

/**
 * Generic Redis cache middleware
 * @param {Function} keyBuilder - function(req) => string
 * @param {number} ttl - time to live in seconds
 */
export const cache = (keyBuilder, ttl = 60) => {
  return async (req, res, next) => {
    try {
      const key = keyBuilder(req);
      const cachedData = await redis.get(key);

      if (cachedData) {
        return res.status(200).json(JSON.parse(cachedData));
      }

      const originalJson = res.json.bind(res);

      res.json = (data) => {
        redis.set(key, JSON.stringify(data), "EX", ttl);
        return originalJson(data);
      };

      next();
    } catch (err) {
      next(); // fail silently, never block API
    }
  };
};
