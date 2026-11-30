import { HydratedDocument, model, Schema } from "mongoose";
import { loginRegex, objectIdRegex } from "../../../core/consts/regex/regex.const";
import { CommentDBModel } from "../types/comments-db.type";
import { COMMENTS_ROUTER } from "../const/comments-router-path.const";

export const CommentSchema = new Schema<CommentDBModel>({
  content: { type: String, minLength: 20, maxLength: 300, trim: true, required: true },
  postId: { type: String, match: objectIdRegex, required: true },
  userId: { type: String, match: objectIdRegex, required: true },
  userLogin: {
    type: String,
    minLength: 3,
    maxLength: 10,
    trim: true,
    match: loginRegex,
    required: true,
  },
  createdAt: { type: Date, default: Date.now },
});

export const CommentModel = model<CommentDBModel>(COMMENTS_ROUTER.ROOT, CommentSchema);

export type CommentDocumentModel = HydratedDocument<CommentDBModel>;
