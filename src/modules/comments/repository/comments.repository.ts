import { ObjectId } from "mongodb";
import { CommentWithReactions } from "../types/comments-db.type";
import { injectable } from "inversify";
import { CommentModel } from "../domain/comments.domain";
import { getCommentAggregate } from "../helpers/aggregate/get-comment.aggregate";
import { CommentDocumentModel } from "../domain/comments.entity";
@injectable()
export class CommentsRepository {
  async getComment(commentId: string): Promise<CommentDocumentModel | null> {
    return await CommentModel.findById(commentId);
  }
  async getCommentWithReactions(commentId: string, userId?: string) {
    const pipeline = getCommentAggregate(commentId, userId);

    const [comment] = await CommentModel.aggregate<CommentWithReactions>(pipeline);

    return comment;
  }
  async save(comment: CommentDocumentModel) {
    return await comment.save();
  }
  async deleteComment(commentId: string) {
    await CommentModel.deleteOne({ _id: new ObjectId(commentId) });
  }
}
