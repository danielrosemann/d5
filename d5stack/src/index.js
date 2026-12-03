/* d5 vanilla entry — no framework, no build step. Served directly by server.py. */
import { mountApp } from "./App.js";

mountApp(document.getElementById("root"));
