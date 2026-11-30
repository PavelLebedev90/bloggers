import { Filter, ObjectId } from "mongodb";
import { UserDBModel } from "../types/users-db.type";
import { injectable } from "inversify";
import { UserModel } from "../domain/users.domain";
@injectable()
export class UsersRepository {
  async getUser(userId: string) {
    return await UserModel.findById(userId).lean();
  }
  async getUserByLoginOrEmail(loginOrEmail: string | { login?: string; email?: string }) {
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
    const user = await UserModel.findOne(filter).lean();
    return user;
  }
  async getUserByEmailConfirmationCode(emailConfirmationCode: string) {
    return await UserModel.findOne({
      emailConfirmationCode,
    }).lean();
  }
  async createUser(bodyUser: UserDBModel) {
    const user = await UserModel.insertOne(bodyUser);
    return user._id.toString();
  }
  async updateUser<T extends keyof UserDBModel = "createdAt" | "passwordHash">(
    userId: string,
    bodyUser: Omit<UserDBModel, T>,
  ) {
    const result = await UserModel.updateOne(
      { _id: new ObjectId(userId) },
      { $set: bodyUser },
      { runValidators: true },
    );
    return result.matchedCount === 1;
  }
  async deleteUser(userId: string) {
    const result = await UserModel.deleteOne({ _id: new ObjectId(userId) });
    return result.deletedCount === 1;
  }
}
