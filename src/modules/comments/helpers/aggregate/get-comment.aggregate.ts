import { PipelineStage } from "mongoose";
import { CommentReactionModel } from "../../../reactions/comment-reaction/domain/comment-reaction.domain";
import { UserReactionModel } from "../../../reactions/user-reaction/domain/user-reaction.domain";
import { ObjectId } from "mongodb";

export const getCommentAggregate = (commentId: string, userId?: string) => {
  return [{ $match: { _id: new ObjectId(commentId) } }, ...getCommentReactionsAggregate(userId)];
};

export const getCommentReactionsAggregate = (userId?: string) => {
  const pipeline: PipelineStage.FacetPipelineStage[] = [
    {
      $lookup: {
        from: CommentReactionModel.collection.name,
        let: { commentId: { $toString: "$_id" } },
        pipeline: [{ $match: { $expr: { $eq: ["$commentId", "$$commentId"] } } }, { $limit: 1 }],
        as: "commentReaction",
      },
    },
    {
      $unwind: {
        path: "$commentReaction",
        preserveNullAndEmptyArrays: true,
      },
    },
  ];

  if (userId) {
    pipeline.push(
      {
        $lookup: {
          from: UserReactionModel.collection.name,
          let: {
            targetCommentReactionIdStr: { $toString: "$commentReaction._id" },
          },
          pipeline: [
            {
              $match: {
                userId,
                $expr: { $eq: ["$reactionId", "$$targetCommentReactionIdStr"] },
              },
            },
            { $limit: 1 },
          ],
          as: "userReaction",
        },
      },
      {
        $unwind: {
          path: "$userReaction",
          preserveNullAndEmptyArrays: true,
        },
      },
    );
  }
  return pipeline;
};
