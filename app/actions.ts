"use server"

import { postSchema } from "./schemas/blog"
import { fetchMutation } from 'convex/nextjs'
import { api } from "@/convex/_generated/api"
import z from 'zod'
import { redirect } from "next/navigation"
import { getToken } from "@/lib/auth-server"

//need use server to make it a server action
export  async function createBlogAction(values: z.infer<typeof postSchema>) {

  //Validate data on server side since this is a public endpoint
  const parsed = postSchema.safeParse(values);

  if(!parsed.success) {
    throw new Error('something went wrong!')
  }

  const token = await getToken();

  //When creating authenticated requests on the server side, must pass the token as the 3rd parameter
  //in the mutation function; the token is passed as ctx in posts.ts
  await fetchMutation(
    api.posts.createPost, 
    {
      body: parsed.data.content,
      title: parsed.data.title
    }, 
    {
      token
    }
  );

  return redirect("/");

}