import type { APIRoute, GetStaticPaths } from "astro";
import { studyLibrary } from "@/data/study-books";
import { SUPPORTED_LOCALES, type Locale } from "@/i18n";

/** The books of the study in the valley, one file for each language; fetched with the room only */
export const getStaticPaths: GetStaticPaths = () =>
  SUPPORTED_LOCALES.map((locale) => ({ params: { locale } }));

export const GET: APIRoute = ({ params }) =>
  new Response(JSON.stringify(studyLibrary(params.locale as Locale)), {
    headers: { "Content-Type": "application/json; charset=utf-8" },
  });
