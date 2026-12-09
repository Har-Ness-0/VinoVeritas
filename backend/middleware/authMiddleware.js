import jwt from "jsonwebtoken";
import dotenv from "dotenv";
dotenv.config();

const getJwtSecret = () => process.env.JWT_SECRET || process.env.KEY_SECRET;

export function authenticate(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ message: "No token provided" });
  }

  const secret = getJwtSecret();
  if (!secret) {
    return res.status(500).json({ message: "Authentication secret not configured" });
  }

  const token = authHeader.split(" ")[1];
  try {
    const decoded = jwt.verify(token, secret);
    req.user = { id: decoded.id };
    next();
  } catch {
    return res.status(401).json({ message: "Invalid token" });
  }
}

export function requireCatalogAdmin(req, res, next) {
  const adminId = process.env.CATALOG_ADMIN_ID;
  if (!adminId || !req.user?.id || req.user.id !== adminId) {
    return res.status(403).json({ message: "Forbidden" });
  }
  next();
}
