import { Request, Response } from "express";
import { BaseController } from "@/shared/controllers/base.controller";
import { UserUseCase } from "@/modules/v1/user/usecases/user.usecase";
import { ResponseTrait } from "@/shared/traits/response.trait";
import { MODULE, RESP_STATUS } from "@/shared/constants/response-code";
import { HTTP } from "@/shared/constants/http-status";
import { getMessage } from "@/shared/lang";
import { Loggers } from "@/shared/utils/logger";
import { validateOrThrow } from "@/shared/utils/zod";
import { CreateUserSchema } from "@/modules/v1/user/domains/user.types";

export class UserController extends BaseController {
  uc: UserUseCase;

  constructor() {
    super();
    this.uc = new UserUseCase();
  }

  async getAll(req: Request, res: Response) {
    try {
      this.setLang(req);

      const page = Number(req.query.page || 1);
      const perPage = Number(req.query.per_page || 10);

      const data = await this.uc.getAllUsers(page, perPage);

      Loggers.user.info("api.modules.user.fetched_all", { count: data.items.length }, req);

      return ResponseTrait.success(res, {
        module: MODULE.USER,
        httpCode: HTTP.OK,
        statusLabel: RESP_STATUS.OK,
        message: getMessage(this.lang, "api.modules.user.fetched_all"),
        data,
      });
    } catch (e) {
      Loggers.user.error(e, {}, req);
      return this.handleException(e, MODULE.USER, req, res);
    }
  }

  async getById(req: Request, res: Response) {
    try {
      this.setLang(req);

      const { id } = req.params;

      const data = await this.uc.getUser(id);

      Loggers.user.info("api.modules.user.fetched_one", { id }, req);

      return ResponseTrait.success(res, {
        module: MODULE.USER,
        httpCode: HTTP.OK,
        statusLabel: RESP_STATUS.OK,
        message: getMessage(this.lang, "api.modules.user.fetched_one"),
        data,
      });
    } catch (e) {
      Loggers.user.error(e, {}, req);
      return this.handleException(e, MODULE.USER, req, res);
    }
  }

  async create(req: Request, res: Response) {
    try {
      this.setLang(req);

      const body = req.body;

      validateOrThrow(CreateUserSchema, body, this.lang);

      const data = await this.uc.createUser(body);

      Loggers.user.info("api.modules.user.created", { id: data.id }, req);

      return ResponseTrait.success(res, {
        module: MODULE.USER,
        httpCode: HTTP.CREATED,
        statusLabel: RESP_STATUS.CREATED,
        message: getMessage(this.lang, "api.modules.user.created"),
        data,
      });
    } catch (e) {
      Loggers.user.error(e, {}, req);
      return this.handleException(e, MODULE.USER, req, res);
    }
  }

  async update(req: Request, res: Response) {
    try {
      this.setLang(req);

      const { id } = req.params;
      const body = req.body;

      const data = await this.uc.updateUser(id, body);

      Loggers.user.info("api.modules.user.updated", { id }, req);

      return ResponseTrait.success(res, {
        module: MODULE.USER,
        httpCode: HTTP.OK,
        statusLabel: RESP_STATUS.OK,
        message: getMessage(this.lang, "api.modules.user.updated"),
        data,
      });
    } catch (e) {
      Loggers.user.error(e, {}, req);
      return this.handleException(e, MODULE.USER, req, res);
    }
  }

  async delete(req: Request, res: Response) {
    try {
      this.setLang(req);

      const { id } = req.params;

      await this.uc.deleteUser(id);

      Loggers.user.info("api.modules.user.deleted", { id }, req);

      return ResponseTrait.success(res, {
        module: MODULE.USER,
        httpCode: HTTP.OK,
        statusLabel: RESP_STATUS.OK,
        message: getMessage(this.lang, "api.modules.user.deleted"),
      });
    } catch (e) {
      Loggers.user.error(e, {}, req);
      return this.handleException(e, MODULE.USER, req, res);
    }
  }
}