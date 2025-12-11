import { Request, Response } from "express";
import { BaseController } from "@/shared/controllers/base.controller";
import { AuthUseCase } from "@/modules/v1/auth/usecases/auth.usecase";
import { ResponseTrait } from "@/shared/traits/response.trait";
import { MODULE, RESP_STATUS } from "@/shared/constants/response-code";
import { HTTP } from "@/shared/constants/http-status";
import { getMessage } from "@/shared/lang";
import { Loggers } from "@/shared/utils/logger";
import { validateOrThrow } from "@/shared/utils/zod";
import { LoginSchema } from "@/modules/v1/auth/domains/auth.types";
import { AuthError } from "@/shared/utils/errors";

export class AuthController extends BaseController {
  uc: AuthUseCase;

  constructor() {
    super();
    this.uc = new AuthUseCase();
  }

  async login(req: Request, res: Response) {
    try {
      this.setLang(req);

      const body = req.body;

      validateOrThrow(LoginSchema, body, this.lang);

      const data = await this.uc.login(body);

      Loggers.auth.info("api.modules.auth.login_success", { email: body.email }, req);

      return ResponseTrait.success(res, {
        module: MODULE.AUTH,
        httpCode: HTTP.OK,
        statusLabel: RESP_STATUS.OK,
        message: getMessage(this.lang, "api.modules.auth.login_success"),
        data,
      });
    } catch (e) {
      Loggers.auth.error(e, {}, req);
      return this.handleException(e, MODULE.AUTH, req, res);
    }
  }

  async me(req: Request, res: Response) {
    try {
      this.setLang(req);

      const authHeader = req.headers["authorization"];
      if (!authHeader) {
        throw AuthError("api.modules.auth.validation.token_not_found");
      }

      const token = authHeader.replace("Bearer ", "");

      const data = await this.uc.me(token);

      Loggers.auth.info("api.modules.auth.fetched_me", { token }, req);

      return ResponseTrait.success(res, {
        module: MODULE.AUTH,
        httpCode: HTTP.OK,
        statusLabel: RESP_STATUS.OK,
        message: getMessage(this.lang, "api.modules.auth.fetched_me"),
        data,
      });
    } catch (e) {
      Loggers.auth.error(e, {}, req);
      return this.handleException(e, MODULE.AUTH, req, res);
    }
  }

  async logout(req: Request, res: Response) {
    try {
      this.setLang(req);

      const authHeader = req.headers["authorization"];
      if (!authHeader) {
        throw AuthError("api.modules.auth.validation.token_not_found");
      }

      const token = authHeader.replace("Bearer ", "");

      await this.uc.logout(token);

      return ResponseTrait.success(res, {
        module: MODULE.AUTH,
        httpCode: HTTP.OK,
        statusLabel: RESP_STATUS.OK,
        message: getMessage(this.lang, "api.modules.auth.logout_success"),
      });
    } catch (e) {
      Loggers.auth.error(e, {}, req);
      return this.handleException(e, MODULE.AUTH, req, res);
    }
  }
}