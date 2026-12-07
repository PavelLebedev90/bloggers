import { ReactionStatus } from "../../../core/types/reaction-status.type";

export type CommentInputModel = {
  content: string;
};

export type CommentLikeInputModel = {
  likeStatus: ReactionStatus;
};
