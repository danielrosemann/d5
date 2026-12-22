import { fileURLToPath } from "node:url";
import { createReadStream, statSync } from "node:fs";
import { join, extname, resolve, sep } from "node:path";
import { defineConfig } from "vite";
import solid from "vite-plugin-solid";

const root = fileURLToPath(new URL(".", import.meta.url));
const segmentsDir = join(root, "segments");
const MIME = {
  ".html": "text/html", ".js": "text/javascript", ".json": "application/json",
  ".css": "text/css", ".md": "text/markdown", ".png": "image/png",
  ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
};

function repoServe() {
  return {
    name: "d5-repo-serve",
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (req.method !== "GET") return next();
        let url;
        try {
          url = decodeURIComponent(req.url.split("?")[0]);
        } catch {
          return next();
        }
        if (!url.startsWith("/segments/")) return next();
        const file = resolve(segmentsDir, url.slice("/segments/".length));
        if (file !== segmentsDir && !file.startsWith(segmentsDir + sep)) return next();
        try {
          if (!statSync(file).isFile()) return next();
        } catch {
          return next();
        }
        res.setHeader("Content-Type", MIME[extname(file).toLowerCase()] || "application/octet-stream");
        createReadStream(file).pipe(res);
      });
    },
  };
}

export default defineConfig({
  plugins: [solid(), repoServe()],
  server: {
    port: 5173,
    strictPort: true,
  },
});
