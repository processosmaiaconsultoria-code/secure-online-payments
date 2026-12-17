<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Architecture

- Keep the vacation-course catalog and calendar in `src/data/vacation-courses.ts` as the shared source of truth for cards, filters, schedules, and checkout pricing.
- Keep Asaas credentials and payment confirmation behind server-only modules; create the protected order before any provider charge and use the same guarded confirmation for webhooks, polling, and daily reconciliation.
- Keep editorial scroll choreography in `use-editorial-motion.ts`, progressively enhanced and disabled for reduced motion, so SSR content remains readable.
- Keep course goal filters in the shared catalog and URL search state so combinations remain consistent and shareable.

- Use flat, subtle card transitions and semantic light surfaces; keep the blue/gray calendar legend separate from global brand accents so course types stay recognizable.

- Use a restrained serif only for main page headings and sans-serif for navigation, cards and controls; keep sizes moderate and decoration minimal to preserve a professional hierarchy.
