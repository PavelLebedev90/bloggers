import { WithId } from "mongodb";
import { CommentDBModel, CommentWithReactions } from "../types/comments-db.type";
import { CommentOutputModel } from "../types/comments-output.type";
import { CommentReactionDBModel } from "../../reactions/comment-reaction/types/comment-reaction-db.type";
import { ReactionStatus } from "../../../core/types/reaction-status.type";
import { defaultCommentReaction, defaultUserReaction } from "../const/reaction.const";

export const commentToOutputMapper = (
  comment: WithId<CommentDBModel>,
  commentReaction: Omit<CommentReactionDBModel, "commentId"> = defaultCommentReaction,
  userReaction: ReactionStatus = defaultUserReaction,
): CommentOutputModel => {
  const { _id, content, userId, userLogin, createdAt } = comment;
  return {
    id: _id.toString(),
    commentatorInfo: {
      userId,
      userLogin,
    },
    likesInfo: {
      dislikesCount: commentReaction.dislikesCount,
      likesCount: commentReaction.likesCount,
      myStatus: userReaction,
    },
    content,
    createdAt,
  };
};

export const commentsToOutputMapper = (dbData: CommentWithReactions[]): CommentOutputModel[] => {
  return dbData.map((comment) =>
    commentToOutputMapper(comment, comment.commentReaction, comment.userReaction?.reactionStatus),
  );
};
