import { Filter } from "mongodb";
import { UserDBModel } from "../types/users-db.type";
import { UserQueryInputModel } from "../types/users-query-input.type";
import { Result, ResultErrorStatus, ResultSuccessStatus } from "../../../core/types/result.type";
import { failResult, okResult } from "../../../core/utils/formatters/result/result.formatter";
import { ERROR_MESSAGES } from "../../../core/consts/message/error.message.const";
import { UserOutputModel } from "../types/users-output.type";
import { usersToOutputMapper, userToOutputMapper } from "../mappers/user-to-output.mapper";
import { injectable } from "inversify";
import { UserModel } from "../domain/users.domain";
@injectable()
export class UsersQueryRepository {
  async getAll(
    query: UserQueryInputModel,
  ): Promise<Result<{ items: UserOutputModel[]; totalCount: number }>> {
    const skip = (query.pageNumber - 1) * query.pageSize;
    const filter: Filter<UserDBModel> = {};
    const filterQuery = {
      email: query.searchEmailTerm,
      login: query.searchLoginTerm,
    };
    Object.entries(filterQuery)
      .filter(([, value]) => !!value)
      .forEach(([key, value]) => {
        if (!filter.$or) {
          filter.$or = [];
        }
        filter.$or.push({ [key]: { $regex: value, $options: "i" } });
      });

    const [items, totalCount] = await UserModel.findAndCount(filter, null, {
      sort: { [query.sortBy]: query.sortDirection },
      skip,
      limit: query.pageSize,
      lean: true,
    });

    return okResult({
      status: ResultSuccessStatus.Ok,
      data: { items: usersToOutputMapper(items), totalCount },
    });
  }
  async getUser(userId: string): Promise<Result<UserOutputModel>> {
    const user = await UserModel.findById(userId).lean();

    if (!user) {
      return failResult({
        status: ResultErrorStatus.NotFound,
        extensions: [ERROR_MESSAGES.NotFound("user id", userId)],
      });
    }
    return okResult({
      status: ResultSuccessStatus.Ok,
      data: userToOutputMapper(user),
    });
  }
}
