import { ERROR_MESSAGES } from "../../../../core/consts/message/error.message.const";
import {
  Result,
  ResultErrorStatus,
  ResultSuccessStatus,
  SuccessResult,
} from "../../../../core/types/result.type";
import { WithId } from "mongodb";
import {
  failResult,
  isError,
  okResult,
} from "../../../../core/utils/formatters/result/result.formatter";
import { inject, injectable } from "inversify";
import { UserReactionRepository } from "../repository/user-reaction.repository";
import { ReactionStatus } from "../../../../core/types/reaction-status.type";
import { UserReactionDocumentModel } from "../domain/user-reaction.entity";
import { UserReactionModel } from "../domain/user-reaction.domain";
import { UserDBModel } from "../../../users/types/users-db.type";
@injectable()
export class UserReactionService {
  constructor(
    @inject(UserReactionRepository)
    protected userReactionRepository: UserReactionRepository,
  ) {}
  async getUserReaction(userReactionId: string): Promise<Result<UserReactionDocumentModel>> {
    const reaction = await this.userReactionRepository.getUserReaction(userReactionId);
    if (!reaction) {
      return failResult({
        status: ResultErrorStatus.NotFound,
        extensions: [ERROR_MESSAGES.Unauthorized("user id or reaction id")],
      });
    }
    return okResult({
      status: ResultSuccessStatus.Ok,
      data: reaction,
    });
  }
  async createUserReaction(
    reactionId: string,
    user: WithId<UserDBModel>,
    reactionStatus: ReactionStatus,
  ): Promise<SuccessResult<string>> {
    const userReaction = UserReactionModel.createUserReaction({
      reactionId,
      user,
      reactionStatus,
    });

    await this.userReactionRepository.save(userReaction);

    return okResult({
      status: ResultSuccessStatus.Created,
      data: userReaction._id.toString(),
    });
  }
  async updateUserReaction(
    userReactionId: string,
    reactionStatus: ReactionStatus,
  ): Promise<Result<null>> {
    const userReaction = await this.getUserReaction(userReactionId);
    if (isError(userReaction)) return userReaction;

    userReaction.data.update(reactionStatus);

    await this.userReactionRepository.save(userReaction.data);

    return okResult({
      status: ResultSuccessStatus.NoContent,
      data: null,
    });
  }
}
