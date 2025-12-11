import { CategoryRepository } from "@/modules/v1/category/repositories/category.repository";
import { CreateCategoryDTO, UpdateCategoryDTO } from "@/modules/v1/category/domains/category.types";
import { DefaultServer } from "@/core/db";
import { ValidationError, NotFoundError } from "@/shared/utils/errors";

export class CategoryUseCase {
  repo: CategoryRepository;

  constructor() {
    this.repo = new CategoryRepository();
  }

  async getAllCategories(page: number = 1, perPage: number = 10) {
    const { items, total } = await this.repo.findAll(page, perPage);

    return {
      items,
      pagination: {
        current_page: page,
        per_page: perPage,
        total,
        total_pages: Math.ceil(total / perPage),
      },
    };
  }

  async getCategory(id: number) {
    if (isNaN(id) || id <= 0) {
      throw ValidationError("api.common.invalid_id");
    }

    const data = await this.repo.findById(id);
    if (!data) {
      throw NotFoundError("api.modules.category.not_found");
    }
    return data;
  }

  async createCategory(payload: CreateCategoryDTO) {
    const isExist = await this.repo.isExist(payload.name);
    if (isExist) {
      throw ValidationError("api.modules.category.validation.category.exists");
    }

    // begin transaction example
    const db = await DefaultServer();

    // transaksi Drizzle
    return db.transaction(async (tx: any) => {
      const user = await this.repo.create(payload, tx);

      return user;
    });
  }

  async updateCategory(id: number, payload: UpdateCategoryDTO) {
    const category = await this.repo.findById(id);
    if (!category) {
      throw NotFoundError("api.modules.category.not_found");
    }

    const db = await DefaultServer();

    return db.transaction(async (tx: any) => {
      const updatedCategory = await this.repo.update(id, payload, tx);

      return updatedCategory;
    });
  }

  async deleteCategory(id: number) {
    const category = await this.repo.findById(id);
    if (!category) {
      throw NotFoundError("api.modules.category.not_found");
    }

    const db = await DefaultServer();

    return db.transaction(async (tx: any) => {
      await this.repo.delete(id, tx);

      return;
    });
  }
}
