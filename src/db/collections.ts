import { CommentReactionModel } from "../modules/reactions/comment-reaction/domain/comment-reaction.domain";
import { PostReactionModel } from "../modules/reactions/post-reaction/domain/post-reaction.domain";
import { UserReactionModel } from "../modules/reactions/user-reaction/domain/user-reaction.domain";
import { PostModel } from "../modules/posts/domain/posts.domain";
import { RateLimitModel } from "../modules/rateLimits/domain/rateLimits.domain";
import { SecurityDeviceModel } from "../modules/securityDevices/domain/securityDevices.domain";
import { UserModel } from "../modules/users/domain/users.domain";

export async function ensureIndexes(): Promise<void> {
  await PostModel.init();
  await RateLimitModel.init();
  await SecurityDeviceModel.init();
  await UserModel.init();
  await CommentReactionModel.init();
  await PostReactionModel.init();
  await UserReactionModel.init();
}
