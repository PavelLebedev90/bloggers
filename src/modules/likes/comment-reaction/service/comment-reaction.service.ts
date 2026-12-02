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
import { CommentReactionDBModel } from "../types/comment-reaction-db.type";
import { CommentReactionRepository } from "../repository/comment-reaction.repository";
@injectable()
export class CommentReactionService {
  constructor(
    @inject(CommentReactionRepository)
    protected commentReactionRepository: CommentReactionRepository,
  ) {}
  async getCommentReaction(commentId: string): Promise<Result<WithId<CommentReactionDBModel>>> {
    const commentReaction = await this.commentReactionRepository.getCommentReaction(commentId);
    if (!commentReaction) {
      return failResult({
        status: ResultErrorStatus.NotFound,
        extensions: [ERROR_MESSAGES.Unauthorized("comments id", commentId)],
      });
    }
    return okResult({
      status: ResultSuccessStatus.Ok,
      data: commentReaction,
    });
  }
  async createCommentReaction(
    commentReactionBody: Partial<CommentReactionDBModel> & { commentId: string },
  ): Promise<SuccessResult<string>> {
    const commentReactionDb: CommentReactionDBModel = {
      commentId: commentReactionBody.commentId,
      dislikesCount: commentReactionBody.dislikesCount ?? 0,
      likesCount: commentReactionBody.likesCount ?? 0,
    };
    const reactionId =
      await this.commentReactionRepository.createCommentReaction(commentReactionDb);

    return okResult({
      status: ResultSuccessStatus.Created,
      data: reactionId,
    });
  }
  async updateCommentReaction(
    commentReactionId: string,
    bodyCommentReaction: Omit<CommentReactionDBModel, "commentId">,
  ): Promise<SuccessResult<boolean>> {
    const isUpdated = await this.commentReactionRepository.updateCommentReaction(
      commentReactionId,
      bodyCommentReaction,
    );

    return okResult({
      status: ResultSuccessStatus.NoContent,
      data: isUpdated,
    });
  }
}
