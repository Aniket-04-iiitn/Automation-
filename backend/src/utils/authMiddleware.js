const { verifyToken } = require('./jwt');

function authMiddleware(expectedRole) {
  return (req, res, next) => {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;
    if (!token) {
      return res.status(401).json({ error: 'Missing token' });
    }
    try {
      const decoded = verifyToken(token);
      if (expectedRole && decoded.role !== expectedRole) {
        return res.status(403).json({ error: 'Forbidden' });
      }
      req.user = decoded;
      next();
    } catch (e) {
      return res.status(401).json({ error: 'Invalid token' });
    }
  };
}

module.exports = { authMiddleware };

