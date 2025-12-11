import { Request, Response } from "express";
import { BaseController } from "@/shared/controllers/base.controller";
import { CategoryUseCase } from "@/modules/v1/category/usecases/category.usecase";
import { ResponseTrait } from "@/shared/traits/response.trait";
import { MODULE, RESP_STATUS } from "@/shared/constants/response-code";
import { HTTP } from "@/shared/constants/http-status";
import { getMessage } from "@/shared/lang";
import { Loggers } from "@/shared/utils/logger";
import { validateOrThrow } from "@/shared/utils/zod";
import { CreateCategorySchema } from "@/modules/v1/category/domains/category.types";

export class CategoryController extends BaseController {
  uc: CategoryUseCase;

  constructor() {
    super();
    this.uc = new CategoryUseCase();
  }

  async getAll(req: Request, res: Response) {
    try {
      this.setLang(req);

      const page = Number(req.query.page) || 1;
      const perPage = Number(req.query.per_page) || 10;

      const data = await this.uc.getAllCategories(page, perPage);

      Loggers.category.info("api.modules.category.fetched_all", { count: data.items.length }, req);
      return ResponseTrait.success(res, {
        module: MODULE.CATEGORY,
        httpCode: HTTP.OK,
        statusLabel: RESP_STATUS.OK,
        message: getMessage(this.lang, "api.modules.category.fetched_all"),
        data,
      });
    } catch (e) {
      Loggers.category.error(e, {}, req);
      return this.handleException(e, MODULE.CATEGORY, req, res);
    }
  }

  async getById(req: Request, res: Response) {
    try {
      this.setLang(req);

      const id = Number(req.params.id);
      const data = await this.uc.getCategory(id);

      Loggers.category.info("api.modules.category.fetched_one", { id }, req);
      return ResponseTrait.success(res, {
        module: MODULE.CATEGORY,
        httpCode: HTTP.OK,
        statusLabel: RESP_STATUS.OK,
        message: getMessage(this.lang, "api.modules.category.fetched_one"),
        data,
      });
    } catch (e) {
      Loggers.category.error(e, {}, req);
      return this.handleException(e, MODULE.CATEGORY, req, res);
    }
  }

  async create(req: Request, res: Response) {
    try {
      this.setLang(req);

      const body = req.body;

      validateOrThrow(CreateCategorySchema, body, this.lang);

      const data = await this.uc.createCategory(body);

      Loggers.category.info("api.modules.category.created", { id: data.id }, req);
      return ResponseTrait.success(res, {
        module: MODULE.CATEGORY,
        httpCode: HTTP.CREATED,
        statusLabel: RESP_STATUS.CREATED,
        message: getMessage(this.lang, "api.modules.category.created"),
        data,
      });
    } catch (e) {
      Loggers.category.error(e, {}, req);
      return this.handleException(e, MODULE.CATEGORY, req, res);
    }
  }

  async update(req: Request, res: Response) {
    try {
      this.setLang(req);

      const id = Number(req.params.id);
      const body = req.body;

      const data = await this.uc.updateCategory(id, body);

      Loggers.category.info("api.modules.category.updated", { id }, req);
      return ResponseTrait.success(res, {
        module: MODULE.CATEGORY,
        httpCode: HTTP.OK,
        statusLabel: RESP_STATUS.OK,
        message: getMessage(this.lang, "api.modules.category.updated"),
        data,
      });
    } catch (e) {
      Loggers.category.error(e, {}, req);
      return this.handleException(e, MODULE.CATEGORY, req, res);
    }
  }

  async delete(req: Request, res: Response) {
    try {
      this.setLang(req);

      const id = Number(req.params.id);
      await this.uc.deleteCategory(id);

      Loggers.category.info("api.modules.category.deleted", { id }, req);
      return ResponseTrait.success(res, {
        module: MODULE.CATEGORY,
        httpCode: HTTP.OK,
        statusLabel: RESP_STATUS.OK,
        message: getMessage(this.lang, "api.modules.category.deleted"),
      });
    } catch (e) {
      Loggers.category.error(e, {}, req);
      return this.handleException(e, MODULE.CATEGORY, req, res);
    }
  }
}