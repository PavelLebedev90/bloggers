import { ReactionStatus } from "../../../core/types/reaction-status.type";

export type PostInputModel = {
  title: string;
  shortDescription: string;
  content: string;
  blogId: string;
};

export type PostLikeInputModel = {
  likeStatus: ReactionStatus;
};
