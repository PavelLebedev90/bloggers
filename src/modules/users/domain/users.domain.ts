import { Model, model, Schema } from "mongoose";
import { emailRegex, loginRegex } from "../../../core/consts/regex/regex.const";
import { UserDBModel } from "../types/users-db.type";
import { USERS_ROUTER } from "../const/users-router-path.const";
import { UserEntity, UserMethods } from "./users.entity";

export type UserModel = Model<UserDBModel, unknown, UserMethods> & typeof UserEntity;

export const UserSchema = new Schema<UserDBModel, UserModel, UserMethods>({
  login: {
    type: String,
    minLength: 3,
    maxLength: 10,
    match: loginRegex,
    trim: true,
    lowercase: true,
    required: true,
  },
  email: {
    type: String,
    maxLength: 100,
    trim: true,
    lowercase: true,
    match: emailRegex,
    required: true,
  },
  emailConfirmationCode: { type: String, allowNull: true, default: null },
  emailConfirmationExpirationDate: { type: Date, allowNull: true, default: null },
  emailConfirmationIsConfirmed: { type: Boolean, required: true, default: false },
  passwordHash: { type: String, trim: true, required: true },
  createdAt: { type: Date, default: Date.now },
});

UserSchema.index({ email: 1 }, { name: "email_unique", unique: true });
UserSchema.index({ login: 1 }, { name: "login_unique", unique: true });

UserSchema.loadClass(UserEntity);

export const UserModel = model<UserDBModel, UserModel>(USERS_ROUTER.ROOT, UserSchema);
