import * as z from "zod";

// Zod schemas for what the studio sends about an article. They check the
// shape of the input on the server: a form can be edited, or skipped with a
// direct request, so nothing that arrives from the browser is trusted.

// A post's id, the uuid Postgres generates. Anything else would make
// Postgres fail ("invalid input syntax for type uuid") instead of finding no
// post.
export const postIdSchema = z.uuid();

// The form that deletes a draft: only the post's id.
export const deleteDraftSchema = z.object({ postId: postIdSchema });
