import { mutation, query } from "./_generated/server";
import { components } from "./_generated/api";
import { ConvexError, v } from "convex/values";
import { Presence } from "@convex-dev/presence";
import { authComponent } from "./auth";

//Define a presence instance
export const presence = new Presence(components.presence);

//This keeps the user's presence alive in a "room"
//If user's "hearbeat" not detected, user is considered offline
export const heartbeat = mutation({
  args: {
    roomId: v.string(),
    userId: v.string(),
    sessionId: v.string(),
    interval: v.number(),
  },
  handler: async (ctx, { roomId, userId, sessionId, interval }) => {
    // TODO: Add your auth checks here.
    const user = await authComponent.safeGetAuthUser(ctx);

    if(!user || user._id !== userId) {
      throw new ConvexError("Unauthorized")
    }

    return await presence.heartbeat(ctx, roomId, userId, sessionId, interval);
  },
});

//Get all users present in a room
export const list = query({
  args: { roomToken: v.string() },
  handler: async (ctx, { roomToken }) => {
    // Avoid adding per-user reads so all subscriptions can share same cache.
    const entries = await presence.list(ctx, roomToken);

    return await Promise.all(
      entries.map(async (entry) => {
        //get list of authorized users from the entries
        const user = await authComponent.getAnyUserById(ctx, entry.userId);

        //If user isnt authorized, simply return entry
        if(!user) {
          return entry;
        }

        //If user is authorized, return the name too
        return {
          ...entry,
          name: user.name
        }
      })
    )
  },
});

//Explicity disconnect a user from a room
export const disconnect = mutation({
  args: { sessionToken: v.string() },
  handler: async (ctx, { sessionToken }) => {
    // Can't check auth here because it's called over http from sendBeacon.
    return await presence.disconnect(ctx, sessionToken);
  },
});

export const getUserId = query({
  args: {},
  handler: async (ctx) => {
    const user = await authComponent.safeGetAuthUser(ctx)
    return user?._id
  }
})