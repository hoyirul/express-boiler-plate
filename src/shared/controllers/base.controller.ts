import { Request, Response } from "express";
import { ResponseTrait } from "@/shared/traits/response.trait";
import { getMessage } from "@/shared/lang";
import { MODULE, RESP_STATUS } from "@/shared/constants/response-code";
import { HTTP } from "@/shared/constants/http-status";
import { AppError } from "@/shared/utils/errors";
import { Loggers } from "@/shared/utils/logger";

export class BaseController {
  protected lang: string = "id";

  /** Set language dari header Accept-Language */
  protected setLang(req: Request) {
    this.lang =
      (req.headers["accept-language"] as string)?.toLowerCase() || "id";

    // update lang on all loggers
    Object.values(Loggers).forEach((logger) => logger.setLang(this.lang));
  }

  /** Exception handling universal untuk semua controller */
  protected handleException(
    e: any,
    module: string = MODULE.GENERAL,
    req: Request,
    res: Response
  ) {
    const lang =
      (req.headers["accept-language"] as string)?.toLowerCase() || this.lang;

    const logMeta = {
      message: e?.message,
      stack: e?.stack,
      ...(e instanceof AppError ? { msgKey: e.msgKey, type: e.type } : {}),
    };

    // Handle error custom (AppError)
    if (e instanceof AppError) {
      switch (e.type) {
        case "Validation":
          Loggers.general.warn(`[${module}] Validation error`, logMeta, req);
          return ResponseTrait.error(res, {
            module,
            httpCode: HTTP.UNPROCESSABLE_ENTITY,
            statusLabel: RESP_STATUS.VALIDATION,
            message: getMessage(lang, e.msgKey),
            errors: e.errors,
          });

        case "NotFound":
          Loggers.general.warn(`[${module}] Not found error`, logMeta, req);
          return ResponseTrait.error(res, {
            module,
            httpCode: HTTP.NOT_FOUND,
            statusLabel: RESP_STATUS.NOT_FOUND,
            message: getMessage(lang, e.msgKey),
          });

        case "Auth":
          Loggers.general.warn(`[${module}] Auth error`, logMeta, req);
          return ResponseTrait.error(res, {
            module,
            httpCode: HTTP.UNAUTHORIZED,
            statusLabel: RESP_STATUS.UNAUTHORIZED,
            message: getMessage(lang, e.msgKey),
          });

        case "Internal":
        default:
          Loggers.general.error(`[${module}] Internal error`, logMeta, req);
          return ResponseTrait.error(res, {
            module,
            httpCode: HTTP.INTERNAL_SERVER_ERROR,
            statusLabel: RESP_STATUS.INTERNAL_SERVER_ERROR,
            message:
              process.env.NODE_ENV === "development"
                ? e.msgKey
                : getMessage(lang, e.msgKey),
          });
      }
    }

    // Unknown error
    Loggers.general.error(`[${module}] Unknown error`, logMeta, req);
    return ResponseTrait.error(res, {
      module,
      httpCode: HTTP.INTERNAL_SERVER_ERROR,
      statusLabel: RESP_STATUS.INTERNAL_SERVER_ERROR,
      message:
        process.env.NODE_ENV === "development"
          ? e.message
          : getMessage(lang, "api.common.server_error"),
    });
  }
}