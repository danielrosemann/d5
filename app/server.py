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
from urllib.parse import parse_qs, unquote, urlsplit
import base64
import hashlib
import hmac
import json
import re
import secrets
import sqlite3
import ssl
import threading
import time
from contextlib import closing
from datetime import datetime, timezone
from queue import Empty, Full, Queue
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

DB_PATH = pathlib.Path(os.environ.get("D5_DB") or (HERE / "data" / "d5.db"))
DB_LOCK = threading.Lock()
SUBSCRIBERS = set()
SUBSCRIBERS_LOCK = threading.Lock()
PBKDF2_ITERATIONS = 210000
SESSION_TTL = 2592000
MAX_BODY = 65536
HANDLE_RE = re.compile(r"[A-Za-z0-9_]+")
COLOR_RE = re.compile(r"#[0-9a-fA-F]{6}")
DEFAULT_COLORS = (
    "#4f8ef7", "#e86a92", "#46b389", "#f0a84b",
    "#9b72e8", "#e05c5c", "#3cb8c2", "#c98b45",
)
POST_SELECT = """SELECT p.id, u.name AS author, u.handle, p.text, p.created_at,
    (SELECT COUNT(*) FROM post_likes l WHERE l.post_id = p.id) AS likes,
    p.reposts, p.replies, p.views
    FROM posts p JOIN users u ON u.id = p.author_id"""


class ApiError(Exception):
    def __init__(self, status, message):
        super().__init__(message)
        self.status = status
        self.message = message


def connect_db():
    connection = sqlite3.connect(str(DB_PATH), timeout=30)
    connection.row_factory = sqlite3.Row
    connection.execute("PRAGMA foreign_keys = ON")
    return connection


def init_db():
    DB_PATH.parent.mkdir(parents=True, exist_ok=True)
    with DB_LOCK:
        with closing(connect_db()) as connection:
            connection.execute("PRAGMA journal_mode = WAL")
            with connection:
                connection.execute("""CREATE TABLE IF NOT EXISTS users (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    name TEXT NOT NULL UNIQUE COLLATE NOCASE,
                    password_hash TEXT NOT NULL,
                    password_salt TEXT NOT NULL,
                    handle TEXT NOT NULL UNIQUE COLLATE NOCASE,
                    color TEXT NOT NULL,
                    created_at TEXT NOT NULL
                )""")
                connection.execute("""CREATE TABLE IF NOT EXISTS sessions (
                    token TEXT PRIMARY KEY,
                    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
                    created_at INTEGER NOT NULL,
                    expires_at INTEGER NOT NULL
                )""")
                connection.execute("CREATE INDEX IF NOT EXISTS idx_sessions_expires ON sessions(expires_at)")
                connection.execute("""CREATE TABLE IF NOT EXISTS follows (
                    follower_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
                    followed_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
                    created_at INTEGER NOT NULL,
                    PRIMARY KEY (follower_id, followed_id)
                )""")
                connection.execute("CREATE INDEX IF NOT EXISTS idx_follows_followed ON follows(followed_id)")
                connection.execute("""CREATE TABLE IF NOT EXISTS posts (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    author_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
                    text TEXT NOT NULL,
                    created_at TEXT NOT NULL,
                    reposts INTEGER NOT NULL DEFAULT 0,
                    replies INTEGER NOT NULL DEFAULT 0,
                    views INTEGER NOT NULL DEFAULT 0
                )""")
                connection.execute("""CREATE TABLE IF NOT EXISTS post_likes (
                    post_id INTEGER NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
                    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
                    created_at INTEGER NOT NULL,
                    PRIMARY KEY (post_id, user_id)
                )""")
                connection.execute("""CREATE TABLE IF NOT EXISTS events (
                    seq INTEGER PRIMARY KEY AUTOINCREMENT,
                    id TEXT NOT NULL,
                    type TEXT NOT NULL,
                    source TEXT NOT NULL,
                    payload TEXT NOT NULL,
                    ts INTEGER NOT NULL,
                    actor TEXT NOT NULL
                )""")


def now_iso():
    return datetime.now(timezone.utc).isoformat(timespec="milliseconds").replace("+00:00", "Z")


def now_ms():
    return int(time.time() * 1000)


def hash_password(password, salt):
    return hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt, PBKDF2_ITERATIONS)


def valid_name(value):
    if not isinstance(value, str):
        return None
    name = value.strip()
    if len(name) < 2 or len(name) > 24:
        return None
    if any(ord(ch) < 32 or 127 <= ord(ch) <= 159 for ch in name):
        return None
    return name


def valid_password(value):
    if not isinstance(value, str):
        return None
    if len(value) < 6 or len(value) > 200:
        return None
    return value


def valid_handle(value):
    if not isinstance(value, str):
        return None
    handle = value.strip().lstrip("@")
    if len(handle) < 1 or len(handle) > 20:
        return None
    if not HANDLE_RE.fullmatch(handle):
        return None
    return handle


def valid_text(value):
    if not isinstance(value, str):
        return None
    text = value.strip()
    if len(text) < 1 or len(text) > 500:
        return None
    return text


def valid_color(value):
    if not isinstance(value, str):
        return None
    if not COLOR_RE.fullmatch(value):
        return None
    return value.lower()


def parse_id(value):
    if isinstance(value, bool):
        return None
    if isinstance(value, int):
        return value if value > 0 else None
    if isinstance(value, str) and value.isdigit():
        parsed = int(value)
        return parsed if parsed > 0 else None
    return None


def parse_limit(value, default, maximum):
    if value is None:
        return default
    try:
        parsed = int(value)
    except (TypeError, ValueError):
        return None
    if parsed < 1:
        return None
    return min(parsed, maximum)


def parse_since(value):
    if value is None:
        return 0
    try:
        parsed = int(value)
    except (TypeError, ValueError):
        return None
    return parsed if parsed >= 0 else None


def default_color(name):
    digest = hashlib.sha256(name.lower().encode("utf-8")).digest()
    return DEFAULT_COLORS[digest[0] % len(DEFAULT_COLORS)]


def default_handle(connection, name):
    base = re.sub(r"[^A-Za-z0-9_]", "", name.lower()).lstrip("@")[:20] or "user"
    candidate = base
    suffix = 1
    while connection.execute("SELECT 1 FROM users WHERE handle = ?", (candidate,)).fetchone():
        tail = str(suffix)
        candidate = base[:20 - len(tail)] + tail
        suffix += 1
    return candidate


def user_json(row):
    return {"id": row["id"], "name": row["name"], "handle": row["handle"], "color": row["color"]}


def post_json(row):
    return {
        "id": str(row["id"]),
        "author": row["author"],
        "handle": row["handle"],
        "text": row["text"],
        "createdAt": row["created_at"],
        "likes": row["likes"],
        "reposts": row["reposts"],
        "replies": row["replies"],
        "views": row["views"],
    }


def post_by_id(connection, post_id):
    row = connection.execute(POST_SELECT + " WHERE p.id = ?", (post_id,)).fetchone()
    return post_json(row) if row is not None else None


def fetch_following(connection, user_id):
    rows = connection.execute(
        "SELECT u.name FROM follows f JOIN users u ON u.id = f.followed_id "
        "WHERE f.follower_id = ? ORDER BY u.name",
        (user_id,),
    ).fetchall()
    return [row["name"] for row in rows]


def insert_event(connection, event_id, event_type, source, payload, actor, ts=None):
    if ts is None:
        ts = now_ms()
    connection.execute(
        "INSERT INTO events (id, type, source, payload, ts, actor) VALUES (?, ?, ?, ?, ?, ?)",
        (event_id, event_type, source, json.dumps(payload, separators=(",", ":")), ts, actor),
    )


def purge_expired_sessions(connection, now):
    connection.execute("DELETE FROM sessions WHERE expires_at <= ?", (now,))


def create_session(connection, user_id):
    now = int(time.time())
    token = base64.urlsafe_b64encode(secrets.token_bytes(32)).decode("ascii").rstrip("=")
    purge_expired_sessions(connection, now)
    connection.execute(
        "INSERT INTO sessions (token, user_id, created_at, expires_at) VALUES (?, ?, ?, ?)",
        (token, user_id, now, now + SESSION_TTL),
    )
    return token


def broadcast(*kinds):
    with SUBSCRIBERS_LOCK:
        queues = list(SUBSCRIBERS)
    for kind in kinds:
        message = 'event: change\ndata: ' + json.dumps({"kind": kind}, separators=(",", ":")) + "\n\n"
        for queue in queues:
            try:
                queue.put_nowait(message)
            except Full:
                try:
                    queue.get_nowait()
                except Empty:
                    pass
                try:
                    queue.put_nowait(message)
                except Full:
                    pass


init_db()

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
        if self.is_api():
            return self.handle_api("GET")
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
        if self.is_api():
            return self.handle_api("HEAD")
# [L23] this line asks the shared step to send facts only
# it says this is a header only ask
# so headers go back but file bytes are held back
# without it header asks would wrongly send full files
        self.serve(True)

    def do_POST(self):
        if self.is_api():
            return self.handle_api("POST")
        return self.send_error(501, "Unsupported method (%r)" % self.command)

    def do_PUT(self):
        if self.is_api():
            return self.handle_api("PUT")
        return self.send_error(501, "Unsupported method (%r)" % self.command)

    def do_DELETE(self):
        if self.is_api():
            return self.handle_api("DELETE")
        return self.send_error(501, "Unsupported method (%r)" % self.command)

    def send_error(self, code, message=None, explain=None):
        if code == 501 and self.is_api():
            return self.send_api_json(405, {"error": "method not allowed"})
        return super().send_error(code, message, explain)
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

    GET_ROUTES = frozenset({
        "/api/health", "/api/me", "/api/social", "/api/feed",
        "/api/events", "/api/stream",
    })
    POST_ROUTES = frozenset({
        "/api/auth/register", "/api/auth/login", "/api/auth/logout",
        "/api/follow", "/api/posts", "/api/posts/like",
        "/api/posts/delete", "/api/events",
    })
    PUT_ROUTES = frozenset({"/api/profile"})
    DELETE_ROUTES = frozenset({"/api/follow"})
    ALL_ROUTES = GET_ROUTES | POST_ROUTES | PUT_ROUTES | DELETE_ROUTES

    def is_api(self):
        raw = unquote(urlsplit(getattr(self, "path", "")).path)
        return raw == "/api" or raw.startswith("/api/")

    def send_api_json(self, status, data, extra_headers=None, head_only=False):
        body = json.dumps(data, separators=(",", ":")).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        if extra_headers:
            for key, value in extra_headers:
                self.send_header(key, value)
        self.end_headers()
        if not head_only:
            self.wfile.write(body)

    def read_json_body(self):
        try:
            length = int(self.headers.get("Content-Length", "0"))
        except ValueError:
            raise ApiError(400, "invalid content length")
        if length < 0 or length > MAX_BODY:
            raise ApiError(400, "request body too large")
        raw = self.rfile.read(length)
        try:
            data = json.loads(raw.decode("utf-8"))
        except (UnicodeDecodeError, ValueError):
            raise ApiError(400, "invalid json")
        if not isinstance(data, dict):
            raise ApiError(400, "expected a json object")
        return data

    def session_token(self):
        header = self.headers.get("Cookie", "")
        for part in header.split(";"):
            name, sep, value = part.strip().partition("=")
            if sep and name == "d5_session":
                return value.strip().strip('"')
        return ""

    def is_https(self):
        forwarded = self.headers.get("X-Forwarded-Proto", "")
        if forwarded.split(",")[0].strip().lower() == "https":
            return True
        return isinstance(self.connection, ssl.SSLSocket)

    def session_cookie(self, token, max_age):
        value = "d5_session=" + token + "; HttpOnly; SameSite=Lax; Path=/; Max-Age=" + str(max_age)
        if self.is_https():
            value += "; Secure"
        return value

    def current_user(self, connection):
        token = self.session_token()
        if not token:
            return None
        now = int(time.time())
        row = connection.execute(
            "SELECT u.id, u.name, u.handle, u.color FROM sessions s "
            "JOIN users u ON u.id = s.user_id WHERE s.token = ? AND s.expires_at > ?",
            (token, now),
        ).fetchone()
        if row is None:
            connection.execute("DELETE FROM sessions WHERE token = ?", (token,))
            purge_expired_sessions(connection, now)
            return None
        return row

    def has_session(self):
        with DB_LOCK, closing(connect_db()) as connection:
            with connection:
                return self.current_user(connection) is not None

    def require_user(self, connection):
        user = self.current_user(connection)
        if user is None:
            raise ApiError(401, "authentication required")
        return user

    def check_route(self, path, routes):
        if path not in routes:
            status = 405 if path in self.ALL_ROUTES else 404
            raise ApiError(status, "method not allowed" if status == 405 else "not found")

    def handle_api(self, method):
        split = urlsplit(self.path)
        path = unquote(split.path)
        head_only = method == "HEAD"
        if head_only:
            method = "GET"
        query = parse_qs(split.query, keep_blank_values=True)
        if method == "GET" and path == "/api/stream" and not head_only:
            return self.serve_stream()
        try:
            if method == "GET":
                self.check_route(path, self.GET_ROUTES)
                return self.api_get(path, query, head_only)
            if method == "POST":
                self.check_route(path, self.POST_ROUTES)
                return self.api_post(path)
            if method == "PUT":
                self.check_route(path, self.PUT_ROUTES)
                return self.api_put(path)
            if method == "DELETE":
                self.check_route(path, self.DELETE_ROUTES)
                return self.api_delete(path, query)
            raise ApiError(405, "method not allowed")
        except ApiError as err:
            self.send_api_json(err.status, {"error": err.message}, head_only=head_only)
        except (sqlite3.Error, OSError):
            self.send_api_json(500, {"error": "server error"}, head_only=head_only)

    def api_get(self, path, query, head_only):
        if path == "/api/health":
            return self.send_api_json(200, {"ok": True, "service": "d5", "db": "sqlite"}, head_only=head_only)
        if path == "/api/me":
            with DB_LOCK, closing(connect_db()) as connection:
                with connection:
                    user = self.current_user(connection)
            return self.send_api_json(200, {"user": user_json(user) if user is not None else None},
                                      head_only=head_only)
        if path == "/api/social":
            with DB_LOCK, closing(connect_db()) as connection:
                with connection:
                    user = self.current_user(connection)
                    following = []
                    followers = []
                    if user is not None:
                        following = fetch_following(connection, user["id"])
                        rows = connection.execute(
                            "SELECT u.name FROM follows f JOIN users u ON u.id = f.follower_id "
                            "WHERE f.followed_id = ? ORDER BY u.name",
                            (user["id"],),
                        ).fetchall()
                        followers = [row["name"] for row in rows]
            return self.send_api_json(200, {"following": following, "followers": followers},
                                      head_only=head_only)
        if path == "/api/feed":
            return self.api_feed(query, head_only)
        if path == "/api/events":
            return self.api_events(query, head_only)

    def api_feed(self, query, head_only):
        scope = query.get("scope", ["all"])[0]
        if scope not in ("all", "following"):
            raise ApiError(400, "invalid scope")
        limit = parse_limit(query.get("limit", [None])[0], 50, 100)
        if limit is None:
            raise ApiError(400, "invalid limit")
        with DB_LOCK, closing(connect_db()) as connection:
            with connection:
                user = self.current_user(connection)
                if scope == "following" and user is not None:
                    rows = connection.execute(
                        POST_SELECT + " WHERE p.author_id IN "
                        "(SELECT followed_id FROM follows WHERE follower_id = ?) "
                        "ORDER BY p.id DESC LIMIT ?",
                        (user["id"], limit),
                    ).fetchall()
                else:
                    rows = connection.execute(
                        POST_SELECT + " ORDER BY p.id DESC LIMIT ?",
                        (limit,),
                    ).fetchall()
        return self.send_api_json(200, {"posts": [post_json(row) for row in rows]}, head_only=head_only)

    def api_events(self, query, head_only):
        since = parse_since(query.get("since", [None])[0])
        limit = parse_limit(query.get("limit", ["200"])[0], 200, 1000)
        if since is None or limit is None:
            raise ApiError(400, "invalid since or limit")
        with DB_LOCK, closing(connect_db()) as connection:
            rows = connection.execute(
                "SELECT seq, id, type, source, payload, ts, actor FROM events "
                "WHERE seq > ? ORDER BY seq ASC LIMIT ?",
                (since, limit),
            ).fetchall()
        events = [
            {
                "seq": row["seq"],
                "id": row["id"],
                "type": row["type"],
                "source": row["source"],
                "payload": json.loads(row["payload"]),
                "ts": row["ts"],
                "actor": row["actor"],
            }
            for row in rows
        ]
        return self.send_api_json(200, {"events": events}, head_only=head_only)

    def api_post(self, path):
        if path == "/api/auth/register":
            return self.api_register()
        if path == "/api/auth/login":
            return self.api_login()
        if path == "/api/auth/logout":
            return self.api_logout()
        if path == "/api/follow":
            return self.api_follow_add()
        if path == "/api/posts":
            return self.api_create_post()
        if path == "/api/posts/like":
            return self.api_like_post()
        if path == "/api/posts/delete":
            return self.api_delete_post()
        if path == "/api/events":
            return self.api_create_event()

    def api_register(self):
        body = self.read_json_body()
        name = valid_name(body.get("name"))
        password = valid_password(body.get("password"))
        if name is None:
            raise ApiError(400, "invalid name")
        if password is None:
            raise ApiError(400, "invalid password")
        handle = None
        if "handle" in body and body["handle"] is not None:
            handle = valid_handle(body["handle"])
            if handle is None:
                raise ApiError(400, "invalid handle")
        color = None
        if "color" in body and body["color"] is not None:
            color = valid_color(body["color"])
            if color is None:
                raise ApiError(400, "invalid color")
        with DB_LOCK, closing(connect_db()) as connection:
            with connection:
                if connection.execute("SELECT 1 FROM users WHERE name = ?", (name,)).fetchone():
                    raise ApiError(409, "name already taken")
                if handle is None:
                    handle = default_handle(connection, name)
                elif connection.execute("SELECT 1 FROM users WHERE handle = ?", (handle,)).fetchone():
                    raise ApiError(409, "handle already taken")
                salt = secrets.token_bytes(16)
                digest = hash_password(password, salt)
                color = color or default_color(name)
                cursor = connection.execute(
                    "INSERT INTO users (name, password_hash, password_salt, handle, color, created_at) "
                    "VALUES (?, ?, ?, ?, ?, ?)",
                    (name, digest.hex(), salt.hex(), handle, color, now_iso()),
                )
                user_id = cursor.lastrowid
                token = create_session(connection, user_id)
                insert_event(
                    connection,
                    "register-" + str(now_ms()) + "-" + secrets.token_hex(4),
                    "user_registered",
                    "auth",
                    {"name": name, "handle": handle},
                    name,
                )
                user = {"id": user_id, "name": name, "handle": handle, "color": color}
        broadcast("social", "events")
        return self.send_api_json(
            201,
            {"user": user},
            [("Set-Cookie", self.session_cookie(token, SESSION_TTL))],
        )

    def api_login(self):
        body = self.read_json_body()
        name = valid_name(body.get("name"))
        password = valid_password(body.get("password"))
        if name is None:
            raise ApiError(400, "invalid name")
        if password is None:
            raise ApiError(400, "invalid password")
        with DB_LOCK, closing(connect_db()) as connection:
            with connection:
                row = connection.execute(
                    "SELECT id, name, handle, color, password_hash, password_salt "
                    "FROM users WHERE name = ?",
                    (name,),
                ).fetchone()
                if row is None:
                    raise ApiError(401, "invalid credentials")
                salt = bytes.fromhex(row["password_salt"])
                stored = bytes.fromhex(row["password_hash"])
                if not hmac.compare_digest(stored, hash_password(password, salt)):
                    raise ApiError(401, "invalid credentials")
                token = create_session(connection, row["id"])
                insert_event(
                    connection,
                    "login-" + str(now_ms()) + "-" + secrets.token_hex(4),
                    "user_login",
                    "auth",
                    {"name": row["name"]},
                    row["name"],
                )
                user = user_json(row)
        broadcast("events")
        return self.send_api_json(
            200,
            {"user": user},
            [("Set-Cookie", self.session_cookie(token, SESSION_TTL))],
        )

    def api_logout(self):
        token = self.session_token()
        if token:
            with DB_LOCK, closing(connect_db()) as connection:
                with connection:
                    connection.execute("DELETE FROM sessions WHERE token = ?", (token,))
        return self.send_api_json(
            200,
            {"ok": True},
            [("Set-Cookie", self.session_cookie("", 0))],
        )

    def api_put(self, path):
        self.check_route(path, self.PUT_ROUTES)
        return self.api_profile()

    def api_profile(self):
        if not self.has_session():
            raise ApiError(401, "authentication required")
        body = self.read_json_body()
        with DB_LOCK, closing(connect_db()) as connection:
            with connection:
                user = self.require_user(connection)
                updates = {}
                if "name" in body:
                    name = valid_name(body["name"])
                    if name is None:
                        raise ApiError(400, "invalid name")
                    if connection.execute(
                        "SELECT 1 FROM users WHERE name = ? AND id != ?",
                        (name, user["id"]),
                    ).fetchone():
                        raise ApiError(409, "name already taken")
                    updates["name"] = name
                if "handle" in body:
                    handle = valid_handle(body["handle"])
                    if handle is None:
                        raise ApiError(400, "invalid handle")
                    if connection.execute(
                        "SELECT 1 FROM users WHERE handle = ? AND id != ?",
                        (handle, user["id"]),
                    ).fetchone():
                        raise ApiError(409, "handle already taken")
                    updates["handle"] = handle
                if "color" in body:
                    color = valid_color(body["color"])
                    if color is None:
                        raise ApiError(400, "invalid color")
                    updates["color"] = color
                if updates:
                    assignments = ", ".join(key + " = ?" for key in updates)
                    values = list(updates.values()) + [user["id"]]
                    connection.execute("UPDATE users SET " + assignments + " WHERE id = ?", values)
                    current = connection.execute(
                        "SELECT id, name, handle, color FROM users WHERE id = ?",
                        (user["id"],),
                    ).fetchone()
                    insert_event(
                        connection,
                        "profile-" + str(now_ms()) + "-" + secrets.token_hex(4),
                        "profile_updated",
                        "profile",
                        {"name": current["name"], "handle": current["handle"], "color": current["color"]},
                        current["name"],
                    )
                else:
                    current = user
        if updates:
            broadcast("social", "events")
        return self.send_api_json(200, {"user": user_json(current)})

    def api_delete(self, path, query):
        self.check_route(path, self.DELETE_ROUTES)
        return self.api_follow_remove(query)

    def api_follow_add(self):
        if not self.has_session():
            raise ApiError(401, "authentication required")
        body = self.read_json_body()
        target_name = valid_name(body.get("name"))
        if target_name is None:
            raise ApiError(400, "invalid name")
        with DB_LOCK, closing(connect_db()) as connection:
            with connection:
                user = self.require_user(connection)
                if target_name.lower() == user["name"].lower():
                    raise ApiError(400, "cannot follow yourself")
                target = connection.execute(
                    "SELECT id, name FROM users WHERE name = ?", (target_name,)
                ).fetchone()
                if target is None:
                    raise ApiError(404, "user not found")
                cursor = connection.execute(
                    "INSERT OR IGNORE INTO follows (follower_id, followed_id, created_at) VALUES (?, ?, ?)",
                    (user["id"], target["id"], now_ms()),
                )
                inserted = cursor.rowcount > 0
                if inserted:
                    insert_event(
                        connection,
                        "follow-" + str(now_ms()) + "-" + secrets.token_hex(4),
                        "follow_added",
                        "social",
                        {"name": target["name"]},
                        user["name"],
                    )
                following = fetch_following(connection, user["id"])
        if inserted:
            broadcast("social", "events")
        return self.send_api_json(200, {"ok": True, "following": following})

    def api_follow_remove(self, query):
        if not self.has_session():
            raise ApiError(401, "authentication required")
        if "name" in query:
            target_name = valid_name(query["name"][0])
        else:
            body = self.read_json_body()
            target_name = valid_name(body.get("name"))
        if target_name is None:
            raise ApiError(400, "invalid name")
        with DB_LOCK, closing(connect_db()) as connection:
            with connection:
                user = self.require_user(connection)
                target = connection.execute(
                    "SELECT id, name FROM users WHERE name = ?", (target_name,)
                ).fetchone()
                if target is None:
                    raise ApiError(404, "user not found")
                cursor = connection.execute(
                    "DELETE FROM follows WHERE follower_id = ? AND followed_id = ?",
                    (user["id"], target["id"]),
                )
                deleted = cursor.rowcount > 0
                if deleted:
                    insert_event(
                        connection,
                        "unfollow-" + str(now_ms()) + "-" + secrets.token_hex(4),
                        "follow_removed",
                        "social",
                        {"name": target["name"]},
                        user["name"],
                    )
                following = fetch_following(connection, user["id"])
        if deleted:
            broadcast("social", "events")
        return self.send_api_json(200, {"ok": True, "following": following})

    def api_create_post(self):
        if not self.has_session():
            raise ApiError(401, "authentication required")
        body = self.read_json_body()
        text = valid_text(body.get("text"))
        if text is None:
            raise ApiError(400, "invalid text")
        with DB_LOCK, closing(connect_db()) as connection:
            with connection:
                user = self.require_user(connection)
                cursor = connection.execute(
                    "INSERT INTO posts (author_id, text, created_at, reposts, replies, views) "
                    "VALUES (?, ?, ?, 0, 0, 0)",
                    (user["id"], text, now_iso()),
                )
                post_id = cursor.lastrowid
                insert_event(
                    connection,
                    "post-" + str(post_id),
                    "feed_post",
                    "feed",
                    {"id": str(post_id), "text": text[:80], "author": user["name"]},
                    user["name"],
                )
                post = post_by_id(connection, post_id)
        broadcast("feed", "events")
        return self.send_api_json(201, {"post": post})

    def api_like_post(self):
        if not self.has_session():
            raise ApiError(401, "authentication required")
        body = self.read_json_body()
        post_id = parse_id(body.get("id"))
        if post_id is None:
            raise ApiError(400, "invalid id")
        with DB_LOCK, closing(connect_db()) as connection:
            with connection:
                user = self.require_user(connection)
                if connection.execute(
                    "SELECT 1 FROM posts WHERE id = ?", (post_id,)
                ).fetchone() is None:
                    raise ApiError(404, "post not found")
                existing = connection.execute(
                    "SELECT 1 FROM post_likes WHERE post_id = ? AND user_id = ?",
                    (post_id, user["id"]),
                ).fetchone()
                if existing:
                    connection.execute(
                        "DELETE FROM post_likes WHERE post_id = ? AND user_id = ?",
                        (post_id, user["id"]),
                    )
                    liked = False
                else:
                    connection.execute(
                        "INSERT INTO post_likes (post_id, user_id, created_at) VALUES (?, ?, ?)",
                        (post_id, user["id"], now_ms()),
                    )
                    liked = True
                insert_event(
                    connection,
                    "like-" + str(now_ms()) + "-" + secrets.token_hex(4),
                    "feed_like",
                    "feed",
                    {"id": str(post_id), "liked": liked},
                    user["name"],
                )
                post = post_by_id(connection, post_id)
        broadcast("feed", "events")
        return self.send_api_json(200, {"post": post})

    def api_delete_post(self):
        if not self.has_session():
            raise ApiError(401, "authentication required")
        body = self.read_json_body()
        post_id = parse_id(body.get("id"))
        if post_id is None:
            raise ApiError(400, "invalid id")
        with DB_LOCK, closing(connect_db()) as connection:
            with connection:
                user = self.require_user(connection)
                row = connection.execute(
                    "SELECT author_id FROM posts WHERE id = ?", (post_id,)
                ).fetchone()
                if row is None:
                    raise ApiError(404, "post not found")
                if row["author_id"] != user["id"]:
                    raise ApiError(403, "cannot delete another user's post")
                connection.execute("DELETE FROM posts WHERE id = ?", (post_id,))
                insert_event(
                    connection,
                    "delete-" + str(now_ms()) + "-" + secrets.token_hex(4),
                    "feed_delete",
                    "feed",
                    {"id": str(post_id)},
                    user["name"],
                )
        broadcast("feed", "events")
        return self.send_api_json(200, {"ok": True})

    def api_create_event(self):
        body = self.read_json_body()
        event_id = body.get("id")
        event_type = body.get("type")
        source = body.get("source")
        payload = body.get("payload")
        ts = body.get("ts")
        if not isinstance(event_id, str) or not isinstance(event_type, str) or not isinstance(source, str):
            raise ApiError(400, "invalid event fields")
        if not isinstance(payload, dict) or type(ts) is not int:
            raise ApiError(400, "invalid event payload or ts")
        with DB_LOCK, closing(connect_db()) as connection:
            with connection:
                user = self.current_user(connection)
                actor = user["name"] if user is not None else ""
                cursor = connection.execute(
                    "INSERT INTO events (id, type, source, payload, ts, actor) VALUES (?, ?, ?, ?, ?, ?)",
                    (
                        event_id,
                        event_type,
                        source,
                        json.dumps(payload, separators=(",", ":")),
                        ts,
                        actor,
                    ),
                )
                seq = cursor.lastrowid
        broadcast("events")
        return self.send_api_json(201, {"ok": True, "seq": seq})

    def serve_stream(self):
        queue = Queue(maxsize=64)
        with SUBSCRIBERS_LOCK:
            SUBSCRIBERS.add(queue)
        try:
            self.send_response(200)
            self.send_header("Content-Type", "text/event-stream")
            self.send_header("Cache-Control", "no-store")
            self.send_header("Connection", "keep-alive")
            self.send_header("X-Accel-Buffering", "no")
            self.end_headers()
            self.wfile.write(b": ping\n\n")
            self.wfile.flush()
            while True:
                try:
                    message = queue.get(timeout=20)
                except Empty:
                    message = ": ping\n\n"
                try:
                    self.wfile.write(message.encode("utf-8"))
                    self.wfile.flush()
                except OSError:
                    break
        except OSError:
            pass
        finally:
            with SUBSCRIBERS_LOCK:
                SUBSCRIBERS.discard(queue)
            self.close_connection = True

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
