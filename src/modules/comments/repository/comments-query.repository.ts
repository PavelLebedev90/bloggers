import { Filter } from "mongodb";
import { CommentQueryInputModel } from "../types/comments-query-input.type";
import { CommentDBModel } from "../types/comments-db.type";
import { failResult, okResult } from "../../../core/utils/formatters/result/result.formatter";
import { Result, ResultErrorStatus, ResultSuccessStatus } from "../../../core/types/result.type";
import { ERROR_MESSAGES } from "../../../core/consts/message/error.message.const";
import { CommentOutputModel } from "../types/comments-output.type";
import { commentsToOutputMapper, commentToOutputMapper } from "../mappers/comment-to-output.mapper";
import { injectable } from "inversify";
import { CommentModel } from "../domain/comments.domain";
import { omitUndefined } from "mongoose";
@injectable()
export class CommentsQueryRepository {
  async getAll(
    query: CommentQueryInputModel & { postId?: string },
  ): Promise<Result<{ items: CommentOutputModel[]; totalCount: number }>> {
    const skip = (query.pageNumber - 1) * query.pageSize;
    const filter: Filter<CommentDBModel | undefined> = omitUndefined({ postId: query.postId });
    const [items, totalCount] = await CommentModel.findAndCount(filter, null, {
      sort: { [query.sortBy]: query.sortDirection },
      skip,
      limit: query.pageSize,
      lean: true,
    });

    return okResult({
      status: ResultSuccessStatus.Ok,
      data: { items: commentsToOutputMapper(items), totalCount },
    });
  }
  async getComment(commentId: string): Promise<Result<CommentOutputModel>> {
    const comment = await CommentModel.findById(commentId).lean();
    if (!comment) {
      return failResult({
        status: ResultErrorStatus.NotFound,
        extensions: [ERROR_MESSAGES.NotFound("comment id", commentId)],
      });
    }
    return okResult({
      status: ResultSuccessStatus.Ok,
      data: commentToOutputMapper(comment),
    });
  }
}
