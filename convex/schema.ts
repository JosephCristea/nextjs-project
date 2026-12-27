import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

//Define schema
export default defineSchema({
  //Define posts table
  posts: defineTable({
    //Define the document inside posts table
    title: v.string(),
    body: v.string(),
    authorId: v.string(),
    imageStorageId: v.optional(v.id('_storage'))
  }),

  //Define comments table
  comments: defineTable({
    postId: v.id('posts'),
    authorId: v.string(),
    authorName: v.string(),
    body: v.string()
  })
  
})