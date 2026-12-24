import { mutation, query } from "./_generated/server";
import { ConvexError, v } from "convex/values";
import { authComponent } from "./auth";

//endpoint to create (POST) a new blogpost
export const createPost = mutation({
  //validate arguements
  args: {title: v.string(), body: v.string() },

  //handler defines the logic
  handler: async (ctx, args) => {
    //Returns user if user is authenticated
    const user = await authComponent.safeGetAuthUser(ctx);

    if(!user) {
      throw new ConvexError("Not authenticated!")
    }

    //Create POST request
    const blogArticle = await ctx.db.insert('posts', {
      body: args.body,
      title: args.title,
      authorId: user._id
    });

    return blogArticle;
  },
});

//endpoint to GET all posts
export const getPosts = query({
  args: {},
  handler: async (ctx) => {
    const posts = await ctx.db.query('posts').order("desc").collect();

    return posts
  }
})