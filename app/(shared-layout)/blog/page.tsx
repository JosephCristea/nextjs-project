import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/convex/_generated/api";
import { fetchQuery } from "convex/nextjs";
import { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";

//export const dynamic = "force-static";
//number of seconds until the data will be revalidated
//Since we use force-static, but we the page is dynamically rendered, 
//we get get new data every 30 seconds and update the cache
//export const revalidate = 60; 

//Metadata is needed to improve SEO
export const metadata: Metadata = {
  title: "Blog | Next.js 16 Tutorial",
  description: "Read out latest articles and insights",
  category: "Web Development",
  authors: [
    {name: "Joseph Cristea"}
  ]
};

export default function BlogPage() {

  //<Image> component is necessary since it creates a placeholder for the image until the actual image loads
  //to prevent layout shifts
  //Suspense boundaries tells NextJs that the component is dynamic
  return (
    <div className="py-12">
      <div className="text-center pb-12">
        <h1 className="text-4xl font-extrabold tracking-tight sm:-5xl">Our Blog</h1>
        <p className="pt-4 max-auto text-xl text-muted-foreground">Insights, thoughts and trends from our team!</p>
      </div>
      <Suspense fallback={ <SkeletonLoadingUI />}>
        <LoadBlogList />
      </Suspense>
    </div>
  );
}

async function LoadBlogList() {

  //Rendering wont continue until a user requests the data
  //Needed because cannot prerender a dynamic page
  await connection();

  //a delay on the server side causes a big blocking event, nothing will load until the delay is finished
  const data = await fetchQuery(api.posts.getPosts)
  data?.map((post) => {
    if(post.imageStorageId !== undefined) {
      console.log(post.imageStorageId)
    }
  })

  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      {data?.map((post) => (
        <Card key={post._id} className="pt-0">
          <div className="relative h-48 w-full overflow-hidden">
            <Image 
              src={post.imageUrl ?? 
                'https://plus.unsplash.com/premium_photo-1663090593977-9923cc536f3b?q=80&w=1170&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D'
              }
              alt="image"
              fill
              className="rounded-t-lg object-cover"
            />
          </div>
          <CardContent>
            <Link href={`/blog/${post._id}`}>
              <h1 className="text-2xl font-bold hover:text-violet-600">{post.title}</h1>
            </Link>
            <p className="text-muted-foreground line-clamp-3">{post.body}</p>
          </CardContent>
          <CardFooter>
            <Link className={buttonVariants({className: "w-full hover:color-violet-600"})} href={`/blog/${post._id}`}>
              Read more
            </Link>
          </CardFooter>
        </Card>
      ))}
    </div>
  );
}

function SkeletonLoadingUI() {
  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      {[...Array(3)].map((_, i) => (
        <div key={i} className="flex flex-col space-y-3"> 
          <Skeleton className="h-48 w-full rounded-xl"/>
          <div className="space-y-2 flex flex-col">
            <Skeleton className="h-6 w-3/4" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-2/3" />
          </div>
        </div>
      ))}
    </div>
  );
}