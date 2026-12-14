/**
 * Cache-Aside (TTL) Middleware with Redis-compatible key strategy
 * Uses an in-memory store by default so local setups run with zero extra services,
 * and sets standard X-Cache (HIT | MISS) response headers.
 */
const cacheStore = new Map();

const cacheMiddleware = (ttlSeconds = 30) => {
  return (req, res, next) => {
    if (req.method !== 'GET') {
      return next();
    }

    const key = req.originalUrl;
    const cached = cacheStore.get(key);

    if (cached && cached.expiresAt > Date.now()) {
      res.setHeader('X-Cache', 'HIT');
      return res.status(200).json(cached.data);
    }

    if (cached) {
      cacheStore.delete(key);
    }

    const originalJson = res.json.bind(res);
    res.json = (body) => {
      if (res.statusCode === 200 && body && body.success !== false) {
        cacheStore.set(key, {
          data: body,
          expiresAt: Date.now() + ttlSeconds * 1000,
        });
      }
      res.setHeader('X-Cache', 'MISS');
      return originalJson(body);
    };

    next();
  };
};

/**
 * Invalidate cached entries matching a URL prefix after write mutations
 */
const invalidateCache = (prefix = '/api/items') => {
  for (const key of cacheStore.keys()) {
    if (key.startsWith(prefix)) {
      cacheStore.delete(key);
    }
  }
};

module.exports = {
  cacheMiddleware,
  invalidateCache,
};
