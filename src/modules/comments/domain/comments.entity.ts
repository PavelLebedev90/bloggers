import { HydratedDocument } from "mongoose";
import { CommentDBModel } from "../types/comments-db.type";
import { CommentModel } from "./comments.domain";

export type CommentDocumentModel = HydratedDocument<CommentDBModel, CommentMethods>;

export interface CommentMethods {
  update(content: string): void;
}

export class CommentEntity implements CommentMethods {
  private constructor(public content: string) {}

  static createComment(dto: Omit<CommentDBModel, "createdAt">): CommentDocumentModel {
    const comment = new CommentModel({
      postId: dto.postId,
      userId: dto.userId,
      userLogin: dto.userLogin,
      content: dto.content,
      createdAt: new Date(),
    });
    return comment;
  }

  update(content: string) {
    this.content = content;
  }
}
