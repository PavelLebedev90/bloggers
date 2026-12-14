import { LikeDbModel } from "../../types/like.type";

export type CommentReactionDBModel = LikeDbModel & {
  commentId: string;
};
