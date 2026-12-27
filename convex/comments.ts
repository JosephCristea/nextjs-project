import { ConvexError, v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { authComponent } from "./auth";

//Endpoint to GET comments by post
export const getCommentsByPost = query({
  args: {
    postId: v.id('posts')
  },
  handler: async (ctx, args) => {
    const data =  await ctx.db.query('comments')
    //q is filterBuilder, checks to make sure that the comment field "postId" equals the postsId entered by args
    .filter((q) => q.eq(q.field('postId'), args.postId))
    .order('desc')
    .collect();

    return data; 
  }
})

//Endpoint to POST comment for a specific blog post
export const createComment = mutation({

  args: {
    body: v.string(),
    postId: v.id('posts')
  },
  handler: async (ctx, args) => {
    const user = await authComponent.safeGetAuthUser(ctx);

    if(!user) {
      throw new ConvexError("Not Authenticated");
    }

    return await ctx.db.insert('comments', {
      postId: args.postId,
      body: args.body,
      authorId: user._id,
      authorName: user.name
    });
  }
})