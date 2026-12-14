import { UsersRepository } from "../repository/users.repository";
import { Result, ResultErrorStatus, ResultSuccessStatus } from "../../../core/types/result.type";
import {
  failResult,
  isError,
  okResult,
} from "../../../core/utils/formatters/result/result.formatter";
import { ERROR_MESSAGES } from "../../../core/consts/message/error.message.const";
import { HashAdapter } from "../../../core/adapters/hash.adapter";
import { inject, injectable } from "inversify";
import mongoose from "mongoose";
import { UserDocumentModel } from "../domain/users.entity";
import { UserInputModel } from "../types/users-input.type";
import { UserModel } from "../domain/users.domain";
import { hashEnv } from "../../../core/config/hash.config";
@injectable()
export class UsersService {
  constructor(
    @inject(UsersRepository) protected usersRepository: UsersRepository,
    @inject(HashAdapter) protected hashAdapter: HashAdapter,
  ) {}
  async getUser(userId: string): Promise<Result<UserDocumentModel>> {
    const user = await this.usersRepository.getUser(userId);

    if (!user) {
      return failResult({
        status: ResultErrorStatus.NotFound,
        extensions: [ERROR_MESSAGES.NotFound("user id", userId)],
      });
    }
    return okResult({
      status: ResultSuccessStatus.Ok,
      data: user,
    });
  }
  async getUserByLoginOrEmail(
    loginOrEmail: string | { login?: string; email?: string },
  ): Promise<Result<UserDocumentModel>> {
    const user = await this.usersRepository.getUserByLoginOrEmail(loginOrEmail);
    if (!user) {
      return failResult({
        status: ResultErrorStatus.NotFound,
        extensions: [ERROR_MESSAGES.NotFound("loginOrEmail", JSON.stringify(loginOrEmail))],
      });
    }
    return okResult({
      status: ResultSuccessStatus.Ok,
      data: user,
    });
  }
  async getUserByEmailConfirmationCode(
    emailConfirmationCode: string,
  ): Promise<Result<UserDocumentModel>> {
    const user = await this.usersRepository.getUserByEmailConfirmationCode(emailConfirmationCode);
    if (!user) {
      return failResult({
        status: ResultErrorStatus.BadRequest,
        extensions: [ERROR_MESSAGES.BadRequest("code", emailConfirmationCode)],
      });
    }
    return okResult({
      status: ResultSuccessStatus.Ok,
      data: user,
    });
  }
  async createUser(
    bodyUser: UserInputModel,
    options: { isConfirmed: boolean },
  ): Promise<Result<{ userId: string; emailConfirmationCode: string | null }>> {
    const { password, ...restBodyUser } = bodyUser;
    const passwordHash = await this.getPasswordHash(password);
    try {
      const user = UserModel.createUser({
        ...restBodyUser,
        isConfirmed: options.isConfirmed,
        passwordHash,
      });

      await this.usersRepository.save(user);

      return okResult({
        status: ResultSuccessStatus.Created,
        data: { userId: user._id.toString(), emailConfirmationCode: user.emailConfirmationCode },
      });
    } catch (e) {
      if (e instanceof mongoose.mongo.MongoServerError && e.code === 11000) {
        const keyPattern = e.keyPattern as Record<string, string>;
        if (keyPattern?.email as string)
          return failResult({
            status: ResultErrorStatus.BadRequest,
            extensions: [ERROR_MESSAGES.BadRequest("email", bodyUser.email)],
          });
        if (keyPattern?.login as string)
          return failResult({
            status: ResultErrorStatus.BadRequest,
            extensions: [ERROR_MESSAGES.BadRequest("login", bodyUser.login)],
          });
      }
      throw e;
    }
  }
  async updateUser(
    userId: string,
    bodyUser: { isConfirmed: boolean } & Partial<Pick<UserInputModel, "password">>,
  ): Promise<Result<null>> {
    const user = await this.getUser(userId);
    if (isError(user)) return user;
    const { password, ...restBodyUser } = bodyUser;
    let passwordHash = undefined;
    if (password) passwordHash = await this.getPasswordHash(password);
    user.data.update({ ...restBodyUser, passwordHash });

    await this.usersRepository.save(user.data);

    return okResult({
      status: ResultSuccessStatus.NoContent,
      data: null,
    });
  }
  async deleteUser(userId: string): Promise<Result<null>> {
    const user = await this.getUser(userId);
    if (isError(user)) return user;
    await this.usersRepository.deleteUser(userId);

    return okResult({
      status: ResultSuccessStatus.NoContent,
      data: null,
    });
  }
  private async getPasswordHash(password: string) {
    return await this.hashAdapter.hash(password, {
      secret: hashEnv.PEPPER,
    });
  }
}
