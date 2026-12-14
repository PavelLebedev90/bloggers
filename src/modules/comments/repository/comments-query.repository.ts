import { CommentQueryInputModel } from "../types/comments-query-input.type";
import { CommentWithReactions } from "../types/comments-db.type";
import { failResult, okResult } from "../../../core/utils/formatters/result/result.formatter";
import { Result, ResultErrorStatus, ResultSuccessStatus } from "../../../core/types/result.type";
import { CommentOutputModel } from "../types/comments-output.type";
import { commentsToOutputMapper, commentToOutputMapper } from "../mappers/comment-to-output.mapper";
import { injectable } from "inversify";
import { CommentModel } from "../domain/comments.domain";
import { omitUndefined } from "mongoose";
import { ERROR_MESSAGES } from "../../../core/consts/message/error.message.const";
import { SortDirection } from "../../../core/types/query.type";
import {
  getCommentAggregate,
  getCommentReactionsAggregate,
} from "../helpers/aggregate/get-comment.aggregate";
@injectable()
export class CommentsQueryRepository {
  async getAll(
    query: CommentQueryInputModel & { postId?: string },
    userId?: string,
  ): Promise<Result<{ items: CommentOutputModel[]; totalCount: number }>> {
    const skip = (query.pageNumber - 1) * query.pageSize;
    const sortDirection = query.sortDirection === SortDirection.ASC ? 1 : -1;
    const filter = omitUndefined({ postId: query.postId });
    const [page] = await CommentModel.aggregate<{
      items: CommentWithReactions[];
      totalCount: { value: number }[];
    }>([
      { $match: filter },
      {
        $facet: {
          items: [
            { $sort: { [query.sortBy]: sortDirection } },
            { $skip: skip },
            { $limit: query.pageSize },
            ...getCommentReactionsAggregate(userId),
          ],
          totalCount: [{ $count: "value" }],
        },
      },
    ]);

    return okResult({
      status: ResultSuccessStatus.Ok,
      data: {
        items: commentsToOutputMapper(page?.items ?? []),
        totalCount: page?.totalCount[0]?.value ?? 0,
      },
    });
  }
  async getCommentWithReactions(
    commentId: string,
    userId?: string,
  ): Promise<Result<CommentOutputModel>> {
    const pipeline = getCommentAggregate(commentId, userId);
    const [comment] = await CommentModel.aggregate<CommentWithReactions>(pipeline);

    if (!comment) {
      return failResult({
        status: ResultErrorStatus.NotFound,
        extensions: [ERROR_MESSAGES.NotFound("comment id", commentId)],
      });
    }

    const commentReaction = comment.commentReaction;
    const userReaction = comment.userReaction;
    return okResult({
      status: ResultSuccessStatus.Ok,
      data: commentToOutputMapper(comment, commentReaction, userReaction?.reactionStatus),
    });
  }
}
