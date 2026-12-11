import { HydratedDocument, model, Schema } from "mongoose";
import { loginRegex, objectIdRegex } from "../../../../core/consts/regex/regex.const";
import { USER_REACTION_ROUTER } from "../const/user-reaction-router-path.const";
import { ReactionStatus } from "../../../../core/types/reaction-status.type";
import { UserReactionDBModel } from "../types/user-reaction-db.type";

export const UserReactionSchema = new Schema<UserReactionDBModel>({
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

export const UserReactionModel = model<UserReactionDBModel>(
  USER_REACTION_ROUTER.ROOT,
  UserReactionSchema,
  USER_REACTION_ROUTER.ROOT,
);

export type UserReactionDocumentModel = HydratedDocument<UserReactionDBModel>;
