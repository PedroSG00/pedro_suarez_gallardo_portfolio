import {readFileSync} from "node:fs";
import {expect, it} from "vitest";

it.each([
  {
    locale: "en",
    title: "Pedro Suárez Gallardo — Full-stack web developer",
    description:
      "Frontend development with React and TypeScript, backend with Node.js. Get in touch about web development roles or freelance projects.",
  },
  {
    locale: "es",
    title: "Pedro Suárez Gallardo — Desarrollador web full-stack",
    description:
      "Desarrollo frontend con React y TypeScript y backend con Node.js. Hablemos de puestos de desarrollo web o proyectos freelance.",
  },
])("provides the approved SEO title and description in $locale", ({locale, title, description}) => {
  const messages: {seo?: unknown} = JSON.parse(
    readFileSync(`messages/${locale}.json`, "utf8"),
  );

  expect(messages.seo).toStrictEqual({title, description});
});
