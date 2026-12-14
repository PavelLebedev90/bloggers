import { PaginationMetaView } from "../../../core/types/query.type";
import { ReactionStatus } from "../../../core/types/reaction-status.type";
import { LikeDbModel } from "../../reactions/types/like.type";

export type NewestLike = {
  addedAt: Date;
  userId: string;
  login: string;
};
export type PostOutputModel = {
  id: string;
  title: string;
  shortDescription: string;
  content: string;
  blogId: string;
  blogName: string;
  createdAt: Date;
  extendedLikesInfo: LikeDbModel & {
    myStatus: ReactionStatus;
    newestLikes: NewestLike[];
  };
};

export type PostOutputModelWithMeta = PaginationMetaView & {
  items: PostOutputModel[];
};
