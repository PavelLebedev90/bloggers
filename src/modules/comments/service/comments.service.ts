import { CommentsRepository } from "../repository/comments.repository";
import { CommentInputModel, CommentLikeInputModel } from "../types/comments-input.type";
import { ERROR_MESSAGES } from "../../../core/consts/message/error.message.const";
import { Result, ResultErrorStatus, ResultSuccessStatus } from "../../../core/types/result.type";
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
import { CommentReactionService } from "../../likes/comment-reaction/service/comment-reaction.service";
import { CommentReactionDBModel } from "../../likes/comment-reaction/types/comment-reaction-db.type";
import { ReactionStatus } from "../../../core/types/reaction-status.type";
import { UserReactionService } from "../../likes/user-reaction/service/user-reaction.service";
import { UserReactionDBModel } from "../../likes/user-reaction/types/user-reaction-db.type";
import { collectReaction } from "../../likes/helpers/collect-reaction.helper";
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
  async getComment(commentId: string, userId?: string) {
    const comments = await this.commentsRepository.getComment(commentId, userId);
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
    const result = await this.getComment(commentId, userId);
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
  async updateCommentLikeStatus(
    userId: string,
    commentId: string,
    bodyComment: CommentLikeInputModel,
  ): Promise<Result<true>> {
    const result = await this.getComment(commentId, userId);
    if (isError(result)) {
      return result;
    }
    const commentReaction = result.data.commentReaction;
    const user = await this.usersService.getUser(userId);
    if (isError(user)) {
      return user;
    }
    if (!commentReaction) {
      const commentReactionBody: CommentReactionDBModel = {
        commentId: result.data._id.toString(),
        dislikesCount: bodyComment.likeStatus === ReactionStatus.Dislike ? 1 : 0,
        likesCount: bodyComment.likeStatus === ReactionStatus.Like ? 1 : 0,
      };

      const commentReactionId =
        await this.commentReactionService.createCommentReaction(commentReactionBody);

      const userReactionBody: UserReactionDBModel = {
        userId: user.data._id.toString(),
        reactionId: commentReactionId.data,
        reactionStatus: bodyComment.likeStatus,
        addedAt: new Date(),
        login: user.data.login,
      };

      await this.userReactionService.createUserReaction(userReactionBody);

      return okResult({
        status: ResultSuccessStatus.NoContent,
        data: true,
      });
    }

    const userReaction = result.data.userReaction;

    const commentReactionBody: Omit<CommentReactionDBModel, "commentId"> = collectReaction({
      entityReaction: commentReaction,
      userReaction,
      inputReaction: bodyComment.likeStatus,
    });

    await this.commentReactionService.updateCommentReaction(
      commentReaction._id.toString(),
      commentReactionBody,
    );
    if (!userReaction) {
      await this.userReactionService.createUserReaction({
        reactionId: commentReaction._id.toString(),
        userId: user.data._id.toString(),
        reactionStatus: bodyComment.likeStatus,
        addedAt: new Date(),
        login: user.data.login,
      });
    } else {
      await this.userReactionService.updateUserReaction(
        userReaction._id.toString(),
        bodyComment.likeStatus,
      );
    }

    return okResult({
      status: ResultSuccessStatus.NoContent,
      data: true,
    });
  }
  async deleteComment(userId: string, commentId: string): Promise<Result<true>> {
    const result = await this.getComment(commentId, userId);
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
