import { ObjectId } from "mongodb";
import { injectable } from "inversify";
import { CommentReactionModel } from "../domain/comment-reaction.domain";
import { CommentReactionDBModel } from "../types/comment-reaction-db.type";
@injectable()
export class CommentReactionRepository {
  async getCommentReaction(commentId: string) {
    return await CommentReactionModel.findOne({ commentId }).lean();
  }
  async createCommentReaction(bodyCommentReaction: CommentReactionDBModel) {
    const like = await CommentReactionModel.insertOne(bodyCommentReaction);
    return like._id.toString();
  }
  async updateCommentReaction(
    commentReactionId: string,
    bodyCommentReaction: Omit<CommentReactionDBModel, "commentId">,
  ) {
    const result = await CommentReactionModel.updateOne(
      { _id: new ObjectId(commentReactionId) },
      { $set: bodyCommentReaction },
      { runValidators: true },
    );
    return result.matchedCount === 1;
  }
}
