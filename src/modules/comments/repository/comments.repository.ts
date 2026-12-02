import { ObjectId } from "mongodb";
import { CommentInputModel } from "../types/comments-input.type";
import { CommentDBModel, CommentWithReactions } from "../types/comments-db.type";
import { injectable } from "inversify";
import { CommentModel } from "../domain/comments.domain";
import { getCommentAggregate } from "../helpers/aggregate/get-comment.aggregate";
@injectable()
export class CommentsRepository {
  async getComment(commentId: string, userId?: string) {
    const pipeline = getCommentAggregate(commentId, userId);

    const [comment] = await CommentModel.aggregate<CommentWithReactions>(pipeline);

    return comment;
  }
  async createComment(bodyComment: CommentDBModel) {
    const comment = await CommentModel.insertOne(bodyComment);
    return comment._id.toString();
  }
  async updateComment(commentId: string, bodyComment: CommentInputModel) {
    const result = await CommentModel.updateOne(
      { _id: new ObjectId(commentId) },
      { $set: bodyComment },
      { runValidators: true },
    );
    return result.matchedCount === 1;
  }
  async deleteComment(commentId: string) {
    const result = await CommentModel.deleteOne({ _id: new ObjectId(commentId) });
    return result.deletedCount === 1;
  }
}
