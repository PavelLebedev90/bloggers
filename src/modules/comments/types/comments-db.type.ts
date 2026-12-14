import { WithId } from "mongodb";
import { CommentReactionDBModel } from "../../reactions/comment-reaction/types/comment-reaction-db.type";
import { UserReactionDBModel } from "../../reactions/user-reaction/types/user-reaction-db.type";

export type CommentDBModel = {
  content: string;
  postId: string;
  userId: string;
  userLogin: string;
  createdAt: Date;
};

export type CommentWithReactions = WithId<CommentDBModel> & {
  commentReaction?: WithId<CommentReactionDBModel>;
  userReaction?: WithId<UserReactionDBModel>;
};
