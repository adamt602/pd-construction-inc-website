# Adding a backend later

There is no backend today, and nothing in the code pretends otherwise. This describes how one, for
example Spring Boot with PostgreSQL, would fit in.

## Boundaries that already exist

| Concern        | Today                         | Seam to replace                             |
| -------------- | ----------------------------- | ------------------------------------------- |
| Projects       | `src/content/projects/*.json` | The loader in `src/content.config.ts`       |
| Project shape  | `projectSchema`               | The contract an API response has to satisfy |
| Project access | `src/data/projects.ts`        | Pages never read files directly             |
| Forms          | Formspree and Brevo           | `formEndpoints` in `src/config/site.ts`     |
| Photographs    | Manifest and `public/images/` | `resolveImage` in `src/utils/images.ts`     |

## Suggested order

1. **Forms.** Add an inquiry endpoint that accepts the same fields, with validation, rate limiting
   and spam protection on the server, then change `formEndpoints`. The API needs CORS for
   `https://pdconstructioninc.com`.
2. **Projects.** Import the JSON files into the database, keeping `slug` as the public identifier.
   Replace the file loader with one that fetches from the API at build time, and have the backend
   trigger the deploy workflow after an edit. The public site stays static and stays online when the
   API does not.
3. **Photographs.** Move variants to object storage and return their widths with each project.
4. **Client or staff accounts.** Build these as a separate application on a subdomain. GitHub Pages
   cannot run server code or protect pages, and keeping them apart keeps sessions and secrets away
   from the public site.

Everything shipped to the browser is public: API keys and credentials belong on the server.
