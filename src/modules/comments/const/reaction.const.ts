import { ReactionStatus } from "../../../core/types/reaction-status.type";
import { CommentReactionDBModel } from "../../reactions/comment-reaction/types/comment-reaction-db.type";

export const defaultCommentReaction: Omit<CommentReactionDBModel, "commentId"> = {
  dislikesCount: 0,
  likesCount: 0,
};

export const defaultUserReaction: ReactionStatus = ReactionStatus.None;
