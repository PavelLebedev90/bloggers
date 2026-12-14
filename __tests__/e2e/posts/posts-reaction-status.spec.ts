import { ObjectId } from "mongodb";
import request from "supertest";
import { HttpStatus } from "../../../src/core/types/http-statuses.type";
import { ReactionStatus } from "../../../src/core/types/reaction-status.type";
import { BlogOutputModel } from "../../../src/modules/blogs/types/blogs-output.type";
import { POSTS_ROUTER_PATH } from "../../../src/modules/posts/const/posts-router-path.const";
import { PostOutputModel } from "../../../src/modules/posts/types/posts-output.type";
import { app } from "../../consts/express.const";
import { createAuthorizedUser } from "../../utils/auth/create-authorized-user.util";
import { collectBlogToCreate } from "../../utils/blogs/collect-blog-test.util";
import { createBlog } from "../../utils/blogs/crud-blog-test.util";
import { setupDbLifecycle } from "../../utils/db/setup-db-lifecycle.util";
import { collectPostToCreate } from "../../utils/posts/collect-post-test.util";
import {
  createPost,
  getPostById,
  updatePostLikeStatus,
} from "../../utils/posts/crud-post-test.util";

const createPostFixture = async () => {
  const blog = await createBlog(collectBlogToCreate()).expect(HttpStatus.Created);
  const post = await createPost(collectPostToCreate((blog.body as BlogOutputModel).id)).expect(
    HttpStatus.Created,
  );
  return (post.body as PostOutputModel).id;
};

const getPostWithAuth = (postId: string, accessToken?: string) => {
  const test = request(app).get(`${POSTS_ROUTER_PATH}/${postId}`);
  if (accessToken) {
    test.set("Authorization", `Bearer ${accessToken}`);
  }
  return test;
};

describe("PUT /posts/:postId/like-status", () => {
  setupDbLifecycle();

  it("sets, repeats, switches, and clears a user's reaction", async () => {
    const postId = await createPostFixture();
    const user = await createAuthorizedUser();
    const setStatus = (likeStatus: ReactionStatus) =>
      updatePostLikeStatus(postId, { likeStatus }, user.accessToken).expect(HttpStatus.NoContent);

    const empty = {
      likesCount: 0,
      dislikesCount: 0,
      myStatus: ReactionStatus.None,
      newestLikes: [],
    };
    await expect(getPostById(postId)).resolves.toMatchObject({
      body: { extendedLikesInfo: empty },
    });

    await setStatus(ReactionStatus.Like);
    const liked = {
      likesCount: 1,
      dislikesCount: 0,
      myStatus: ReactionStatus.Like,
      newestLikes: [{ userId: user.userId, login: user.login }],
    };
    await expect(getPostWithAuth(postId, user.accessToken)).resolves.toMatchObject({
      body: { extendedLikesInfo: liked },
    });

    await setStatus(ReactionStatus.Like);
    await expect(getPostWithAuth(postId, user.accessToken)).resolves.toMatchObject({
      body: { extendedLikesInfo: liked },
    });

    await setStatus(ReactionStatus.Dislike);
    await expect(getPostWithAuth(postId, user.accessToken)).resolves.toMatchObject({
      body: {
        extendedLikesInfo: {
          likesCount: 0,
          dislikesCount: 1,
          myStatus: ReactionStatus.Dislike,
          newestLikes: [],
        },
      },
    });

    await setStatus(ReactionStatus.None);
    await expect(getPostWithAuth(postId, user.accessToken)).resolves.toMatchObject({
      body: { extendedLikesInfo: empty },
    });
  });

  it("returns shared totals, caller status, and the newest reactions to anonymous readers", async () => {
    const postId = await createPostFixture();
    const firstUser = await createAuthorizedUser();
    const secondUser = await createAuthorizedUser({ login: "user2", email: "user2@example.com" });

    await updatePostLikeStatus(
      postId,
      { likeStatus: ReactionStatus.Like },
      firstUser.accessToken,
    ).expect(HttpStatus.NoContent);
    await updatePostLikeStatus(
      postId,
      { likeStatus: ReactionStatus.Dislike },
      secondUser.accessToken,
    ).expect(HttpStatus.NoContent);

    const expected = {
      likesCount: 1,
      dislikesCount: 1,
      newestLikes: [{ userId: firstUser.userId, login: firstUser.login }],
    };
    await expect(getPostById(postId)).resolves.toMatchObject({
      body: { extendedLikesInfo: { ...expected, myStatus: ReactionStatus.None } },
    });
    await expect(getPostWithAuth(postId, firstUser.accessToken)).resolves.toMatchObject({
      body: { extendedLikesInfo: { ...expected, myStatus: ReactionStatus.Like } },
    });
    await expect(getPostWithAuth(postId, secondUser.accessToken)).resolves.toMatchObject({
      body: { extendedLikesInfo: { ...expected, myStatus: ReactionStatus.Dislike } },
    });
  });

  it.each([undefined, "invalid-token"])(
    "returns 401 without a valid access token (%s)",
    async (token) => {
      await updatePostLikeStatus(
        new ObjectId().toString(),
        { likeStatus: ReactionStatus.Like },
        token,
      ).expect(HttpStatus.Unauthorized);
    },
  );

  it.each([{}, { likeStatus: "Unknown" }])("returns 400 for an invalid body (%j)", async (body) => {
    const postId = await createPostFixture();
    const user = await createAuthorizedUser();
    const response = await updatePostLikeStatus(postId, body, user.accessToken).expect(
      HttpStatus.BadRequest,
    );

    expect(response.body.errorsMessages).toEqual([
      expect.objectContaining({ field: "likeStatus" }),
    ]);
  });

  it("returns 400 for an invalid post id", async () => {
    const user = await createAuthorizedUser();
    const response = await updatePostLikeStatus(
      "not-a-valid-id",
      { likeStatus: ReactionStatus.Like },
      user.accessToken,
    ).expect(HttpStatus.BadRequest);

    expect(response.body.errorsMessages).toEqual([expect.objectContaining({ field: "postId" })]);
  });

  it("returns 404 for a missing post", async () => {
    const user = await createAuthorizedUser();
    await updatePostLikeStatus(
      new ObjectId().toString(),
      { likeStatus: ReactionStatus.Like },
      user.accessToken,
    ).expect(HttpStatus.NotFound);
  });
});
