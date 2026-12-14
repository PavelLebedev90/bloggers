import { Model, model, Schema } from "mongoose";
import { loginRegex, objectIdRegex } from "../../../core/consts/regex/regex.const";
import { CommentDBModel } from "../types/comments-db.type";
import { COMMENTS_ROUTER } from "../const/comments-router-path.const";
import { CommentEntity, CommentMethods } from "./comments.entity";

export type CommentModel = Model<CommentDBModel, unknown, CommentMethods> & typeof CommentEntity;

export const CommentSchema = new Schema<CommentDBModel, CommentModel, CommentMethods>({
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

CommentSchema.loadClass(CommentEntity);

export const CommentModel = model<CommentDBModel, CommentModel>(
  COMMENTS_ROUTER.ROOT,
  CommentSchema,
);
