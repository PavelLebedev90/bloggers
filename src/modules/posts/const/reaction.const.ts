import { ReactionStatus } from "../../../core/types/reaction-status.type";
import { PostReactionDBModel } from "../../likes/post-reaction/types/post-reaction-db.type";

export const defaultPostReaction: Omit<PostReactionDBModel, "postId"> = {
  dislikesCount: 0,
  likesCount: 0,
};

export const defaultUserReaction: ReactionStatus = ReactionStatus.None;
