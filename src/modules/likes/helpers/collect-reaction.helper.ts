import { ReactionStatus } from "../../../core/types/reaction-status.type";
import { CommentReactionDBModel } from "../comment-reaction/types/comment-reaction-db.type";
import { UserReactionDBModel } from "../user-reaction/types/user-reaction-db.type";

export const collectReaction = ({
  commentReaction,
  userReaction,
  inputReaction,
}: {
  commentReaction: CommentReactionDBModel;
  userReaction: UserReactionDBModel | undefined;
  inputReaction: ReactionStatus;
}) => {
  const result = {
    [ReactionStatus.Like]: commentReaction.likesCount,
    [ReactionStatus.Dislike]: commentReaction.dislikesCount,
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
};
