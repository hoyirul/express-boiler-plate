import { Request, Response, NextFunction } from "express";
import { verifyToken } from "@/shared/utils/jwt";
import { AuthSessionRepository } from "@/modules/v1/auth/repositories/auth-session.repository";
import { ResponseTrait } from "@/shared/traits/response.trait";
import { MODULE, RESP_STATUS } from "@/shared/constants/response-code";
import { HTTP } from "@/shared/constants/http-status";
import { getMessage } from "@/shared/lang";
import { Loggers } from "@/shared/utils/logger";

declare global {
  namespace Express {
    interface Request {
      user?: Record<string, any>;
    }
  }
}

const sessionRepo = new AuthSessionRepository();

export async function authMiddleware(req: Request, res: Response, next: NextFunction) {
  const auth = req.headers["authorization"];
  const lang = (req.headers["accept-language"] as string)?.toLowerCase() || "id";

  if (!auth || !auth.startsWith("Bearer ")) {
    Loggers.auth.warn("api.modules.auth.validation.token_not_found", { auth }, req);
    return ResponseTrait.error(res, {
      module: MODULE.AUTH,
      httpCode: HTTP.UNAUTHORIZED,
      statusLabel: RESP_STATUS.UNAUTHORIZED,
      message: getMessage(lang, "api.modules.auth.validation.token_not_found"),
    });
  }

  const token = auth.replace("Bearer ", "");

  // Session check
  const session = await sessionRepo.findByToken(token);
  if (!session) {
    Loggers.auth.warn("api.modules.auth.validation.token_not_found", { auth }, req);
    return ResponseTrait.error(res, {
      module: MODULE.AUTH,
      httpCode: HTTP.UNAUTHORIZED,
      statusLabel: RESP_STATUS.UNAUTHORIZED,
      message: getMessage(lang, "api.modules.auth.validation.token_not_found"),
    });
  }

  // Token verification
  const decoded = await verifyToken(token);
  if (!decoded) {
    Loggers.auth.warn("api.modules.auth.validation.token_invalid", { auth }, req);
    return ResponseTrait.error(res, {
      module: MODULE.AUTH,
      httpCode: HTTP.UNAUTHORIZED,
      statusLabel: RESP_STATUS.UNAUTHORIZED,
      message: getMessage(lang, "api.modules.auth.validation.token_invalid"),
    });
  }

  // Save decoded payload to request object
  req.user = decoded;

  next();
}
