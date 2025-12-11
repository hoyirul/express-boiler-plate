import { Request, Response, NextFunction } from "express";
import { RbacService } from "@/shared/rbac/rbac.service";
import { ResponseTrait } from "@/shared/traits/response.trait";
import { MODULE, RESP_STATUS } from "@/shared/constants/response-code";
import { HTTP } from "@/shared/constants/http-status";
import { getMessage } from "@/shared/lang";
import { Loggers } from "@/shared/utils/logger";

const rbac = new RbacService();

export function can(permissionName: string) {
  return async (req: Request, res: Response, next: NextFunction) => {
    const lang = (req.headers["accept-language"] as string)?.toLowerCase() || "id";

    try {
      const userId = req.user?.id;
      if (!userId) {
        Loggers.auth.warn("api.common.unauthorized", {}, req);
        return ResponseTrait.error(res, {
          module: MODULE.AUTH,
          httpCode: HTTP.UNAUTHORIZED,
          statusLabel: RESP_STATUS.UNAUTHORIZED,
          message: getMessage(lang, "api.common.unauthorized"),
        });
      }

      const hasPerm = await rbac.hasPermission(userId, permissionName);
      if (!hasPerm) {
        Loggers.auth.warn("api.common.forbidden", { userId, permissionName }, req);
        return ResponseTrait.error(res, {
          module: MODULE.AUTH,
          httpCode: HTTP.FORBIDDEN,
          statusLabel: RESP_STATUS.FORBIDDEN,
          message: getMessage(lang, "api.common.forbidden"),
        });
      }

      next();
    } catch (err) {
      Loggers.auth.error(err, {}, req);
      return ResponseTrait.error(res, {
        module: MODULE.GENERAL,
        httpCode: HTTP.INTERNAL_SERVER_ERROR,
        statusLabel: RESP_STATUS.INTERNAL_SERVER_ERROR,
        message: getMessage(lang, "api.common.server_error"),
        errors: err,
      });
    }
  };
}