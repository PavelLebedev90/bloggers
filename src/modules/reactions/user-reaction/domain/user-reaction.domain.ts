import { Model, model, Schema } from "mongoose";
import { loginRegex, objectIdRegex } from "../../../../core/consts/regex/regex.const";
import { USER_REACTION_ROUTER } from "../const/user-reaction-router-path.const";
import { ReactionStatus } from "../../../../core/types/reaction-status.type";
import { UserReactionDBModel } from "../types/user-reaction-db.type";
import { UserReactionEntity, UserReactionMethods } from "./user-reaction.entity";

export type UserReactionModel = Model<UserReactionDBModel, unknown, UserReactionMethods> &
  typeof UserReactionEntity;

export const UserReactionSchema = new Schema<
  UserReactionDBModel,
  UserReactionModel,
  UserReactionMethods
>({
  reactionId: { type: String, match: objectIdRegex, required: true },
  userId: { type: String, match: objectIdRegex, required: true },
  reactionStatus: { type: String, enum: ReactionStatus, default: ReactionStatus.None },
  addedAt: { type: Date, default: Date.now },
  login: {
    type: String,
    minLength: 3,
    maxLength: 10,
    match: loginRegex,
    trim: true,
    lowercase: true,
    required: true,
  },
});

UserReactionSchema.index(
  { reactionId: 1, userId: 1 },
  { name: "likeId_&_userId_unique", unique: true },
);

UserReactionSchema.loadClass(UserReactionEntity);

export const UserReactionModel = model<UserReactionDBModel, UserReactionModel>(
  USER_REACTION_ROUTER.ROOT,
  UserReactionSchema,
  USER_REACTION_ROUTER.ROOT,
);
