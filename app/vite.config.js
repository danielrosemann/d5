// [L01] this line brings in a helper that turns a file address into a path
// it is needed later to find the base folder on disk
// it keeps path work correct across different setups
// without it the later folder math would fail
import { fileURLToPath } from "node:url";
// [L02] this line brings in two helpers for reading files from disk
// one helper checks file facts and one sends file bytes out
// they are needed later to serve stored files safely
// without them the helper below could not share files
import { createReadStream, realpathSync, statSync } from "node:fs";
// [L03] this line brings in four small helpers for working with paths
// they join parts find endings settle full spots and give the split mark
// they keep folder math safe and the same on all machines
// without them path checks below would be weak and buggy
import { join, extname, resolve, sep } from "node:path";
// [L04] this line brings in the wrapper that shapes the build settings
// it makes sure the settings object has the right form
// it helps show clear faults when a field is wrong
// without it wrong settings would fail in odd ways
import { defineConfig } from "vite";
// [L05] this line brings in the extra step that handles view files
// it turns view code into plain code the browser step can use
// it is needed so the page parts load and update well
// without it the view files would not run
import solid from "@solidjs/vite-plugin";
// [L06] this blank line breaks the import block from what comes next
// it gives the eye a rest between two unlike parts
// it makes the top imports easy to spot as one group
// it does not change how the file runs at all

// [L07] this line finds the folder where this settings file lives
// it uses the current file spot to work out the base folder
// later lines join from here so all paths stay rooted
// without it later finds could drift to wrong spots
const root = fileURLToPath(new URL(".", import.meta.url));
// [L08] this line builds the path to the stored content folder
// it joins the base folder with the child folder name
// later file checks stay inside this folder for safety
// without it later joins would have no safe home base
const segmentsDir = join(root, "segments");
// [L09] this line starts a small list that pairs endings with labels
// each ending maps to a label that tells what kind of bytes follow
// it is used later when sending files so they open right
// without it files might open as the wrong kind
const MIME = {
// [L10] this line lists labels for page script and data text files
// it tells the reply what kind of text is being sent back
// correct labels help the viewer show the file in the right way
// wrong labels here would make plain files show badly
  ".html": "text/html", ".js": "text/javascript", ".json": "application/json",
// [L11] this line lists labels for style notes and picture files
// it keeps the look files and image files opening as planned
// each ending gets the matching label for clear display
// without this row those three kinds would fall back to plain bytes
  ".css": "text/css", ".md": "text/markdown", ".png": "image/png",
// [L12] this line lists labels for two photo kinds and one drawing kind
// it makes sure photos and drawings are marked as pictures
// the viewer needs this mark to paint them and not as text
// missing marks would force a plain byte fallback
  ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".svg": "image/svg+xml",
// [L13] this line lists the label for the small site mark file
// that tiny picture shows in tabs and saved spots
// giving it the right label keeps it showing as a picture
// without it the mark would fall back to plain bytes
  ".ico": "image/x-icon",
// [L14] this line closes the list of ending to label pairs
// it ends the block that was opened above
// closing here keeps later code outside the list
// a missing close would break the whole file
};
// [L15] this blank line splits the top setup from the helper below
// it marks the end of paths and labels and the start of logic
// it helps a tired reader see where the work part begins
// it does not change how the file runs at all

// [L16] this line starts a small helper that serves stored files
// it groups the file sharing logic in one named block
// later steps can call it as one plain build plugin
// without it the sharing logic would have no home
function repoServe() {
// [L17] this line starts the object that this helper hands back
// the object holds the name and the setup hook below
// handing back an object lets the caller plug it in
// without this start the shape would be broken
  return {
// [L18] this line gives this helper a plain readable name
// the name shows up in logs so faults are easy to trace
// a clear name helps tell this step apart from other steps
// without it fault reports would be harder to read
    name: "d5-repo-serve",
// [L19] this line adds a hook that runs when the local server starts
// it gets the server object so it can add a file check step
// hooks like this keep extra behavior in one neat spot
// without it there would be no place to add the check
    configureServer(server) {
// [L20] this line adds a small check to each incoming request
// it looks at the request and reply and can pass control on
// placing it here means every request flows through it first
// without it stored files would never be served
      server.middlewares.use((req, res, next) => {
// [L21] this line skips all but simple read requests
// other kinds of requests are passed to the next step
// this keeps file sharing safe for reads only
// without it writes could hit logic meant only for reads
        if (req.method !== "GET") return next();
// [L22] this line makes a small slot to hold the request path
// the path will be filled in on the next lines
// using a slot keeps the later checks simple and clear
// without it there would be nowhere to keep the path
        let url;
// [L23] this line starts a safe block for work that may fail
// if the work inside fails control jumps to the catch part
// this keeps one bad request from breaking the server
// without it a bad path could crash the whole run
        try {
// [L24] this line cleans the request path for safe use
// it drops the extra query part and fixes odd marks
// clean paths keep later folder checks honest
// without this step odd paths could slip past checks
          url = decodeURIComponent(req.url.split("?")[0]);
// [L25] this line catches faults from the clean step above
// it runs when the path cannot be cleaned safely
// passing on here keeps the server steady on bad input
// without it bad input would break the request flow
        } catch {
// [L26] this line passes control to the next handler in line
// it is used when the path cannot be cleaned
// moving on lets other steps try to answer the request
// without it bad requests would hang with no reply
          return next();
// [L27] this line closes the safe block opened above
// it marks the end of the guarded clean step
// code after this runs only when cleaning did not fail
// a missing close would break the whole file shape
        }
// [L28] this line keeps only paths for the stored content folder
// all other paths are passed to the next handler
// this keeps the helper focused on its own files only
// without it every request would hit file logic needlessly
        if (!url.startsWith("/segments/")) return next();
// [L29] this line builds a full disk path from the request tail
// it joins the safe base folder with the rest of the path
// settling the full spot stops loose relative tricks
// without it later checks would work on shaky input
        const file = resolve(segmentsDir, url.slice("/segments/".length));
        let realFile = file;
// [L30] this line blocks paths that leave the safe folder
// it makes sure the built path stays inside the base folder
// this stops folder climbing that could leak other files
// without it a deep path could read outside files
        if (file !== segmentsDir && !file.startsWith(segmentsDir + sep)) return next();
// [L31] this line starts a second safe block for disk checks
// the next check touches the disk and may fail
// guarding it keeps missing files from breaking the run
// without it a missing file would throw a hard fault
        try {
// [L32] this line checks that the built path is a plain file
// folders and missing spots are passed to the next handler
// this keeps the sender to real files only
// without it folders could be sent and break replies
          realFile = realpathSync(file);
          const realBase = realpathSync(segmentsDir);
          if (realFile !== realBase && !realFile.startsWith(realBase + sep)) return next();
          if (!statSync(realFile).isFile()) return next();
// [L33] this line catches faults from the disk check above
// it runs when the file facts cannot be read
// passing on here treats unread spots as not ours to serve
// without it lost files would break the request flow
        } catch {
// [L34] this line passes control on when the disk check fails
// it lets other handlers try to answer the request
// this keeps unknown paths moving and not stuck
// without it failed checks would hang with no reply
          return next();
// [L35] this line closes the second safe block opened above
// it marks the end of the guarded disk check
// code after this runs only for real files inside the base
// a missing close would break the whole file shape
        }
// [L36] this line sets the reply label from the file ending
// it looks up the ending in the list from the top
// unknown endings fall back to plain byte flow
// without it viewers might guess the kind wrong
        res.setHeader("Content-Type", MIME[extname(file).toLowerCase()] || "application/octet-stream");
// [L37] this line streams the file bytes into the reply
// streaming sends big files in small chunks with low load
// it ends the request with the true file content
// without it the file would be checked but never sent
        createReadStream(realFile).pipe(res);
// [L38] this line closes the per request check block
// it ends the small function added to the server chain
// closing here keeps the chain shape correct
// a missing close would break the whole file
      });
// [L39] this line closes the hook that was added at start
// it ends the server setup block for this helper
// closing here keeps the helper object shape correct
// a missing close would break the whole file
    },
// [L40] this line closes the object handed back by the helper
// it ends the group holding name and hook together
// closing here keeps the return shape correct
// a missing close would break the whole file
  };
// [L41] this line closes the helper block opened above
// it marks the end of the file sharing logic
// code after this is back at the top level of the file
// a missing close would break the whole file
}
// [L42] this blank line splits the helper from the final settings
// it marks the end of logic and the start of the export block
// it helps a tired reader see the last part clearly
// it does not change how the file runs at all

// [L43] this line starts the main settings that the tool will read
// it wraps all build and server choices in one object
// keeping them in one place makes review and change easy
// without it the tool would have no settings to load
export default defineConfig({
// [L44] this line lists the two extra steps for the build
// one step handles view files and one serves stored files
// order here sets the order they run in the tool
// without them pages and stored files would not work
  plugins: [solid(), repoServe()],
// [L45] this line starts the group of local server choices
// it holds simple settings like the port number below
// grouping them keeps server tweaks in one neat spot
// without it server choices would have no home
  server: {
// [L46] this line sets the local port number for daily work
// all team members use the same number to avoid mix ups
// a fixed number keeps notes steady over time
// without it each run might pick a new random number
    port: 5173,
// [L47] this line stops the tool from picking another port
// when the set port is busy the run fails fast instead
// failing fast shows clashes right away for a quick fix
// without it a busy port would hide behind a new number
    strictPort: true,
    proxy: {
      "/api": "http://127.0.0.1:3000",
    },
// [L48] this line closes the group of local server choices
// it ends the block that was opened above
// closing here keeps the main settings shape correct
// a missing close would break the whole file
  },
// [L49] this line closes the main settings block and call
// it ends the wrapper started near the end of the file
// closing here gives a full valid settings object
// a missing close would break the whole file
});
