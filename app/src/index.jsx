// L01: this line opens a block note about the entry file
// it tells the reader what the entry file is for
// it stays at the top so it is seen first
// it ends with marks that close the block note
/* d5 SolidJS entry — full port of archive/app-static/app.js shell. */
// L02: this line brings in a tool to show the main view
// it takes only the show function from the view library
// it uses the web output part of that library
// it must come before the show call at the bottom
import { render } from "solid-js/web";
// L03: this line brings in the main view part
// it loads it from the nearby view file
// it gives it a short name for use below
// it keeps the entry file small and clear
import App from "./App.jsx";
// L04: this line loads the main style sheet
// it affects how the whole page looks
// it needs no name since it only adds styles
// it comes before the page is shown
import "./styles.css";
// L05: this line loads the print style sheet
// it controls how the page looks when printed
// it also needs no name for the same reason
// it sits with the other style load above
import "./print.css";
// L06: this line marks a blank line in the file
// it gives space between the loads and the show call
// it helps tired eyes see two parts apart
// it holds no code and does nothing else

// L07: this line shows the main view on the page
// it picks the root spot in the page by its id
// it builds the main view at that spot
// it is the only line that does real work here
render(() => <App />, document.getElementById("root"));
