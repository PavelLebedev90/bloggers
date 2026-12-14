import { PostsRepository } from "../repository/posts.repository";
import { PostInputModel, PostLikeInputModel } from "../types/posts-input.type";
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
import { PostReactionService } from "../../reactions/post-reaction/service/post-reaction.service";
import { UserReactionService } from "../../reactions/user-reaction/service/user-reaction.service";
import { UsersService } from "../../users/service/users.service";
import { PostModel } from "../domain/posts.domain";
import { PostDocumentModel } from "../domain/posts.entity";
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
  async getPost(postId: string): Promise<Result<PostDocumentModel>> {
    const post = await this.postsRepository.getPost(postId);

    if (!post) {
      return failResult({
        status: ResultErrorStatus.NotFound,
        extensions: [ERROR_MESSAGES.NotFound("post id", postId)],
      });
    }
    return okResult({ status: ResultSuccessStatus.Ok, data: post });
  }
  async getPostWithReactions(postId: string, userId?: string): Promise<Result<PostWithReactions>> {
    const post = await this.postsRepository.getPostWithReaction(postId, userId);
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
    if (isError(blog)) return blog;

    const blogFieldsByPost = PostModel.getBlogFieldsByPost(blog.data);

    const post = PostModel.createPost(bodyPost, blogFieldsByPost);

    await this.postsRepository.save(post);

    return okResult({
      status: ResultSuccessStatus.Created,
      data: post._id.toString(),
    });
  }
  async updatePost(postId: string, bodyPost: PostInputModel): Promise<Result<null>> {
    const blog = await this.blogsService.getBlog(bodyPost.blogId);
    const post = await this.getPost(postId);
    if (isError(blog)) return blog;
    if (isError(post)) return post;

    const blogFieldsByPost = PostModel.getBlogFieldsByPost(blog.data);

    post.data.update(bodyPost, blogFieldsByPost);
    await this.postsRepository.save(post.data);

    return okResult({
      status: ResultSuccessStatus.NoContent,
      data: null,
    });
  }
  async updatePostLikeStatus(
    userId: string,
    postId: string,
    bodyPost: PostLikeInputModel,
  ): Promise<Result<null>> {
    const result = await this.getPostWithReactions(postId, userId);
    const user = await this.usersService.getUser(userId);

    if (isError(result)) return result;
    if (isError(user)) return user;

    const postReaction = result.data.postReaction;

    if (!postReaction) {
      const postReactionId = await this.postReactionService.createPostReaction(
        result.data._id.toString(),
        bodyPost.likeStatus,
      );

      await this.userReactionService.createUserReaction(
        postReactionId.data,
        user.data,
        bodyPost.likeStatus,
      );

      return okResult({
        status: ResultSuccessStatus.NoContent,
        data: null,
      });
    }

    const userReaction = result.data.userReaction;

    await this.postReactionService.updatePostReaction(
      postReaction._id.toString(),
      userReaction,
      bodyPost.likeStatus,
    );
    if (!userReaction) {
      await this.userReactionService.createUserReaction(
        postReaction._id.toString(),
        user.data,
        bodyPost.likeStatus,
      );
    } else {
      await this.userReactionService.updateUserReaction(
        userReaction._id.toString(),
        bodyPost.likeStatus,
      );
    }

    return okResult({
      status: ResultSuccessStatus.NoContent,
      data: null,
    });
  }
  async deletePost(postId: string): Promise<Result<null>> {
    const post = await this.getPost(postId);
    if (isError(post)) return post;
    await this.postsRepository.deletePost(postId);
    return okResult({
      status: ResultSuccessStatus.NoContent,
      data: null,
    });
  }
}
