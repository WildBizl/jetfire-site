/*
  YOUR PROJECTS
  -------------
  Edit this list to show your real work in the "Recent projects" section.

  Each project:
    name    – project name (shown in caps)
    type    – "app" or "web" (controls the Apps / Websites filter and the device frame)
    label   – short platform label, e.g. "iOS + Android", "Online store"
    result  – one short result, e.g. "+38% repeat orders" (optional)
    blurb   – one sentence about the project
    image   – optional screenshot path, e.g. "img/projects/tailwind.jpg"
              apps: a phone screenshot (portrait), websites: a desktop screenshot (landscape)
              leave out to show a drawn placeholder screen in these colors:
    c1, c2  – two brand colors for the placeholder screen and card glow
    url     – optional link to the live site or App Store page
    sample  – true marks a placeholder project. While any sample project remains,
              the page shows a small "Sample projects shown" note. Delete these when
              you add your own.
*/
window.JETFIRE_PROJECTS = [
  { name: "Vermilion Sky Media", type: "web", label: "Business site", result: "Online quotes",
    blurb: "Real estate photo, video and 3D media across Ohio, with a portfolio, destination showcases and an online quote form.",
    image: "img/projects/vsm.jpg", url: "https://vermilionskymedia.com", c1: "#0f172a", c2: "#c2410c" },
  { name: "Black River Aerials", type: "web", label: "Client portal", result: "Maps and 3D models",
    blurb: "Construction progress mapping with scheduled drone flights, plus a quote form and a private client portal for delivering maps, 3D models, photos and video.",
    image: "img/projects/bra.jpg", url: "https://blackriveraerials.com", c1: "#1e293b", c2: "#3b5ba5" },
  { name: "FlightDesk", type: "app", label: "iPhone + iPad", result: "Coming soon",
    blurb: "Job sites, leads and follow-ups for drone pilots: every site on one map, card scanning, follow-up reminders and before-and-after flight comparisons.",
    image: "img/flightdesk/card-screen.webp", url: "/flightdesk", c1: "#0b1a33", c2: "#ff6b1a" },
  { sample: true, name: "Tailwind Coffee", type: "app", label: "iOS + Android", result: "+38% repeat orders",
    blurb: "Order-ahead and loyalty app for a 12-store café chain.", c1: "#7a4b2a", c2: "#d99a5b" },
  { sample: true, name: "Lift Studio", type: "app", label: "iOS + Android", result: "4.8★ App Store",
    blurb: "Class booking and memberships for a fitness studio.", c1: "#3b2dbf", c2: "#ff5f8f" },
  { sample: true, name: "PocketPlan", type: "app", label: "iOS", result: "25k downloads",
    blurb: "Shared budgeting app for couples and roommates.", c1: "#147a52", c2: "#8be0a4" }
];
