import { CommentsRepository } from "../repository/comments.repository";
import { CommentInputModel } from "../types/comments-input.type";
import { CommentDBModel } from "../types/comments-db.type";
import { ERROR_MESSAGES } from "../../../core/consts/message/error.message.const";
import { Result, ResultErrorStatus, ResultSuccessStatus } from "../../../core/types/result.type";
import { WithId } from "mongodb";
import {
  failResult,
  isError,
  isSuccess,
  okResult,
} from "../../../core/utils/formatters/result/result.formatter";
import { inject, injectable } from "inversify";
import { UsersService } from "../../users/service/users.service";
import { PostsService } from "../../posts/service/posts.service";
import { userToOutputMapper } from "../../users/mappers/user-to-output.mapper";
import { commentToDBMapper } from "../mappers/comment-to-db.mapper";
@injectable()
export class CommentsService {
  constructor(
    @inject(CommentsRepository) protected commentsRepository: CommentsRepository,
    @inject(UsersService)
    protected usersService: UsersService,
    @inject(PostsService)
    protected postsService: PostsService,
  ) {}
  async getComment(commentId: string): Promise<Result<WithId<CommentDBModel>>> {
    const comments = await this.commentsRepository.getComment(commentId);
    if (!comments) {
      return failResult({
        status: ResultErrorStatus.NotFound,
        extensions: [ERROR_MESSAGES.Unauthorized("comments id", commentId)],
      });
    }
    return okResult({
      status: ResultSuccessStatus.Ok,
      data: comments,
    });
  }
  async createComment(
    bodyComment: CommentInputModel,
    userId: string,
    postId: string,
  ): Promise<Result<string>> {
    const userResult = await this.usersService.getUser(userId);
    if (isError(userResult)) {
      return userResult;
    }
    const postResult = await this.postsService.getPost(postId);
    if (isError(postResult)) {
      return postResult;
    }
    const user = userToOutputMapper(userResult.data);
    const dbComment = commentToDBMapper(bodyComment, user);

    const commentId = await this.commentsRepository.createComment({
      ...dbComment,
      createdAt: new Date(),
      postId: postResult.data._id.toString(),
    });
    return okResult({
      status: ResultSuccessStatus.Created,
      data: commentId,
    });
  }
  async updateComment(
    userId: string,
    commentId: string,
    bodyComment: CommentInputModel,
  ): Promise<Result<true>> {
    const result = await this.getComment(commentId);
    if (isSuccess(result)) {
      if (result.data.userId !== userId) {
        return failResult({
          status: ResultErrorStatus.Forbidden,
          extensions: [ERROR_MESSAGES.Forbidden("comments id", commentId)],
        });
      }
    }

    const isUpdated = await this.commentsRepository.updateComment(commentId, bodyComment);
    if (!isUpdated) {
      return failResult({
        status: ResultErrorStatus.NotFound,
        extensions: [ERROR_MESSAGES.NotFound("comments id", commentId)],
      });
    }

    return okResult({
      status: ResultSuccessStatus.NoContent,
      data: isUpdated,
    });
  }
  async deleteComment(userId: string, commentId: string): Promise<Result<true>> {
    const result = await this.getComment(commentId);
    if (isSuccess(result)) {
      if (result.data.userId !== userId) {
        return failResult({
          status: ResultErrorStatus.Forbidden,
          extensions: [ERROR_MESSAGES.Forbidden("comments id", commentId)],
        });
      }
    }

    const isDeleted = await this.commentsRepository.deleteComment(commentId);
    if (!isDeleted) {
      return failResult({
        status: ResultErrorStatus.NotFound,
        extensions: [ERROR_MESSAGES.NotFound("comments id", commentId)],
      });
    }
    return okResult({
      status: ResultSuccessStatus.NoContent,
      data: isDeleted,
    });
  }
}
