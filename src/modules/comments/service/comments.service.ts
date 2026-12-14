import { CommentsRepository } from "../repository/comments.repository";
import { CommentInputModel, CommentLikeInputModel } from "../types/comments-input.type";
import { ERROR_MESSAGES } from "../../../core/consts/message/error.message.const";
import { Result, ResultErrorStatus, ResultSuccessStatus } from "../../../core/types/result.type";
import {
  failResult,
  isError,
  okResult,
} from "../../../core/utils/formatters/result/result.formatter";
import { inject, injectable } from "inversify";
import { UsersService } from "../../users/service/users.service";
import { PostsService } from "../../posts/service/posts.service";
import { CommentReactionService } from "../../reactions/comment-reaction/service/comment-reaction.service";
import { UserReactionService } from "../../reactions/user-reaction/service/user-reaction.service";
import { CommentModel } from "../domain/comments.domain";
import { CommentDocumentModel } from "../domain/comments.entity";
@injectable()
export class CommentsService {
  constructor(
    @inject(CommentsRepository) protected commentsRepository: CommentsRepository,
    @inject(UsersService)
    protected usersService: UsersService,
    @inject(PostsService)
    protected postsService: PostsService,
    @inject(CommentReactionService)
    protected commentReactionService: CommentReactionService,
    @inject(UserReactionService)
    protected userReactionService: UserReactionService,
  ) {}
  async getCommentWithReactions(commentId: string, userId?: string) {
    const comments = await this.commentsRepository.getCommentWithReactions(commentId, userId);
    if (!comments) {
      return failResult({
        status: ResultErrorStatus.NotFound,
        extensions: [ERROR_MESSAGES.NotFound("comments id", commentId)],
      });
    }
    return okResult({
      status: ResultSuccessStatus.Ok,
      data: comments,
    });
  }
  async getComment(commentId: string): Promise<Result<CommentDocumentModel>> {
    const comment = await this.commentsRepository.getComment(commentId);
    if (!comment) {
      return failResult({
        status: ResultErrorStatus.NotFound,
        extensions: [ERROR_MESSAGES.NotFound("comments id", commentId)],
      });
    }
    return okResult({
      status: ResultSuccessStatus.Ok,
      data: comment,
    });
  }
  async createComment(
    bodyComment: CommentInputModel,
    userId: string,
    postId: string,
  ): Promise<Result<string>> {
    const userResult = await this.usersService.getUser(userId);
    const postResult = await this.postsService.getPost(postId);

    if (isError(userResult)) return userResult;
    if (isError(postResult)) return postResult;

    const comment = CommentModel.createComment({
      postId: postResult.data._id.toString(),
      userId: userResult.data._id.toString(),
      userLogin: userResult.data.login,
      content: bodyComment.content,
    });

    await this.commentsRepository.save(comment);

    return okResult({
      status: ResultSuccessStatus.Created,
      data: comment._id.toString(),
    });
  }
  async updateComment(
    userId: string,
    commentId: string,
    bodyComment: CommentInputModel,
  ): Promise<Result<null>> {
    const result = await this.getComment(commentId);

    if (isError(result)) return result;

    if (result.data.userId !== userId) {
      return failResult({
        status: ResultErrorStatus.Forbidden,
        extensions: [ERROR_MESSAGES.Forbidden("comments id", commentId)],
      });
    }

    result.data.update(bodyComment.content);

    await this.commentsRepository.save(result.data);

    return okResult({
      status: ResultSuccessStatus.NoContent,
      data: null,
    });
  }
  async updateCommentLikeStatus(
    userId: string,
    commentId: string,
    bodyComment: CommentLikeInputModel,
  ): Promise<Result<null>> {
    const result = await this.getCommentWithReactions(commentId, userId);
    const user = await this.usersService.getUser(userId);

    if (isError(result)) return result;
    if (isError(user)) return user;

    const commentReaction = result.data.commentReaction;

    if (!commentReaction) {
      const commentReactionId = await this.commentReactionService.createCommentReaction(
        result.data._id.toString(),
        bodyComment.likeStatus,
      );

      await this.userReactionService.createUserReaction(
        commentReactionId.data,
        user.data,
        bodyComment.likeStatus,
      );

      return okResult({
        status: ResultSuccessStatus.NoContent,
        data: null,
      });
    }

    const userReaction = result.data.userReaction;

    await this.commentReactionService.updateCommentReaction(
      commentReaction._id.toString(),
      userReaction,
      bodyComment.likeStatus,
    );
    if (!userReaction) {
      await this.userReactionService.createUserReaction(
        commentReaction._id.toString(),
        user.data,
        bodyComment.likeStatus,
      );
    } else {
      await this.userReactionService.updateUserReaction(
        userReaction._id.toString(),
        bodyComment.likeStatus,
      );
    }

    return okResult({
      status: ResultSuccessStatus.NoContent,
      data: null,
    });
  }
  async deleteComment(userId: string, commentId: string): Promise<Result<null>> {
    const result = await this.getComment(commentId);
    if (isError(result)) return result;

    if (result.data.userId !== userId) {
      return failResult({
        status: ResultErrorStatus.Forbidden,
        extensions: [ERROR_MESSAGES.Forbidden("comments id", commentId)],
      });
    }

    await this.commentsRepository.deleteComment(commentId);

    return okResult({
      status: ResultSuccessStatus.NoContent,
      data: null,
    });
  }
}
