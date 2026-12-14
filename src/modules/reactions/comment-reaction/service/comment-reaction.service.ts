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
import { CommentReactionRepository } from "../repository/comment-reaction.repository";
import { ReactionStatus } from "../../../../core/types/reaction-status.type";
import { CommentReactionModel } from "../domain/comment-reaction.domain";
import { UserReactionDBModel } from "../../user-reaction/types/user-reaction-db.type";
import { CommentReactionDocumentModel } from "../domain/comment-reaction.entity";
@injectable()
export class CommentReactionService {
  constructor(
    @inject(CommentReactionRepository)
    protected commentReactionRepository: CommentReactionRepository,
  ) {}
  async getCommentReaction(
    commentReactionId: string,
  ): Promise<Result<CommentReactionDocumentModel>> {
    const commentReaction =
      await this.commentReactionRepository.getCommentReaction(commentReactionId);
    if (!commentReaction) {
      return failResult({
        status: ResultErrorStatus.NotFound,
        extensions: [ERROR_MESSAGES.Unauthorized("comment reaction id", commentReactionId)],
      });
    }
    return okResult({
      status: ResultSuccessStatus.Ok,
      data: commentReaction,
    });
  }
  async createCommentReaction(
    commentId: string,
    reactionStatus?: ReactionStatus,
  ): Promise<SuccessResult<string>> {
    const commentReaction = CommentReactionModel.createCommentReaction({
      commentId,
      reactionStatus,
    });

    await this.commentReactionRepository.save(commentReaction);

    return okResult({
      status: ResultSuccessStatus.Created,
      data: commentReaction._id.toString(),
    });
  }
  async updateCommentReaction(
    commentReactionId: string,
    userReaction: WithId<UserReactionDBModel> | undefined,
    inputReactionStatus: ReactionStatus,
  ): Promise<Result<null>> {
    const commentReaction = await this.getCommentReaction(commentReactionId);

    if (isError(commentReaction)) return commentReaction;

    commentReaction.data.update(userReaction, inputReactionStatus);

    await this.commentReactionRepository.save(commentReaction.data);

    return okResult({
      status: ResultSuccessStatus.NoContent,
      data: null,
    });
  }
}
