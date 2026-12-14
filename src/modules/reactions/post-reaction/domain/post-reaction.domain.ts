import { Model, model, Schema } from "mongoose";
import { objectIdRegex } from "../../../../core/consts/regex/regex.const";
import { POST_REACTION_ROUTER } from "../const/post-reaction-router-path.const";
import { PostReactionDBModel } from "../types/post-reaction-db.type";
import { PostReactionEntity, PostReactionMethods } from "./post-reaction.entity";

export type PostReactionModel = Model<PostReactionDBModel, unknown, PostReactionMethods> &
  typeof PostReactionEntity;

export const PostReactionSchema = new Schema<
  PostReactionDBModel,
  PostReactionModel,
  PostReactionMethods
>({
  postId: { type: String, match: objectIdRegex, required: true },
  dislikesCount: { type: Number, default: 0 },
  likesCount: { type: Number, default: 0 },
});

PostReactionSchema.index({ postId: 1 }, { name: "postId_unique", unique: true });

PostReactionSchema.loadClass(PostReactionEntity);

export const PostReactionModel = model<PostReactionDBModel, PostReactionModel>(
  POST_REACTION_ROUTER.ROOT,
  PostReactionSchema,
  POST_REACTION_ROUTER.ROOT,
);
