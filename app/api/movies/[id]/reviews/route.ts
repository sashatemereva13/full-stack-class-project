import { revalidatePath } from "next/cache";
import type { NextRequest } from "next/server";
import { jsonError, readJson, serverError } from "@/lib/http";
import {
  createReview,
  getMovie,
  getReviews,
  parseId,
} from "@/lib/movies";
import { validateReviewInput } from "@/lib/validate";

type Context = RouteContext<"/api/movies/[id]/reviews">;

async function readMovieId(ctx: Context) {
  return parseId((await ctx.params).id);
}

export async function GET(_request: NextRequest, ctx: Context) {
  const movieId = await readMovieId(ctx);
  if (movieId === null) {
    return jsonError(400, "The id must be a positive whole number");
  }

  try {
    if (!(await getMovie(movieId))) return jsonError(404, "Movie not found");
    return Response.json(await getReviews(movieId));
  } catch (err) {
    return serverError(err);
  }
}

export async function POST(request: NextRequest, ctx: Context) {
  const movieId = await readMovieId(ctx);
  if (movieId === null) {
    return jsonError(400, "The id must be a positive whole number");
  }

  const parsed = await readJson(request);
  if (!parsed.ok) return parsed.response;

  const result = validateReviewInput(parsed.body);
  if (!result.ok) return jsonError(422, "Invalid review", result.fields);

  try {
    if (!(await getMovie(movieId))) return jsonError(404, "Movie not found");
    const review = await createReview(movieId, result.data);
    revalidatePath(`/movies/${movieId}`);
    return Response.json(review, {
      status: 201,
      headers: { Location: `/api/movies/${movieId}/reviews/${review.id}` },
    });
  } catch (err) {
    return serverError(err);
  }
}
