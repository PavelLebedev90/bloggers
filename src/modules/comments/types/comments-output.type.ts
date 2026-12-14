import { PaginationMetaView } from "../../../core/types/query.type";
import { ReactionStatus } from "../../../core/types/reaction-status.type";
import { LikeDbModel } from "../../reactions/types/like.type";

export type CommentOutputModel = {
  id: string;
  content: string;
  commentatorInfo: {
    userId: string;
    userLogin: string;
  };
  likesInfo: LikeDbModel & {
    myStatus: ReactionStatus;
  };
  createdAt: Date;
};

export type CommentOutputModelWithMeta = PaginationMetaView & {
  items: CommentOutputModel[];
};
