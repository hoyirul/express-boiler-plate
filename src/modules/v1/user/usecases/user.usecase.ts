import { UserRepository } from "@/modules/v1/user/repositories/user.repository";
import { CreateUserDTO, UpdateUserDTO } from "@/modules/v1/user/domains/user.types";
import { DefaultServer } from "@/core/db";
import { ValidationError, NotFoundError } from "@/shared/utils/errors";

export class UserUseCase {
  repo: UserRepository;

  constructor() {
    this.repo = new UserRepository();
  }

  async getAllUsers(page: number = 1, perPage: number = 10) {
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

  async getUser(id: string) {
    if (isNaN(Number(id)) || Number(id) <= 0) {
      throw ValidationError("api.common.invalid_id");
    }

    const data = await this.repo.findById(id);
    if (!data) {
      throw NotFoundError("api.modules.user.not_found");
    }
    return data;
  }

  async createUser(payload: CreateUserDTO) {
    const isExist = await this.repo.isExist(payload.name, payload.email, payload.status);
    if (isExist) {
      throw ValidationError("api.modules.user.validation.user.exists");
    }

    // begin transaction example
    const db = await DefaultServer();

    // transaksi Drizzle
    return db.transaction(async (tx: any) => {
      const user = await this.repo.create(payload, tx);

      return user;
    });
  }

  async updateUser(id: string, payload: UpdateUserDTO) {
    const user = await this.repo.findById(id);
    if (!user) {
      throw NotFoundError("api.modules.user.not_found");
    }

    const db = await DefaultServer();

    return db.transaction(async (tx: any) => {
      const updatedUser = await this.repo.update(id, payload, tx);

      return updatedUser;
    });
  }

  async deleteUser(id: string) {
    const user = await this.repo.findById(id);
    if (!user) {
      throw NotFoundError("api.modules.user.not_found");
    }

    const db = await DefaultServer();

    return db.transaction(async (tx: any) => {
      await this.repo.delete(id, tx);

      return;
    });
  }
}
