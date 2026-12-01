import jwt from 'jsonwebtoken';
import User from '../models/User.js';

export function signToken(userId) {
  const secret = process.env.JWT_SECRET || 'vybora_dev_secret_change_in_production_2026_key';
  const expiresIn = process.env.JWT_EXPIRES_IN || '7d';
  return jwt.sign({ id: userId }, secret, { expiresIn });
}

export async function requireAuth(req, res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;
    if (!token) {
      return res.status(401).json({ error: 'Authentication required. Please sign in.' });
    }
    const secret = process.env.JWT_SECRET || 'vybora_dev_secret_change_in_production_2026_key';
    const decoded = jwt.verify(token, secret);
    const user = await User.findById(decoded.id);
    if (!user) {
      return res.status(401).json({ error: 'Session is no longer valid. Please sign in again.' });
    }
    req.user = user;
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Invalid or expired token.' });
  }
}

export async function optionalAuth(req, res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;
    if (token) {
      const secret = process.env.JWT_SECRET || 'vybora_dev_secret_change_in_production_2026_key';
      const decoded = jwt.verify(token, secret);
      const user = await User.findById(decoded.id);
      if (user) req.user = user;
    }
  } catch {
    // Ignore invalid optional token
  }
  next();
}
