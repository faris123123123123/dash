# Deployment

The project uses the existing Vite production build (`npm run build`) and outputs static files to `dist/`. Public character and sound assets are loaded from root-relative `/faris.gif` and `/sfx/...` paths. No deployment configuration or dependency was changed.

Verify the production build and the deployed asset paths before release. This change was pushed to the repository; no separate production deployment was initiated.
