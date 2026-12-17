/* d5 SolidJS entry — full port of archive/app-static/app.js shell. */
import { render } from "solid-js/web";
import App from "./App.jsx";
import "./styles.css";
import "./print.css";

render(() => <App />, document.getElementById("root"));
