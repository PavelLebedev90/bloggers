import { ReactionStatus } from "../../../core/types/reaction-status.type";
import { LikeDbModel } from "../types/like.type";
import { UserReactionDBModel } from "../user-reaction/types/user-reaction-db.type";

export class ReactionEntity {
  protected static collectReaction({
    entityReaction,
    userReaction,
    inputReaction,
  }: {
    entityReaction: LikeDbModel;
    userReaction: UserReactionDBModel | undefined;
    inputReaction: ReactionStatus;
  }) {
    const result = {
      [ReactionStatus.Like]: entityReaction.likesCount,
      [ReactionStatus.Dislike]: entityReaction.dislikesCount,
      [ReactionStatus.None]: 0,
    };
    if (!userReaction) {
      result[inputReaction] += 1;
      return {
        likesCount: result[ReactionStatus.Like],
        dislikesCount: result[ReactionStatus.Dislike],
      };
    }
    result[inputReaction] += 1;
    result[userReaction.reactionStatus] -= 1;
    return {
      likesCount: result[ReactionStatus.Like],
      dislikesCount: result[ReactionStatus.Dislike],
    };
  }
}
