import { ReactionStatus } from "../../../../core/types/reaction-status.type";

export type UserReactionDBModel = {
  userId: string;
  reactionId: string;
  reactionStatus: ReactionStatus;
  addedAt: Date;
  login: string;
};
