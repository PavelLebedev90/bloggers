import { PaginationMetaView } from "../../../core/types/query.type";
import { ReactionStatus } from "../../../core/types/reaction-status.type";

export type CommentOutputModel = {
  id: string;
  content: string;
  commentatorInfo: {
    userId: string;
    userLogin: string;
  };
  likesInfo: {
    likesCount: number;
    dislikesCount: number;
    myStatus: ReactionStatus;
  };
  createdAt: Date;
};

export type CommentOutputModelWithMeta = PaginationMetaView & {
  items: CommentOutputModel[];
};
