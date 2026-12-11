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
import { PostReactionDBModel } from "../types/post-reaction-db.type";
import { PostReactionRepository } from "../repository/post-reaction.repository";
@injectable()
export class PostReactionService {
  constructor(
    @inject(PostReactionRepository)
    protected postReactionRepository: PostReactionRepository,
  ) {}
  async getPostReaction(postId: string): Promise<Result<WithId<PostReactionDBModel>>> {
    const postReaction = await this.postReactionRepository.getPostReaction(postId);
    if (!postReaction) {
      return failResult({
        status: ResultErrorStatus.NotFound,
        extensions: [ERROR_MESSAGES.Unauthorized("posts id", postId)],
      });
    }
    return okResult({
      status: ResultSuccessStatus.Ok,
      data: postReaction,
    });
  }
  async createPostReaction(
    postReactionBody: Partial<PostReactionDBModel> & { postId: string },
  ): Promise<SuccessResult<string>> {
    const postReactionDb: PostReactionDBModel = {
      postId: postReactionBody.postId,
      dislikesCount: postReactionBody.dislikesCount ?? 0,
      likesCount: postReactionBody.likesCount ?? 0,
    };
    const reactionId = await this.postReactionRepository.createPostReaction(postReactionDb);

    return okResult({
      status: ResultSuccessStatus.Created,
      data: reactionId,
    });
  }
  async updatePostReaction(
    postReactionId: string,
    bodyPostReaction: Omit<PostReactionDBModel, "postId">,
  ): Promise<SuccessResult<boolean>> {
    const isUpdated = await this.postReactionRepository.updatePostReaction(
      postReactionId,
      bodyPostReaction,
    );

    return okResult({
      status: ResultSuccessStatus.NoContent,
      data: isUpdated,
    });
  }
}
