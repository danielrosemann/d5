# [L01] this line brings in a helper for guessing file types
# it looks at a file name and picks a plain type label
# that label tells a reader how to show the file
# without it every file would use a dull backup type
import mimetypes
# [L02] this line brings in basic help from the host setup
# it lets the code read settings from the run place
# here it will later read a port number setting
# without it the code could not see those settings
import os
# [L03] this line brings in help for working with paths
# paths point to folders and files on the drive
# it makes joining and checking paths much safer
# without it path work would be done by hand
import pathlib
# [L04] this line brings in help for copying file data
# it can move bytes from one place to another fast
# here it will send file bytes to the reader
# without it the code would copy by hand in a loop
import shutil
# [L05] this line brings in base tools for answering asks
# one tool knows how to handle a single network ask
# the other tool can handle many asks at the same time
# without them the code would build all of that by hand
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
# [L06] this line brings in help for cleaning address text
# one part splits an address into its simple pieces
# the other part turns coded marks back into plain marks
# without it odd marks in names would break the lookup
from urllib.parse import unquote, urlsplit
# [L07] this blank line adds space after the top imports
# it keeps the import block apart from what comes next
# the gap makes the file easier to scan by eye
# it does not change how the code runs at all

# [L08] this line finds the folder that holds this file
# it starts from this file spot and moves up one step
# that folder is used as the base for later lookups
# without it later paths would have no firm start
HERE = pathlib.Path(__file__).resolve().parent
# [L09] this line builds the path to the main build folder
# it adds a fixed folder name to the base folder
# that folder holds the normal files to share
# without it the code would repeat this join each time
DIST = HERE / "dist"
# [L10] this line builds the path to the extra files folder
# it adds a fixed folder name to the base folder
# that folder holds a second set of files to share
# without it the code would repeat this join each time
SEGMENTS = HERE / "segments"
# [L11] this blank line adds space after the path values
# it keeps the path block apart from what comes next
# the gap makes the file easier to scan by eye
# it does not change how the code runs at all

# [L12] this blank line adds more space before the next block
# two blank lines mark a big break between ideas
# it tells the eye a new main idea starts next
# it does not change how the code runs at all

# [L13] this line starts a group that answers network asks
# it builds on top of the base ask handling tools
# all the steps below belong to this one group
# without it there would be no place to keep the steps
class D5Handler(BaseHTTPRequestHandler):
# [L14] this line sets a short version text for answers
# the text is sent back with each network answer
# it lets a reader know which code answered the ask
# changing it does not change what files are sent
    server_version = "d5"
# [L15] this blank line adds space inside the answer group
# it keeps the version line apart from the next step
# the gap makes each small step easier to find
# it does not change how the code runs at all

# [L16] this line starts a step that would write logs
# it takes in any notes about an ask and its answer
# the name matches what the base tools expect to call
# without this shape the base tools could not find it
    def log_message(self, *args):
# [L17] this line does nothing on purpose
# it leaves the logging step empty and quiet
# that keeps the run output clean and short
# without it the step would need some other action
        pass
# [L18] this blank line adds space after the quiet step
# it keeps that small step apart from the next step
# the gap makes each step easier to scan by eye
# it does not change how the code runs at all

# [L19] this line starts a step for a normal read ask
# it runs each time a reader asks for a file
# it hands the work to the shared serve step below
# without it normal read asks would have no answer
    def do_GET(self):
# [L20] this line asks the shared step to send a file
# it says this is not a header only ask
# so the full file bytes will be sent back
# without it normal asks would never reach the shared step
        self.serve(False)
# [L21] this blank line adds space between the two ask steps
# it keeps the read step apart from the header only step
# the gap makes the pair easier to read as a pair
# it does not change how the code runs at all

# [L22] this line starts a step for a header only ask
# it runs when a reader wants facts without the file
# it hands the work to the same shared serve step
# without it header only asks would have no answer
    def do_HEAD(self):
# [L23] this line asks the shared step to send facts only
# it says this is a header only ask
# so headers go back but file bytes are held back
# without it header asks would wrongly send full files
        self.serve(True)
# [L24] this blank line adds space after the ask steps
# it keeps those short steps apart from the next step
# the gap marks the end of the small ask pair
# it does not change how the code runs at all

# [L25] this line starts a step for a missing file answer
# it runs when no file can be found or safely used
# it keeps all missing cases in one shared place
# without it each missing spot would repeat the same lines
    def send_missing(self):
# [L26] this line starts the missing file answer
# it tells the reader that nothing was found
# that clear signal stops the reader from waiting
# without it the reader would get a dull okay answer
        self.send_response(404)
# [L27] this line adds a safety header to the missing answer
# it tells the reader not to guess the file type
# that blocks a common trick that fools readers
# without it missing answers would be less safe
        self.send_header("X-Content-Type-Options", "nosniff")
# [L28] this line ends the header block for the missing answer
# no more header lines can be added after this point
# it marks the close of the short missing answer
# without it the reader would keep waiting for more
        self.end_headers()
# [L29] this blank line adds space after the missing step
# it keeps that step apart from the main serve step
# the gap marks a move to the longer main logic
# it does not change how the code runs at all

# [L30] this line starts the main shared serving step
# it takes a flag that says if headers alone are wanted
# both read and header asks flow through this one spot
# without it each ask type would need its own copy
    def serve(self, head_only):
# [L31] this line cleans the address text from the ask
# it drops extra address bits and keeps only the path
# it also turns coded marks back into plain marks
# without it odd paths would miss or break safety checks
        raw = unquote(urlsplit(self.path).path)
# [L32] this line checks if the ask is for extra files
# it looks at the start of the cleaned path text
# a match means the second folder should be used
# without it all asks would fall into the main folder
        if raw.startswith("/segments/"):
# [L33] this line picks the extra folder as the base
# it runs only when the extra path was matched
# that base will fence in all later file lookups
# without it extra asks would read from the wrong place
            base = SEGMENTS
# [L34] this line builds the wanted file path in extra space
# it drops the extra prefix and keeps the rest of the path
# the rest is joined onto the extra base folder
# without it the code would not know which file was meant
            target = SEGMENTS / raw[len("/segments/"):]
# [L35] this line starts the other case for normal files
# it runs when the path was not for extra files
# everything under it deals with the main folder
# without it there would be no path for normal asks
        else:
# [L36] this line picks the main folder as the base
# it runs for all normal file asks
# that base will fence in all later file lookups
# without it normal asks would have no fence
            base = DIST
# [L37] this line builds the wanted file path in main space
# it drops the front slashes from the cleaned path
# an empty path falls back to the normal start file
# without it empty asks would point at a folder, not a file
            target = DIST / (raw.lstrip("/") or "index.html")
# [L38] this line starts a safe block for path checks
# steps inside may fail on odd drive errors
# the block lets the code answer missing on failure
# without it a bad path could crash the whole server
        try:
# [L39] this line turns the wanted path into a full path
# it clears dots and links into one clean firm spot
# that firm spot can then be checked for safety
# without it safety checks could be fooled by tricks
            resolved = target.resolve()
# [L40] this line turns the base folder into a full path
# it gives a firm fence line for the safety check
# both paths are now in the same clean form
# without it the check would compare mixed forms
            anchored = base.resolve()
# [L41] this line catches a low level path failure
# it runs if turning paths into full paths fails
# it keeps the failure from breaking the whole run
# without it a bad path would stop the answer step
        except OSError:
# [L42] this line answers missing when paths cannot resolve
# it stops the serve step right here
# the reader gets a clear not found answer
# without it the step would fall through to unsafe work
            return self.send_missing()
# [L43] this line checks that the file stays in the base
# it allows the base itself or a file under the base
# anything else means the path tried to escape the fence
# without it a tricky path could read outside files
        if resolved != anchored and anchored not in resolved.parents:
# [L44] this line answers missing when the path escapes
# it stops the serve step right here
# the reader gets a clear not found answer
# without it outside files could be sent back
            return self.send_missing()
# [L45] this line checks if the wanted spot is a folder
# folders cannot be sent back as files
# a folder ask needs one more step to pick a file
# without it folder asks would wrongly read as missing
        if resolved.is_dir():
# [L46] this line points a folder ask at its start file
# it joins the normal start file name onto the folder
# that gives readers a useful landing file per folder
# without it every folder ask would end as missing
            resolved = (resolved / "index.html").resolve()
            if resolved != anchored and anchored not in resolved.parents:
                return self.send_missing()
# [L47] this line checks that the final spot is a real file
# it guards the reading step just below
# if the spot is not a file there is nothing to send
# without it the code might try to open a bad spot
        if not resolved.is_file():
# [L48] this line answers missing when no file is there
# it stops the serve step right here
# the reader gets a clear not found answer
# without it the step would try to read a bad spot
            return self.send_missing()
# [L49] this line starts a safe block for reading file facts
# steps inside may fail if the file goes away fast
# the block lets the code answer missing on failure
# without it a quick change could crash the answer
        try:
# [L50] this line reads how many bytes the file holds
# that count is needed for the length header below
# it also proves the file can still be reached
# without it the reader would not know when to stop
            size = resolved.stat().st_size
# [L51] this line catches a low level file facts failure
# it runs if the size read fails for any reason
# it keeps the failure from breaking the whole run
# without it a lost file would stop the answer step
        except OSError:
# [L52] this line answers missing when file facts cannot load
# it stops the serve step right here
# the reader gets a clear not found answer
# without it the step would use a bad size value
            return self.send_missing()
# [L53] this line finds the file spot short of the base
# it shows where the file sits inside the base folder
# that short form is used to spot cacheable files
# without it the cache choice below would have no input
        relative = resolved.relative_to(anchored)
# [L54] this line spots files that can be cached for long
# it checks for main folder files in a fixed inner folder
# those files carry a built name that changes on update
# without it all files would share one dull cache rule
        fingerprinted = base == DIST and len(relative.parts) > 1 and relative.parts[0] == "assets"
# [L55] this line guesses the file type from its name
# it keeps the guessed label and drops the extra part
# that label tells the reader how to show the bytes
# without it every file would use a dull backup type
        mime, _ = mimetypes.guess_type(str(resolved))
# [L56] this line starts the okay answer for a found file
# it tells the reader the ask worked well
# headers and then file bytes will follow this line
# without it the reader would not know the ask worked
        self.send_response(200)
# [L57] this line adds the file type header to the answer
# it uses the guessed label when one was found
# it falls back to a dull backup type when unsure
# without it the reader might show the file wrong
        self.send_header("Content-Type", mime or "application/octet-stream")
# [L58] this line adds the file length header to the answer
# it turns the earlier byte count into plain text
# that count lets the reader know when the file ends
# without it the reader would have to guess the end
        self.send_header("Content-Length", str(size))
# [L59] this line checks the long cache flag from above
# it picks which cache rule fits this file
# built inner files take the long cache path
# without it all files would share one dull cache rule
        if fingerprinted:
# [L60] this line adds a long cache rule for built files
# it lets readers keep the copy for a full year
# it marks the copy as safe to reuse without rechecks
# without it built files would be fetched far too often
            self.send_header("Cache-Control", "public, max-age=31536000, immutable")
# [L61] this line starts the other case for normal files
# it runs when the file is not marked for long cache
# everything under it sets a careful no keep rule
# without it there would be no rule for normal files
        else:
# [L62] this line adds a strict no keep rule for normal files
# it tells the reader not to save this copy at all
# that keeps fast changing files always fresh
# without it readers might show an old saved copy
            self.send_header("Cache-Control", "no-store")
# [L63] this line adds a safety header to the file answer
# it tells the reader not to guess the file type
# that blocks a common trick that fools readers
# without it file answers would be less safe
        self.send_header("X-Content-Type-Options", "nosniff")
# [L64] this line ends the header block for the file answer
# no more header lines can be added after this point
# what follows is either nothing or raw file bytes
# without it the reader would keep waiting for more
        self.end_headers()
# [L65] this line checks the header only flag from the start
# it decides if file bytes should be held back
# a true flag means headers alone are enough
# without it header asks would wrongly send full files
        if head_only:
# [L66] this line stops here for header only asks
# headers have already been sent back above
# no file bytes are sent in this case
# without it header asks would fall into the copy step
            return
# [L67] this line opens the file for safe byte reading
# it asks for raw bytes, not plain text
# the open file is closed on its own after the block
# without it bytes could leak or stay locked
        with resolved.open("rb") as source:
# [L68] this line copies file bytes to the answer stream
# it moves data in fixed size blocks for speed
# that keeps big files from filling up memory at once
# without it the file bytes would never reach the reader
            shutil.copyfileobj(source, self.wfile, 65536)
# [L69] this blank line adds space after the serve group
# it keeps the long serve block apart from what comes next
# the gap marks the end of the group body
# it does not change how the code runs at all

# [L70] this blank line adds more space before the run block
# two blank lines mark a big break between ideas
# it tells the eye a new main idea starts next
# it does not change how the code runs at all

# [L71] this line checks if the file runs on its own
# it is true when the file is the starting point
# it stays false when the file is brought in elsewhere
# without it bringing in the file would start the server
if __name__ == "__main__":
# [L72] this line picks which door number to listen on
# it reads the host given setting for the door number
# a fixed backup number is used when none is given
# without it the code would not know where to listen
    port = int(os.environ.get("PORT", "3000"))
# [L73] this line prints a short note about the start
# it shows the door number in the note text
# that note helps a watcher confirm the start worked
# without it the start would be silent and less clear
    print("d5 serving on port " + str(port))
# [L74] this line starts the endless answer loop
# it listens on all local addresses at the picked number
# it hands each new ask to the answer group above
# without it the code would set up but never answer
    ThreadingHTTPServer(("0.0.0.0", port), D5Handler).serve_forever()
