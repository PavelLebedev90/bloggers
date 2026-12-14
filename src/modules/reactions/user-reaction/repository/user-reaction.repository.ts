import { injectable } from "inversify";
import { UserReactionModel } from "../domain/user-reaction.domain";
import { UserReactionDocumentModel } from "../domain/user-reaction.entity";
@injectable()
export class UserReactionRepository {
  async getUserReaction(userReactionId: string): Promise<UserReactionDocumentModel | null> {
    return await UserReactionModel.findById(userReactionId);
  }
  async save(userReaction: UserReactionDocumentModel) {
    return await userReaction.save();
  }
}
