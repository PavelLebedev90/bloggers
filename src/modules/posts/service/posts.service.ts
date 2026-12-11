import { PostsRepository } from "../repository/posts.repository";
import { PostInputModel, PostLikeInputModel } from "../types/posts-input.type";
import { postToDBMapper } from "../mappers/post-to-db.mapper";
import {
  failResult,
  isError,
  okResult,
} from "../../../core/utils/formatters/result/result.formatter";
import { Result, ResultErrorStatus, ResultSuccessStatus } from "../../../core/types/result.type";
import { ERROR_MESSAGES } from "../../../core/consts/message/error.message.const";
import { inject, injectable } from "inversify";
import { PostWithReactions } from "../types/posts-db.type";
import { BlogsService } from "../../blogs/service/blogs.service";
import { PostReactionService } from "../../likes/post-reaction/service/post-reaction.service";
import { UserReactionService } from "../../likes/user-reaction/service/user-reaction.service";
import { UsersService } from "../../users/service/users.service";
import { PostReactionDBModel } from "../../likes/post-reaction/types/post-reaction-db.type";
import { ReactionStatus } from "../../../core/types/reaction-status.type";
import { UserReactionDBModel } from "../../likes/user-reaction/types/user-reaction-db.type";
import { collectReaction } from "../../likes/helpers/collect-reaction.helper";
@injectable()
export class PostsService {
  constructor(
    @inject(PostsRepository) protected postsRepository: PostsRepository,
    @inject(BlogsService) protected blogsService: BlogsService,
    @inject(PostReactionService)
    protected postReactionService: PostReactionService,
    @inject(UserReactionService)
    protected userReactionService: UserReactionService,
    @inject(UsersService)
    protected usersService: UsersService,
  ) {}
  async getPost(postId: string, userId?: string): Promise<Result<PostWithReactions>> {
    const post = await this.postsRepository.getPost(postId, userId);
    if (!post) {
      return failResult({
        status: ResultErrorStatus.NotFound,
        extensions: [ERROR_MESSAGES.NotFound("post id", postId)],
      });
    }
    return okResult({
      status: ResultSuccessStatus.Ok,
      data: post,
    });
  }
  async createPost(bodyPost: PostInputModel): Promise<Result<string>> {
    const blog = await this.blogsService.getBlog(bodyPost.blogId);
    if (isError(blog)) {
      return blog;
    }
    const post = postToDBMapper(bodyPost, blog.data);

    const postId = await this.postsRepository.createPost({
      ...post,
      createdAt: new Date(),
    });
    return okResult({
      status: ResultSuccessStatus.Created,
      data: postId,
    });
  }
  async updatePost(postId: string, bodyPost: PostInputModel): Promise<Result<true>> {
    const blog = await this.blogsService.getBlog(bodyPost.blogId);
    if (isError(blog)) {
      return blog;
    }
    const post = postToDBMapper(bodyPost, blog.data);

    const isUpdated = await this.postsRepository.updatePost(postId, post);
    if (!isUpdated) {
      return failResult({
        status: ResultErrorStatus.NotFound,
        extensions: [ERROR_MESSAGES.NotFound("post id", postId)],
      });
    }

    return okResult({
      status: ResultSuccessStatus.NoContent,
      data: isUpdated,
    });
  }
  async updatePostLikeStatus(
    userId: string,
    postId: string,
    bodyPost: PostLikeInputModel,
  ): Promise<Result<true>> {
    const result = await this.getPost(postId, userId);
    if (isError(result)) {
      return result;
    }
    const postReaction = result.data.postReaction;
    const user = await this.usersService.getUser(userId);
    if (isError(user)) {
      return user;
    }
    if (!postReaction) {
      const postReactionBody: PostReactionDBModel = {
        postId: result.data._id.toString(),
        dislikesCount: bodyPost.likeStatus === ReactionStatus.Dislike ? 1 : 0,
        likesCount: bodyPost.likeStatus === ReactionStatus.Like ? 1 : 0,
      };

      const postReactionId = await this.postReactionService.createPostReaction(postReactionBody);

      const userReactionBody: UserReactionDBModel = {
        userId: user.data._id.toString(),
        reactionId: postReactionId.data,
        reactionStatus: bodyPost.likeStatus,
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

    const postReactionBody: Omit<PostReactionDBModel, "postId"> = collectReaction({
      entityReaction: postReaction,
      userReaction,
      inputReaction: bodyPost.likeStatus,
    });

    await this.postReactionService.updatePostReaction(
      postReaction._id.toString(),
      postReactionBody,
    );
    if (!userReaction) {
      await this.userReactionService.createUserReaction({
        reactionId: postReaction._id.toString(),
        userId: user.data._id.toString(),
        reactionStatus: bodyPost.likeStatus,
        addedAt: new Date(),
        login: user.data.login,
      });
    } else {
      await this.userReactionService.updateUserReaction(
        userReaction._id.toString(),
        bodyPost.likeStatus,
      );
    }

    return okResult({
      status: ResultSuccessStatus.NoContent,
      data: true,
    });
  }
  async deletePost(postId: string): Promise<Result<true>> {
    const isDeleted = await this.postsRepository.deletePost(postId);
    if (!isDeleted) {
      return failResult({
        status: ResultErrorStatus.NotFound,
        extensions: [ERROR_MESSAGES.NotFound("post id", postId)],
      });
    }
    return okResult({
      status: ResultSuccessStatus.NoContent,
      data: isDeleted,
    });
  }
}
