import {
  Result,
  ResultErrorStatus,
  ResultSuccessStatus,
  SuccessResult,
} from "../../../../core/types/result.type";
import {
  failResult,
  isError,
  okResult,
} from "../../../../core/utils/formatters/result/result.formatter";
import { inject, injectable } from "inversify";
import { PostReactionRepository } from "../repository/post-reaction.repository";
import { PostReactionModel } from "../domain/post-reaction.domain";
import { ReactionStatus } from "../../../../core/types/reaction-status.type";
import { WithId } from "mongodb";
import { UserReactionDBModel } from "../../user-reaction/types/user-reaction-db.type";
import { ERROR_MESSAGES } from "../../../../core/consts/message/error.message.const";
import { PostReactionDocumentModel } from "../domain/post-reaction.entity";
@injectable()
export class PostReactionService {
  constructor(
    @inject(PostReactionRepository)
    protected postReactionRepository: PostReactionRepository,
  ) {}
  async getPostReaction(postReactionId: string): Promise<Result<PostReactionDocumentModel>> {
    const postReaction = await this.postReactionRepository.getPostReaction(postReactionId);
    if (!postReaction) {
      return failResult({
        status: ResultErrorStatus.NotFound,
        extensions: [ERROR_MESSAGES.Unauthorized("post reaction id", postReactionId)],
      });
    }
    return okResult({
      status: ResultSuccessStatus.Ok,
      data: postReaction,
    });
  }
  async createPostReaction(
    postId: string,
    reactionStatus?: ReactionStatus,
  ): Promise<SuccessResult<string>> {
    const postReaction = PostReactionModel.createPostReaction({ postId, reactionStatus });

    await this.postReactionRepository.save(postReaction);

    return okResult({
      status: ResultSuccessStatus.Created,
      data: postReaction._id.toString(),
    });
  }
  async updatePostReaction(
    postReactionId: string,
    userReaction: WithId<UserReactionDBModel> | undefined,
    inputReactionStatus: ReactionStatus,
  ): Promise<Result<null>> {
    const postReaction = await this.getPostReaction(postReactionId);

    if (isError(postReaction)) return postReaction;

    postReaction.data.update(userReaction, inputReactionStatus);

    await this.postReactionRepository.save(postReaction.data);

    return okResult({
      status: ResultSuccessStatus.NoContent,
      data: null,
    });
  }
}
