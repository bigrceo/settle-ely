// Brand config: the X handle lives here only.
window.SETTLE={ca:"0xd8cd1822b12f77f984da94945e8d5a2297a2c6bc",ticker:"$SETTLE",buy:"",x:"settledesk",github:"https://github.com/bigrceo/settle-ely"};
// API lives on the Cloudflare worker; same origin when the page is served from there.
window.API = location.hostname.endsWith("workers.dev") || location.hostname === "localhost" ? "" : "https://settle.qubit-web.workers.dev";
