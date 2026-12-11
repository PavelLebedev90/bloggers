import { WithId } from "mongodb";
import { UserReactionDBModel } from "../../likes/user-reaction/types/user-reaction-db.type";
import { PostReactionDBModel } from "../../likes/post-reaction/types/post-reaction-db.type";

export type PostDBModel = {
  title: string;
  shortDescription: string;
  content: string;
  blogId: string;
  blogName: string;
  createdAt: Date;
};

export type PostWithReactions = WithId<PostDBModel> & {
  postReaction?: WithId<PostReactionDBModel>;
  userReaction?: WithId<UserReactionDBModel>;
  newestLikes?: WithId<UserReactionDBModel>[];
};
