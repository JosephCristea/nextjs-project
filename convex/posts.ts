import { mutation, query } from "./_generated/server";
import { ConvexError, v } from "convex/values";
import { authComponent } from "./auth";
import { Doc } from "./_generated/dataModel";
import { title } from "process";
import { string } from "zod";

//endpoint to create (POST) a new blogpost
export const createPost = mutation({
  //validate arguements
  args: {title: v.string(), body: v.string(), imageStorageId: v.id("_storage") },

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
      authorId: user._id,
      imageStorageId: args.imageStorageId
    });

    return blogArticle;
  },
});

//endpoint to GET all posts
export const getPosts = query({
  args: {},
  handler: async (ctx) => {
    const posts = await ctx.db.query('posts').order("desc").collect();

    return await Promise.all(
      posts.map(async (post) => {
        const resolveImageUrl = post.imageStorageId !== undefined 
        ? await ctx.storage.getUrl(post.imageStorageId) 
        : null;

        return {
          ...post,
          imageUrl: resolveImageUrl
        }

      })
    )

  }
})

//Generate a temp url pointing to a file which allows us to upload to convex storage
export const generateImageUploadURL = mutation({
  args: {},
  handler: async (ctx) => {
    //Returns user if user is authenticated
    const user = await authComponent.safeGetAuthUser(ctx);

    if(!user) {
      throw new ConvexError("Not authenticated!")
    }

    return await ctx.storage.generateUploadUrl();
  }
})

//endpoint to GET posts by id
export const getPostById = query({
  //Post Id passes are argument
  args: {
    postId: v.id('posts')
  },

  handler: async (ctx, args) => {
    //Get the post by Id
    const post = await ctx.db.get(args.postId);

    if(!post) {
      return null; 
    }

    //validate at the post has an image, return null if none found
    const resolvedImageUrl = post?.imageStorageId !== undefined
    ? await ctx.storage.getUrl(post.imageStorageId)
    : null

    //Return the post object
    return {
      ...post,
      imageUrl: resolvedImageUrl
    };
  }
})

//Defines how the posts will be returned 
interface searchResultType {
  _id: string,
  title: string,
  body: string,
}

//Performs a text search on the query table; prioritze title
export const searchPosts = query({
  //term is search query
  //limit is max number of results to return
  args: {
    term: v.string(),
    limit: v.number(),
  },

  handler: async (ctx, args) => {
    //number of posts to return
    const limit = args.limit;

    //Stores the posts to return
    const result: Array<searchResultType> = [];

    //keep track of posts to prevent duplicated since
    //search by title and body
    const seen = new Set();

    //Helper function that make sure that no duplicate posts are returned
    const pushDocuments = async (docs: Array<Doc<'posts'>>) => {
      for(const doc of docs) {
        if(seen.has(doc._id)) continue;

        seen.add(doc._id);
        result.push({
          _id: doc._id,
          title: doc.title,
          body: doc.body
        });

        if(result.length >= limit) break;
      }
    };

    //get posts by title
    const titleMatches = await ctx.db.query('posts')
    .withSearchIndex('search_title', (q) => q.search("title", args.term))
    .take(limit)

    //add ^ posts to results array
    await pushDocuments(titleMatches);

    //If there is still room
    if(result.length < limit) {
      //get posts by body
      const bodyMatches = await ctx.db.query('posts')
      .withSearchIndex('search_body', (q) => q.search('body', args.term))
      .take(limit)

      //add ^ posts to results array
      await pushDocuments(bodyMatches);
    }

    //return posts
    return result;
  }
})