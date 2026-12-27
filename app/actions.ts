"use server"

import { postSchema } from "./schemas/blog"
import { fetchMutation } from 'convex/nextjs'
import { api } from "@/convex/_generated/api"
import z from 'zod'
import { redirect } from "next/navigation"
import { getToken } from "@/lib/auth-server"
import { revalidatePath } from "next/cache"

//need use server to make it a server action
export async function createBlogAction(values: z.infer<typeof postSchema>) {
  try {
    //Validate data on server side since this is a public endpoint
    const parsed = postSchema.safeParse(values);

    if(!parsed.success) {
      throw new Error('something went wrong!')
    }

    //get session token
    const token = await getToken();

    //Generate a temporary url that allows us to upload an image directly to convex storage
    const imageUrl = await fetchMutation(
      api.posts.generateImageUploadURL,
      {},
      { token }
    );

    //POST the image to the generated upload URL.
    //Convex receives the image, stores it in its file storage,
    //and returns a storageId identifying the uploaded image.
    const uploadResult = await fetch(imageUrl, {
      method: "POST",
      headers: {
        "Content-type": parsed.data.image.type
      },
      body: parsed.data.image,
    });

    //validate if upload was successful
    if(!uploadResult.ok) {
      return {
        error: "Failed to upload image"
      }
    }

    //get the storageId from the upload result
    const { storageId } = await uploadResult.json();

    //pass the session token as the third argument to authenticate the
    //convex mutation. Convex makes the authenticated user's identity
    //available through ctx.auth inside the mutation.
    await fetchMutation(
      api.posts.createPost, 
      {
        body: parsed.data.content,
        title: parsed.data.title,
        imageStorageId: storageId
      }, 
      {
        token
      }
   );


  } catch {
    return {
        error: "Failed to create post"
    }
  }

  //revalidate the cache on /blog page everytime a blog is created
  revalidatePath('/blog');
  
  return redirect("/blog");

}