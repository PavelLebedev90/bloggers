import { WithId } from "mongodb";
import { UserReactionDBModel } from "../../reactions/user-reaction/types/user-reaction-db.type";
import { PostReactionDBModel } from "../../reactions/post-reaction/types/post-reaction-db.type";

export type BlogFieldsByPost = {
  blogId: string;
  blogName: string;
};

export type PostDBModel = BlogFieldsByPost & {
  title: string;
  shortDescription: string;
  content: string;
  createdAt: Date;
};

export type PostWithReactions = WithId<PostDBModel> & {
  postReaction?: WithId<PostReactionDBModel>;
  userReaction?: WithId<UserReactionDBModel>;
  newestLikes?: WithId<UserReactionDBModel>[];
};
