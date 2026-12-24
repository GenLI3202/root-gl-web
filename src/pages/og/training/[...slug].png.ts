import type { APIRoute, GetStaticPaths } from "astro";
import { renderTrainingCard } from "./_card";
import { shareCards, type ShareCard } from "@/data/training-share";

/** The share pictures of the training pages (/og/training/<name>.png), each drawn once */
export const getStaticPaths = (() =>
  shareCards().map((card) => ({ params: { slug: card.slug }, props: { card } }))) satisfies GetStaticPaths;

export const GET: APIRoute = async ({ props }) => {
  const png = await renderTrainingCard((props as { card: ShareCard }).card);
  return new Response(png as BodyInit, { headers: { "Content-Type": "image/png" } });
};
