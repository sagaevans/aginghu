<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Keep the blank-column-template export in its own module (`src/lib/exportTemplate.ts`) using the style-capable spreadsheet build; the processed-results export keeps its own module and library. Why: the community spreadsheet build cannot write cell styles such as bold, and the two downloads must stay independent.
