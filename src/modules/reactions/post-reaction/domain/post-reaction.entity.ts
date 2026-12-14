import { HydratedDocument } from "mongoose";
import { PostReactionDBModel } from "../types/post-reaction-db.type";
import { PostReactionModel } from "./post-reaction.domain";
import { ReactionStatus } from "../../../../core/types/reaction-status.type";
import { WithId } from "mongodb";
import { UserReactionDBModel } from "../../user-reaction/types/user-reaction-db.type";
import { ReactionEntity } from "../../domain/reaction.entity";

export type PostReactionDocumentModel = HydratedDocument<PostReactionDBModel, PostReactionMethods>;

export interface PostReactionMethods {
  update(
    userReaction: WithId<UserReactionDBModel> | undefined,
    inputReactionStatus: ReactionStatus,
  ): void;
}

export class PostReactionEntity extends ReactionEntity implements PostReactionMethods {
  private constructor(
    public postId: string,
    public likesCount: number,
    public dislikesCount: number,
  ) {
    super();
  }

  static createPostReaction(dto: {
    postId: string;
    reactionStatus: ReactionStatus | undefined;
  }): PostReactionDocumentModel {
    const postReaction = new PostReactionModel({
      postId: dto.postId,
      likesCount: dto.reactionStatus === ReactionStatus.Like ? 1 : 0,
      dislikesCount: dto.reactionStatus === ReactionStatus.Dislike ? 1 : 0,
    });
    return postReaction;
  }

  update(
    userReaction: WithId<UserReactionDBModel> | undefined,
    inputReactionStatus: ReactionStatus,
  ) {
    const reaction = PostReactionEntity.collectReaction({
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
