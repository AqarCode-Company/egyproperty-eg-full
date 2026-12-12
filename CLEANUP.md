# Remaining cleanup (delete dead prototype files)

The GitHub API push used for this PR can add/update files but cannot delete folders cleanly.
After merging (or on this branch), run from the repo root:

```bash
git rm -r src/
git rm -f index.html vite.config.ts bun.lock metadata.json 2>/dev/null || true
# optional: root public AI Studio assets if still present
git rm -r public/assets/aistudio 2>/dev/null || true

git commit -m "chore: remove Vite/AI Studio prototype artefacts"
git push
```

Also add BCrypt package to the API project:

```bash
cd apps/api
dotnet add package BCrypt.Net-Next
```

And register `DbSet<AppUser>` / `DbSet<MediaAsset>` in `AppDbContext` + add SQL migration for `users` and `media_assets` tables before using login/upload in production.
