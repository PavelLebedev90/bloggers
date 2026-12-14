import { Model, model, Schema } from "mongoose";
import { objectIdRegex } from "../../../core/consts/regex/regex.const";
import { PostDBModel } from "../types/posts-db.type";
import { POSTS_ROUTER } from "../const/posts-router-path.const";
import { PostEntity, PostMethods } from "./posts.entity";

export type PostModel = Model<PostDBModel, unknown, PostMethods> & typeof PostEntity;

export const PostSchema = new Schema<PostDBModel, PostModel, PostMethods>({
  title: { type: String, maxLength: 30, trim: true, required: true },
  shortDescription: { type: String, maxLength: 100, trim: true, required: true },
  content: { type: String, maxLength: 1000, trim: true, required: true },
  blogId: { type: String, match: objectIdRegex, required: true },
  blogName: { type: String, maxLength: 15, trim: true, required: true },
  createdAt: { type: Date, default: Date.now },
});

PostSchema.index({ blogId: 1 });

PostSchema.loadClass(PostEntity);

export const PostModel = model<PostDBModel, PostModel>(POSTS_ROUTER.ROOT, PostSchema);
