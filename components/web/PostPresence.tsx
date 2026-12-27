"use client";

import usePresence from "@convex-dev/presence/react";
import FacePile from "@convex-dev/presence/facepile";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";


interface iAppProps{
  roomId: Id<"posts">;
  userId: string;
}

export function PostPresence({ roomId, userId }: iAppProps) {
  //Takes in the server function, room Id,  name of user
   const presenceState = usePresence(api.presence, roomId, userId);

   //if undefined or no users watching, return null
   if(!presenceState || presenceState.length === 0) {
    return null; 
   }

   return (
    <div className="flex items-center gap-2">
      <p className="text-sx uppercase tracking-wide text-muted-foreground">Viewing Now</p>
      <div className="text-black">
        <FacePile presenceState={presenceState}/>
      </div>
    </div>
   )
}