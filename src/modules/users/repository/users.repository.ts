import { Filter, ObjectId } from "mongodb";
import { UserDBModel } from "../types/users-db.type";
import { injectable } from "inversify";
import { UserModel } from "../domain/users.domain";
import { UserDocumentModel } from "../domain/users.entity";
@injectable()
export class UsersRepository {
  async getUser(userId: string): Promise<UserDocumentModel | null> {
    return await UserModel.findById(userId);
  }
  async getUserByLoginOrEmail(
    loginOrEmail: string | { login?: string; email?: string },
  ): Promise<UserDocumentModel | null> {
    const filter: Filter<UserDBModel> = {};
    if (typeof loginOrEmail !== "object") {
      filter.$or = [{ login: loginOrEmail }, { email: loginOrEmail }];
    }
    if (typeof loginOrEmail === "object") {
      if (loginOrEmail.login && loginOrEmail.email) {
        filter.$or = [{ login: loginOrEmail.login }, { email: loginOrEmail.email }];
      }
      if (loginOrEmail.login) {
        filter.login = loginOrEmail.login;
      }
      if (loginOrEmail.email) {
        filter.email = loginOrEmail.email;
      }
    }
    const user = await UserModel.findOne(filter);
    return user;
  }
  async getUserByEmailConfirmationCode(
    emailConfirmationCode: string,
  ): Promise<UserDocumentModel | null> {
    return await UserModel.findOne({
      emailConfirmationCode,
    });
  }
  async save(user: UserDocumentModel) {
    return await user.save();
  }
  async deleteUser(userId: string) {
    await UserModel.deleteOne({ _id: new ObjectId(userId) });
  }
}
