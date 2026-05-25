import { query } from "./_generated/server";

export const list = query({
  handler: async (ctx) => {
    const now = Date.now();
    return await ctx.db
      .query("messages")
      .filter((q) => q.eq(q.field("room"), "general"))
      .collect();
  },
});
