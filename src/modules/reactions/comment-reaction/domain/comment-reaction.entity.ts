import { HydratedDocument } from "mongoose";
import { ReactionStatus } from "../../../../core/types/reaction-status.type";
import { WithId } from "mongodb";
import { UserReactionDBModel } from "../../user-reaction/types/user-reaction-db.type";
import { ReactionEntity } from "../../domain/reaction.entity";
import { CommentReactionDBModel } from "../types/comment-reaction-db.type";
import { CommentReactionModel } from "./comment-reaction.domain";

export type CommentReactionDocumentModel = HydratedDocument<
  CommentReactionDBModel,
  CommentReactionMethods
>;

export interface CommentReactionMethods {
  update(
    userReaction: WithId<UserReactionDBModel> | undefined,
    inputReactionStatus: ReactionStatus,
  ): void;
}

export class CommentReactionEntity extends ReactionEntity implements CommentReactionMethods {
  private constructor(
    public commentId: string,
    public likesCount: number,
    public dislikesCount: number,
  ) {
    super();
  }

  static createCommentReaction(dto: {
    commentId: string;
    reactionStatus: ReactionStatus | undefined;
  }): CommentReactionDocumentModel {
    const commentReaction = new CommentReactionModel({
      commentId: dto.commentId,
      likesCount: dto.reactionStatus === ReactionStatus.Like ? 1 : 0,
      dislikesCount: dto.reactionStatus === ReactionStatus.Dislike ? 1 : 0,
    });
    return commentReaction;
  }

  update(
    userReaction: WithId<UserReactionDBModel> | undefined,
    inputReactionStatus: ReactionStatus,
  ) {
    const reaction = CommentReactionEntity.collectReaction({
      entityReaction: {
        dislikesCount: this.dislikesCount,
        likesCount: this.likesCount,
      },
      userReaction,
      inputReaction: inputReactionStatus,
    });

    Object.assign(this, reaction);
  }
}
