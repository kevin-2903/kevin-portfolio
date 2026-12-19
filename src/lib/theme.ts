/** Runs before first paint (inlined in <head>): flags JS for the hero build and applies a saved theme without a flash. */
export const themeInitScript = `document.documentElement.dataset.js="1";try{var t=localStorage.getItem("theme");if(t==="light"||t==="dark")document.documentElement.dataset.theme=t;}catch(e){}`;
