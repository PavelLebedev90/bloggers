import { Model, model, Schema } from "mongoose";
import { BlogDBModel } from "../types/blogs-db.type";
import { BLOGS_ROUTER } from "../const/blogs-router-path.const";
import { websiteUrlRegex } from "../../../core/consts/regex/regex.const";
import { BlogEntity, BlogMethods } from "./blogs.entity";

export type BlogModel = Model<BlogDBModel, unknown, BlogMethods> & typeof BlogEntity;

export const BlogSchema = new Schema<BlogDBModel, BlogModel, BlogMethods>({
  name: { type: String, maxLength: 15, trim: true, required: true },
  description: { type: String, maxLength: 500, trim: true, required: true },
  websiteUrl: { type: String, maxLength: 100, match: websiteUrlRegex, required: true },
  createdAt: { type: Date, default: Date.now },
  isMembership: { type: Boolean, default: false },
});

BlogSchema.loadClass(BlogEntity);

export const BlogModel = model<BlogDBModel, BlogModel>(BLOGS_ROUTER.ROOT, BlogSchema);
