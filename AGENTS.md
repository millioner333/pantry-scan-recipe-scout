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

## Kitchen architecture
- Keep the four screens as real TanStack file routes and share the app shell through KitchenProvider in the root layout, so navigation and state stay consistent.
- Store all personal kitchen data in Cloud, isolated by a server-generated owner UUID in an encrypted HttpOnly cookie; never accept an owner ID from a client. Admin queries must explicitly scope personal rows to that verified owner.
- Keep app tables closed to direct anonymous/authenticated access; personal access goes through CSRF-protected server functions verifying the device session. Shared sample recipes have null owners and are never updated by users.
- Keep AI calls server-side using the generated Gateway model contracts; validate completed structured output before saving recipes and never automatically replay inference failures.
- Keep monochrome semantic colors and device theme rules in styles.css; use CDN asset pointers for food photography.

- Keep phone install metadata in public/manifest.webmanifest plus head tags in __root.tsx and safe-area rules in styles.css.
- Offline uses vite-plugin-pwa (generateSW, outDir dist/client) and registers only through src/lib/offline.ts, which refuses previews, dev and iframes, because a worker there serves stale pages.
- Offline data is a read-only localStorage copy of the last getKitchen answer kept by KitchenProvider; writes always go to Cloud and are blocked offline, so Cloud stays the single source of truth.
