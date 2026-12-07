import { HydratedDocument, model, Schema } from "mongoose";
import { objectIdRegex } from "../../../core/consts/regex/regex.const";
import { PostDBModel } from "../types/posts-db.type";
import { POSTS_ROUTER } from "../const/posts-router-path.const";

export const PostSchema = new Schema<PostDBModel>({
  title: { type: String, maxLength: 30, trim: true, required: true },
  shortDescription: { type: String, maxLength: 100, trim: true, required: true },
  content: { type: String, maxLength: 1000, trim: true, required: true },
  blogId: { type: String, match: objectIdRegex, required: true },
  blogName: { type: String, maxLength: 15, trim: true, required: true },
  createdAt: { type: Date, default: Date.now },
});

PostSchema.index({ blogId: 1 });

export const PostModel = model<PostDBModel>(POSTS_ROUTER.ROOT, PostSchema);

export type PostDocumentModel = HydratedDocument<PostDBModel>;
