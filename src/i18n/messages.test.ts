import {readFileSync} from "node:fs";
import {expect, it} from "vitest";

it.each([
  {
    locale: "en",
    title: "Pedro Suárez Gallardo — Full-stack developer",
    description:
      "I build real-time, data-heavy web products with React, TypeScript and Node.js. Portfolio and contact.",
  },
  {
    locale: "es",
    title: "Pedro Suárez Gallardo — Desarrollador full-stack",
    description:
      "Construyo productos web en tiempo real y con muchos datos con React, TypeScript y Node.js. Portfolio y contacto.",
  },
])("provides the approved SEO title and description in $locale", ({locale, title, description}) => {
  const messages: {seo?: unknown} = JSON.parse(
    readFileSync(`messages/${locale}.json`, "utf8"),
  );

  expect(messages.seo).toStrictEqual({title, description});
});
