import { ObjectId } from "mongodb";
import { injectable } from "inversify";
import { UserReactionModel } from "../domain/user-reaction.domain";
import { UserReactionDBModel } from "../types/user-reaction-db.type";
import { ReactionStatus } from "../../../../core/types/reaction-status.type";
@injectable()
export class UserReactionRepository {
  async getUserReaction(userId: string, reactionId: string) {
    return await UserReactionModel.findOne({ userId, reactionId }).lean();
  }
  async createUserReaction(bodyUserReaction: UserReactionDBModel) {
    const reaction = await UserReactionModel.insertOne(bodyUserReaction);
    return reaction._id.toString();
  }
  async updateUserReaction(userReactionId: string, reactionStatus: ReactionStatus) {
    const result = await UserReactionModel.updateOne(
      { _id: new ObjectId(userReactionId) },
      {
        $set: {
          reactionStatus,
        },
      },
      { runValidators: true },
    );
    return result.matchedCount === 1;
  }
}
