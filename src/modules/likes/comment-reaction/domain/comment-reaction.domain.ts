import { HydratedDocument, model, Schema } from "mongoose";
import { objectIdRegex } from "../../../../core/consts/regex/regex.const";
import { COMMENT_REACTION_ROUTER } from "../const/comment-reaction-router-path.const";
import { CommentReactionDBModel } from "../types/comment-reaction-db.type";

export const CommentReactionSchema = new Schema<CommentReactionDBModel>({
  commentId: { type: String, match: objectIdRegex, required: true },
  dislikesCount: { type: Number, default: 0 },
  likesCount: { type: Number, default: 0 },
});

CommentReactionSchema.index({ commentId: 1 }, { name: "commentId_unique", unique: true });

export const CommentReactionModel = model<CommentReactionDBModel>(
  COMMENT_REACTION_ROUTER.ROOT,
  CommentReactionSchema,
  COMMENT_REACTION_ROUTER.ROOT,
);

export type CommentReactionDocumentModel = HydratedDocument<CommentReactionDBModel>;
