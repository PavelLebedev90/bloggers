import { ObjectId } from "mongodb";
import request from "supertest";
import { HttpStatus } from "../../../src/core/types/http-statuses.type";
import { ReactionStatus } from "../../../src/core/types/reaction-status.type";
import { BlogOutputModel } from "../../../src/modules/blogs/types/blogs-output.type";
import { COMMENTS_ROUTER_PATH } from "../../../src/modules/comments/const/comments-router-path.const";
import { CommentOutputModel } from "../../../src/modules/comments/types/comments-output.type";
import { PostOutputModel } from "../../../src/modules/posts/types/posts-output.type";
import { app } from "../../consts/express.const";
import { login, registration } from "../../utils/auth/crud-auth-test.util";
import { createAuthorizedUser } from "../../utils/auth/create-authorized-user.util";
import { collectBlogToCreate } from "../../utils/blogs/collect-blog-test.util";
import { createBlog } from "../../utils/blogs/crud-blog-test.util";
import { collectCommentToCreate } from "../../utils/comments/collect-comment-test.util";
import {
  createCommentByPostId,
  getCommentById,
  getCommentsByPostId,
} from "../../utils/comments/crud-comment-test.util";
import { setupDbLifecycle } from "../../utils/db/setup-db-lifecycle.util";
import { collectPostToCreate } from "../../utils/posts/collect-post-test.util";
import { createPost } from "../../utils/posts/crud-post-test.util";
import { collectUserToCreate } from "../../utils/users/collect-user-test.util";

jest.mock("../../../src/core/adapters/smtp.adapter", () => ({
  SmtpAdapter: jest.fn().mockImplementation(() => {
    mockedSendEmail = jest.fn();
    return { sendMail: mockedSendEmail };
  }),
}));

var mockedSendEmail: jest.Mock;

const bearerHeaders = (accessToken?: string): Record<string, string> =>
  accessToken ? { Authorization: `Bearer ${accessToken}` } : {};

const updateLikeStatus = (
  commentId: string,
  body: { likeStatus?: unknown },
  accessToken?: string,
) =>
  request(app)
    .put(`${COMMENTS_ROUTER_PATH}/${commentId}/like-status`)
    .set(bearerHeaders(accessToken))
    .send(body);

const createCommentFixture = async () => {
  const blog = await createBlog(collectBlogToCreate()).expect(HttpStatus.Created);
  const blogId = (blog.body as BlogOutputModel).id;
  const post = await createPost(collectPostToCreate(blogId)).expect(HttpStatus.Created);
  const postId = (post.body as PostOutputModel).id;
  const { accessToken } = await createAuthorizedUser();
  const comment = await createCommentByPostId(postId, collectCommentToCreate(), accessToken).expect(
    HttpStatus.Created,
  );
  return { postId, commentId: (comment.body as CommentOutputModel).id, accessToken };
};

const expectLikesInfo = async (
  { commentId, postId }: { commentId: string; postId: string },
  likesInfo: CommentOutputModel["likesInfo"],
  accessToken?: string,
) => {
  const headers = bearerHeaders(accessToken);
  const comment = await getCommentById(commentId).set(headers).expect(HttpStatus.Ok);
  const list = await getCommentsByPostId(postId).set(headers).expect(HttpStatus.Ok);

  expect(comment.body).toMatchObject({ id: commentId, likesInfo });
  expect(list.body).toMatchObject({ items: [{ id: commentId, likesInfo }] });
};

describe("PUT /comments/:commentId/like-status", () => {
  setupDbLifecycle();

  beforeEach(() => {
    mockedSendEmail.mockResolvedValue(undefined);
  });

  it("sets, repeats, switches, and clears a user's reaction", async () => {
    const comment = await createCommentFixture();
    const setStatus = (likeStatus: ReactionStatus) =>
      updateLikeStatus(comment.commentId, { likeStatus }, comment.accessToken).expect(
        HttpStatus.NoContent,
      );

    await setStatus(ReactionStatus.Like).expect("");
    const liked = { likesCount: 1, dislikesCount: 0, myStatus: ReactionStatus.Like };
    await expectLikesInfo(comment, liked, comment.accessToken);

    await setStatus(ReactionStatus.Like);
    await expectLikesInfo(comment, liked, comment.accessToken);

    await setStatus(ReactionStatus.Dislike);
    await expectLikesInfo(
      comment,
      { likesCount: 0, dislikesCount: 1, myStatus: ReactionStatus.Dislike },
      comment.accessToken,
    );

    await setStatus(ReactionStatus.None);
    await expectLikesInfo(
      comment,
      { likesCount: 0, dislikesCount: 0, myStatus: ReactionStatus.None },
      comment.accessToken,
    );
  });

  it("returns shared totals and a separate myStatus for each reader", async () => {
    const comment = await createCommentFixture();
    const otherUser = await createAuthorizedUser({ login: "user2", email: "user2@example.com" });

    await updateLikeStatus(
      comment.commentId,
      { likeStatus: ReactionStatus.Like },
      otherUser.accessToken,
    ).expect(HttpStatus.NoContent);
    await updateLikeStatus(
      comment.commentId,
      { likeStatus: ReactionStatus.Dislike },
      comment.accessToken,
    ).expect(HttpStatus.NoContent);

    const totals = { likesCount: 1, dislikesCount: 1 };
    await expectLikesInfo(comment, { ...totals, myStatus: ReactionStatus.None });
    await expectLikesInfo(
      comment,
      { ...totals, myStatus: ReactionStatus.Like },
      otherUser.accessToken,
    );
    await expectLikesInfo(
      comment,
      { ...totals, myStatus: ReactionStatus.Dislike },
      comment.accessToken,
    );
  });

  it.each([undefined, "invalid-token"])(
    "returns 401 without a valid access token (%s)",
    async (accessToken) => {
      await updateLikeStatus(
        new ObjectId().toString(),
        { likeStatus: ReactionStatus.Like },
        accessToken,
      ).expect(HttpStatus.Unauthorized);
    },
  );

  it("returns 403 for a user with an unconfirmed email", async () => {
    const { commentId } = await createCommentFixture();
    const user = { ...collectUserToCreate(), login: "user2", email: "user2@example.com" };
    await registration(user).expect(HttpStatus.NoContent);
    const session = await login({ loginOrEmail: user.login, password: user.password }).expect(
      HttpStatus.Ok,
    );
    const { accessToken } = session.body as { accessToken: string };

    await updateLikeStatus(commentId, { likeStatus: ReactionStatus.Like }, accessToken).expect(
      HttpStatus.Forbidden,
    );
  });

  it.each([{}, { likeStatus: "Unknown" }])("returns 400 for an invalid body (%j)", async (body) => {
    const { commentId, accessToken } = await createCommentFixture();

    const response = await updateLikeStatus(commentId, body, accessToken).expect(
      HttpStatus.BadRequest,
    );

    expect(response.body.errorsMessages).toEqual([
      expect.objectContaining({ field: "likeStatus" }),
    ]);
  });

  it("returns 400 for an invalid comment id", async () => {
    const { accessToken } = await createAuthorizedUser();

    const response = await updateLikeStatus(
      "not-a-valid-id",
      { likeStatus: ReactionStatus.Like },
      accessToken,
    ).expect(HttpStatus.BadRequest);

    expect(response.body.errorsMessages).toEqual([expect.objectContaining({ field: "commentId" })]);
  });

  it("returns 404 for a missing comment", async () => {
    const { accessToken } = await createAuthorizedUser();

    await updateLikeStatus(
      new ObjectId().toString(),
      { likeStatus: ReactionStatus.Like },
      accessToken,
    ).expect(HttpStatus.NotFound);
  });
});
