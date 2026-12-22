import { mutation } from "./_generated/server";
import { ConvexError, v } from "convex/values";
import { authComponent } from "./auth";

// Create a new task with the given text
export const createPost = mutation({
  //args is what is needed from the client side to process the request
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