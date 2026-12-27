import { Archivo } from "next/font/google";

/** One variable file covers every weight and width on the page. */
export const archivo = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--font-archivo", display: "swap" });
