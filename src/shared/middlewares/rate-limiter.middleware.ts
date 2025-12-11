import rateLimit from "express-rate-limit";
import { env } from "@/core/config/env";
import { ResponseTrait } from "@/shared/traits/response.trait";
import { MODULE, RESP_STATUS } from "@/shared/constants/response-code";
import { HTTP } from "@/shared/constants/http-status";
import { getMessage } from "@/shared/lang";

// window & max request dari env
const windowMs = (Number(env.RATE_LIMIT_WINDOW_MINUTES) || 15) * 60 * 1000;
const maxRequests = Number(env.RATE_LIMIT_MAX_REQUEST) || 100;

export const rateLimiter = rateLimit({
  windowMs,
  max: maxRequests,
  handler: (req, res) => {
    // pakai ResponseTrait.error
    const lang = (req.headers["accept-language"] as string)?.toLowerCase() || "id";
    
    return ResponseTrait.error(res, {
      module: MODULE.GENERAL,
      httpCode: HTTP.TOO_MANY_REQUESTS, // biasanya 429
      statusLabel: RESP_STATUS.TOO_MANY_REQUESTS,
      message: getMessage(lang, "api.common.too_many_requests"), // key message
    });
  },
  standardHeaders: true,
  legacyHeaders: false,
});
