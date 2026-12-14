import { PostWithReactions } from "../types/posts-db.type";
import { PostQueryInputModel } from "../types/posts-query-input.type";
import { Result, ResultErrorStatus, ResultSuccessStatus } from "../../../core/types/result.type";
import { failResult, okResult } from "../../../core/utils/formatters/result/result.formatter";
import { ERROR_MESSAGES } from "../../../core/consts/message/error.message.const";
import { postsToOutputMapper, postToOutputMapper } from "../mappers/post-to-output.mapper";
import { PostOutputModel } from "../types/posts-output.type";
import { injectable } from "inversify";
import { PostModel } from "../domain/posts.domain";
import { omitUndefined } from "mongoose";

import { SortDirection } from "../../../core/types/query.type";
import {
  getPostAggregate,
  getPostReactionsAggregate,
} from "../helpers/aggregate/get-post.aggregate";
@injectable()
export class PostsQueryRepository {
  async getAll(
    query: PostQueryInputModel & { blogId?: string },
    userId?: string,
  ): Promise<Result<{ items: PostOutputModel[]; totalCount: number }>> {
    const skip = (query.pageNumber - 1) * query.pageSize;
    const sortDirection = query.sortDirection === SortDirection.ASC ? 1 : -1;
    const filter = omitUndefined({ blogId: query.blogId });
    const [page] = await PostModel.aggregate<{
      items: PostWithReactions[];
      totalCount: { value: number }[];
    }>([
      { $match: filter },
      {
        $facet: {
          items: [
            { $sort: { [query.sortBy]: sortDirection } },
            { $skip: skip },
            { $limit: query.pageSize },
            ...getPostReactionsAggregate(userId),
          ],
          totalCount: [{ $count: "value" }],
        },
      },
    ]);

    return okResult({
      status: ResultSuccessStatus.Ok,
      data: {
        items: postsToOutputMapper(page?.items ?? []),
        totalCount: page?.totalCount[0]?.value ?? 0,
      },
    });
  }
  async getPostWithReactions(postId: string, userId?: string): Promise<Result<PostOutputModel>> {
    const pipeline = getPostAggregate(postId, userId);
    const [post] = await PostModel.aggregate<PostWithReactions>(pipeline);

    if (!post) {
      return failResult({
        status: ResultErrorStatus.NotFound,
        extensions: [ERROR_MESSAGES.NotFound("post id", postId)],
      });
    }
    return okResult({
      status: ResultSuccessStatus.Ok,
      data: postToOutputMapper(
        post,
        post.postReaction,
        post.userReaction?.reactionStatus,
        post.newestLikes,
      ),
    });
  }
}
