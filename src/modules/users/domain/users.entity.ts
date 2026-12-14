import { HydratedDocument } from "mongoose";
import { UserDBModel, UserEmailConfirmation, UserModelType } from "../types/users-db.type";
import { UserModel } from "./users.domain";
import { randomUUID } from "node:crypto";

export type UserDocumentModel = HydratedDocument<UserDBModel, UserMethods>;

export interface UserMethods {
  update(dto: { isConfirmed: boolean; passwordHash: string | undefined }): void;
}

export class UserEntity implements UserMethods {
  private constructor(
    public passwordHash: string,
    public emailConfirmationCode: string | null,
    public emailConfirmationExpirationDate: Date | null,
    public emailConfirmationIsConfirmed: boolean,
  ) {}

  static createUser(dto: UserModelType & { isConfirmed: boolean; passwordHash: string }) {
    const user = new UserModel({
      ...this.userEmailConfirmationToDBMapper(dto.isConfirmed),
      login: dto.login,
      email: dto.email,
      createdAt: new Date(),
      passwordHash: dto.passwordHash,
    });
    return user;
  }

  private static userEmailConfirmationToDBMapper(isConfirmed: boolean): UserEmailConfirmation {
    return {
      emailConfirmationCode: isConfirmed ? null : randomUUID(),
      emailConfirmationExpirationDate: isConfirmed ? null : new Date(Date.now() + 10 * 60 * 1000), // 10min
      emailConfirmationIsConfirmed: isConfirmed,
    };
  }

  update(dto: { isConfirmed: boolean; passwordHash: string | undefined }) {
    const confirmedFields = UserEntity.userEmailConfirmationToDBMapper(dto.isConfirmed);
    this.emailConfirmationCode = confirmedFields.emailConfirmationCode;
    this.emailConfirmationExpirationDate = confirmedFields.emailConfirmationExpirationDate;
    this.emailConfirmationIsConfirmed = confirmedFields.emailConfirmationIsConfirmed;

    if (dto.passwordHash) {
      this.passwordHash = dto.passwordHash;
    }
  }
}
