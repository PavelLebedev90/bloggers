import { HydratedDocument } from "mongoose";
import { ReactionStatus } from "../../../../core/types/reaction-status.type";
import { UserReactionDBModel } from "../../user-reaction/types/user-reaction-db.type";
import { UserReactionModel } from "./user-reaction.domain";
import { WithId } from "mongodb";
import { UserDBModel } from "../../../users/types/users-db.type";

export type UserReactionDocumentModel = HydratedDocument<UserReactionDBModel, UserReactionMethods>;

export interface UserReactionMethods {
  update(reactionStatus: ReactionStatus): void;
}

export class UserReactionEntity implements UserReactionMethods {
  private constructor(public reactionStatus: ReactionStatus) {}

  static createUserReaction(dto: {
    user: WithId<UserDBModel>;
    reactionId: string;
    reactionStatus: ReactionStatus | undefined;
  }): UserReactionDocumentModel {
    const userReaction = new UserReactionModel({
      userId: dto.user._id.toString(),
      login: dto.user.login,
      reactionId: dto.reactionId,
      reactionStatus: dto.reactionStatus,
      addedAt: new Date(),
    });
    return userReaction;
  }

  update(reactionStatus: ReactionStatus) {
    this.reactionStatus = reactionStatus;
  }
}
