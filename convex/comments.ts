import { v } from "convex/values";
import { query } from "./_generated/server";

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