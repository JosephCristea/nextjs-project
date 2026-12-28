import { buttonVariants } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { CommentSection } from "@/components/web/CommentSection";
import { PostPresence } from "@/components/web/PostPresence";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { getToken } from "@/lib/auth-server";
import { fetchQuery, preloadQuery } from "convex/nextjs";
import { ArrowLeft } from "lucide-react";
import { Metadata } from "next";
import { redirect } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { connection } from "next/server";

//Define props for this route
interface PostIdRouteProps {
  params: Promise<{
    postId: Id<'posts'>
  }>
};

//Metadata is needed to improve SEO
//Create metadata that depends on the current content
export async function generateMetadata({
  params
}: PostIdRouteProps): Promise<Metadata> {
  await connection();
  
  const {postId} = await params;

  const post = await fetchQuery(api.posts.getPostById, { postId: postId});

  if(!post) {
    return {
      title: "Post not found"
    };
  }

  return {
    title: post.title,
    description: post.body
  }

}

export default async function PostIdRoute({ params }: PostIdRouteProps) {
  await connection();
  //Destrcutre postId from params
  const { postId } = await params;

  const token = await getToken();

  //Run independent queries in parallel to optimize loading time
  const [post, preLoadedComments, userId] = await Promise.all([
    //Create a GET request by ID
    await fetchQuery(api.posts.getPostById, { postId: postId}),

    //Fetch the initial batch of comments and pass them into the commentsection component
    await preloadQuery(api.comments.getCommentsByPost, { postId: postId }),

    //Fetch user for the presence feature
    await fetchQuery(api.presence.getUserId, {}, { token })
  ]);

  //Check user authorization
  if(!userId) {
    return redirect('/auth/log-in')
  }

  if(!post) {
    return (
      <div>
        <h1 className="text-6xl font-extrabold text-red-500 py-20">Post not found</h1>
      </div>
    )
  }

  return (
    <div className="max-w-3xl max-auto py-8 px-4 animate-in fade-in duration-500 relative">
      <Link className= {buttonVariants({variant: 'outline', className: "mb-4"})} href='/blog'>
        <ArrowLeft className="size-4"/>
        Back to blog
      </Link>
      <div className="relative w-full h-[400px] mb-8 rounded-xl overflow-hidden shadow-sm">
        <Image 
          src={post.imageUrl ?? 'https://plus.unsplash.com/premium_photo-1663090593977-9923cc536f3b?q=80&w=1170&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D'}
          alt={post.title}
          fill
          className="object-cover hover:scale-105 transition-transform duration-500"
        />

      </div>
      <div className="space-y-4 flex flex-col">
        <h1 className="text-4xl font-bold tracking-tight text-foreground">{post.title}</h1>
        
        <div className="flex items-center gap-2">
          <p className="text-sm text-muted-foreground">Posted on: {new Date(post._creationTime).toLocaleDateString("en-US")}</p>
          {userId && <PostPresence roomId={post._id} userId={userId} />}
          
        </div>
      </div>
      
      <Separator className="my-8"/>
      <p className="text-lg leading-relaxed text-foreground/90 whitespace-pre-wrap">{post.body}</p>
      <Separator className="my-8"/>

      <CommentSection preLoadedComments={preLoadedComments}/>
    </div>
  );
}