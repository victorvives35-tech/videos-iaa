# Extra rules for every library builder (these override the assignment where they conflict)
1. **Budget matters – work efficiently.** Read only what the assignment lists. Use contact sheets (`node src/render/sheet.cjs …`, several frames in one image) rather than full-res stills; open an image only when it answers a specific question; aim for at most ~30 render-and-look cycles in total. Do not over-polish secondary items.
2. **Scope.** The assignment lists a superset. The film's actual needs are in the shot briefs `script/briefs/*.md` – grep them for your assets (e.g. `grep -n -i "hammock\|treehouse" script/briefs/*.md`) and build what they need first and best. Items that no brief needs may be skipped; list skipped items at the end of your API doc.
3. A previous worker may have left a partial, unreviewed draft of your module/gallery. If the file exists, read it, keep what is good and rewrite what is not.
4. Nothing else may be edited; no git; no network; no package installs; do not spawn sub-agents.
5. Final message ≤ 200 words: exports, timings, weak spots, skipped items.
