import { Filter } from "mongodb";
import { PostDBModel } from "../types/posts-db.type";
import { PostQueryInputModel } from "../types/posts-query-input.type";
import { Result, ResultErrorStatus, ResultSuccessStatus } from "../../../core/types/result.type";
import { failResult, okResult } from "../../../core/utils/formatters/result/result.formatter";
import { ERROR_MESSAGES } from "../../../core/consts/message/error.message.const";
import { postsToOutputMapper, postToOutputMapper } from "../mappers/post-to-output.mapper";
import { PostOutputModel } from "../types/posts-output.type";
import { injectable } from "inversify";
import { PostModel } from "../domain/posts.domain";
import { omitUndefined } from "mongoose";
@injectable()
export class PostsQueryRepository {
  async getAll(
    query: PostQueryInputModel & { blogId?: string },
  ): Promise<Result<{ items: PostOutputModel[]; totalCount: number }>> {
    const skip = (query.pageNumber - 1) * query.pageSize;
    const filter: Filter<PostDBModel | undefined> = omitUndefined({ blogId: query.blogId });

    const [items, totalCount] = await PostModel.findAndCount(filter, null, {
      sort: { [query.sortBy]: query.sortDirection },
      skip,
      limit: query.pageSize,
      lean: true,
    });

    return okResult({
      status: ResultSuccessStatus.Ok,
      data: { items: postsToOutputMapper(items), totalCount },
    });
  }
  async getPost(postId: string): Promise<Result<PostOutputModel>> {
    const post = await PostModel.findById(postId).lean();
    if (!post) {
      return failResult({
        status: ResultErrorStatus.NotFound,
        extensions: [ERROR_MESSAGES.NotFound("post id", postId)],
      });
    }
    return okResult({
      status: ResultSuccessStatus.Ok,
      data: postToOutputMapper(post),
    });
  }
}
