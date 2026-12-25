# Chaos Champions

Dallas can say “Publish my game” to release an update. Every push to main publishes public/ to https://lindale.tech/chaos-champions/ through GitHub Actions. Keep drafts local until Dallas asks to publish.

1. Review git status and the diff. Test the game, including phone controls and both camera views for gameplay changes. Keep secrets and private files out of this public repository.
2. Commit only the intended files. Fetch origin and check for remote changes. Push with git push origin main from main using the existing repository key. Never force push.
3. Check https://github.com/chrisyerga/chaos-champions/actions and compare the changed files at the live URL with the local files before reporting success. If publishing fails, report the error. No separate Lindale website edit or hosting login is needed.
4. To undo a release, revert the relevant commit and push the revert with Dallas's approval.

Keep public/index.html and public/game.js. The publisher accepts regular static files up to 100 MiB total, checks JS syntax, and rejects symlinks. Only the game directory is published.
