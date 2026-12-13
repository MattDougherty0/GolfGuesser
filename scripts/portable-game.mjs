// Run from repo root after npm run build. The output is a local review copy.
import { createRequire } from "node:module";
import { readFileSync as read, readdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import records from "../src/data/courses.json" with { type: "json" };
import schedule from "../src/data/schedule.json" with { type: "json" };

const { build } = createRequire(import.meta.url)("esbuild");
const chunks = ".next/static/chunks";
const css = readdirSync(chunks).filter(file => file.endsWith(".css"))
  .map(file => read(resolve(chunks, file), "utf8")).join("\n")
  .replace(/url\((\.\.\/media\/[^)]+|\/courses\/[^)]+)\)/g, (_, path) => {
    const mime = path.endsWith(".jpg") ? "image/jpeg" : path.endsWith(".png") ? "image/png" : "font/" + path.split(".").pop();
    const bytes = read(path.startsWith("/") ? "public" + path : resolve(chunks, path));
    return "url(data:" + mime + ";base64," + bytes.toString("base64") + ")";
  });

const courses = new Map(records.map(c => [c.id,c]));
const images = {};
for (const day of schedule) {
  for (const round of day.rounds) {
    const path = courses.get(round.courseId).images[round.imageKey];
    images[path] ??= "data:image/jpeg;base64," + read("public/" + path).toString("base64");
  }
}

build({
  stdin: {
    resolveDir: process.cwd(), loader: "tsx",
    contents: `
      import { createRoot } from "react-dom/client";
      import Preview from "./src/app/statmuse/page";
      import Gallery from "./src/app/statmuse/reveals/page";
      const root = createRoot(document.getElementById("app"));
      function render() {
        root.render(location.hash === "#gallery" ? <Gallery/> : <Preview/>);
        window.scrollTo(0,0);
      }
      window.addEventListener("hashchange", render);
      render();`,
  },
  bundle: true, minify: true, write: false, jsx: "automatic",
  define: { "process.env.NODE_ENV": '"production"' },
  loader: { ".css": "empty" },
  plugins: [{
    name: "standalone",
    setup(builder) {
      builder.onResolve({filter:/^next\/dynamic$/}, () => ({path: "dynamic",namespace: "shim"}));
      builder.onLoad({filter:/.*/,namespace:"shim"}, () => ({
        resolveDir:process.cwd(),
        contents:'import {lazy} from "react"; export default load => lazy(async () => {const mod=await load();return mod.default ? mod : {default:mod}});'
      }));
      builder.onLoad({ filter: /\.tsx$/ }, ({ path }) => {
        let contents = read(path, "utf8");
        if (path.endsWith("States.tsx")) contents = contents.replace("/terrain.webp", "data:image/webp;base64," + read("public/terrain.webp").toString("base64"));
        if (path.endsWith("ClueImage.tsx")) contents = contents.replace('src={`/${src}`}', 'src={window.aerials[src]}');
        if (path.endsWith("CourseQuestions.tsx")) contents = contents.replace(/<a href=\{\x60\/coursemuse[\s\S]*?<\/a>/, "");
        if (path.endsWith("statmuse/page.tsx")) {
          contents = contents.replace('${location.origin}${location.pathname}', 'GolfGuessr')
            .replace('<time dateTime=', '{phase !== "play" && <a className="ml-auto" href="#gallery">Reveals ↗</a>}<time dateTime=');
        }
        return { loader:"tsx", contents: contents.replace('href="/statmuse"', 'href="#game"') };
      });
    }
  }]
}).then(result => {
  const js = result.outputFiles[0].text.replace(/<\/script/gi,"<\\/script");
  writeFileSync(process.argv[2] || "GolfGuessr.html", `<!doctype html><html lang="en"><meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1"><title>GolfGuessr · Offline preview</title>
  <style>${css}@media(max-width:480px){.gg header:has(a) time{display:none}}</style>
  <div id="app"></div><script>window.aerials=${JSON.stringify(images)};</script><script>${js}</script></html>`);
});
