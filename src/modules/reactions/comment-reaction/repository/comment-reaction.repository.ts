import { injectable } from "inversify";
import { CommentReactionModel } from "../domain/comment-reaction.domain";
import { CommentReactionDocumentModel } from "../domain/comment-reaction.entity";
@injectable()
export class CommentReactionRepository {
  async getCommentReaction(
    commentReactionId: string,
  ): Promise<CommentReactionDocumentModel | null> {
    return await CommentReactionModel.findById(commentReactionId);
  }
  async save(commentReaction: CommentReactionDocumentModel) {
    return await commentReaction.save();
  }
}
