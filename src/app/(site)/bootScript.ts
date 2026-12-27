import { THEME_KEY } from "@/content/theme";

/** Runs before first paint: picks day or night, and marks that scripts are available. */
export const bootScript = `(function(d){d.classList.add("js");var t;try{t=localStorage.getItem("${THEME_KEY}")}catch(e){}d.dataset.theme=t==="day"||t==="night"?t:matchMedia("(prefers-color-scheme: dark)").matches?"night":"day"})(document.documentElement)`;
