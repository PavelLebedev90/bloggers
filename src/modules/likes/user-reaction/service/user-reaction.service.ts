import { ERROR_MESSAGES } from "../../../../core/consts/message/error.message.const";
import {
  Result,
  ResultErrorStatus,
  ResultSuccessStatus,
  SuccessResult,
} from "../../../../core/types/result.type";
import { WithId } from "mongodb";
import { failResult, okResult } from "../../../../core/utils/formatters/result/result.formatter";
import { inject, injectable } from "inversify";
import { UserReactionRepository } from "../repository/user-reaction.repository";
import { UserReactionDBModel } from "../types/user-reaction-db.type";
import { ReactionStatus } from "../../../../core/types/reaction-status.type";
@injectable()
export class UserReactionService {
  constructor(
    @inject(UserReactionRepository)
    protected userReactionRepository: UserReactionRepository,
  ) {}
  async getUserReaction(
    userId: string,
    reactionId: string,
  ): Promise<Result<WithId<UserReactionDBModel>>> {
    const reaction = await this.userReactionRepository.getUserReaction(userId, reactionId);
    if (!reaction) {
      return failResult({
        status: ResultErrorStatus.NotFound,
        extensions: [ERROR_MESSAGES.Unauthorized("user id or like id")],
      });
    }
    return okResult({
      status: ResultSuccessStatus.Ok,
      data: reaction,
    });
  }
  async createUserReaction(reaction: UserReactionDBModel): Promise<SuccessResult<string>> {
    const userReactionId = await this.userReactionRepository.createUserReaction(reaction);
    return okResult({
      status: ResultSuccessStatus.Created,
      data: userReactionId,
    });
  }
  async updateUserReaction(
    userReactionId: string,
    reactionStatus: ReactionStatus,
  ): Promise<SuccessResult<boolean>> {
    const isUpdated = await this.userReactionRepository.updateUserReaction(
      userReactionId,
      reactionStatus,
    );

    return okResult({
      status: ResultSuccessStatus.NoContent,
      data: isUpdated,
    });
  }
}
