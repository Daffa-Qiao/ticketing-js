import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

// Middleware sementara untuk proteksi Keycloak.
// Gantilah dengan integrasi keycloak-connect saat server Keycloak tersedia.
export function keycloakMiddleware(req: Request, res: Response, next: NextFunction) {
  // Izinkan endpoint health dan publik tanpa autentikasi
  if (req.path.startsWith('/health') || req.path.startsWith('/api/auth/public')) {
    return next();
  }

  const authHeader = req.headers.authorization;
  const token = authHeader?.startsWith('Bearer ') ? authHeader.slice(7) : undefined;

  if (!token) {
    return res.status(401).json({ message: 'Unauthorized' });
  }

  try {
    // PERINGATAN: Hanya untuk pengembangan; di produksi validasi dengan public key/JWKS Keycloak
    const decoded = jwt.decode(token, { json: true });
    if (!decoded) {
      return res.status(401).json({ message: 'Invalid token' });
    }
    // Tempelkan hasil decode ke request untuk pengecekan role di router
    (req as any).user = decoded;
    next();
  } catch {
    return res.status(401).json({ message: 'Unauthorized' });
  }
}


