import { LikeDbModel } from "../../types/like.type";

export type PostReactionDBModel = LikeDbModel & {
  postId: string;
};
