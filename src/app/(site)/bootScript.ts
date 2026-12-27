import { THEME_KEY } from "@/content/theme";

/** Runs before first paint: restores the visitor's day/night choice, and marks that scripts are available. */
export const bootScript = `(function(d){d.classList.add("js");var t;try{t=localStorage.getItem("${THEME_KEY}")}catch(e){}if(t==="day"||t==="night")d.dataset.theme=t})(document.documentElement)`;
