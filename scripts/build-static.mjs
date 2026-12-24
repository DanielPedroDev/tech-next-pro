import { cp, mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const viewsDir = path.join(root, "views");
const publicDir = path.join(root, "public");
const outputDir = path.join(root, "dist");
const year = String(new Date().getFullYear());

await rm(outputDir, { recursive: true, force: true });
await mkdir(outputDir, { recursive: true });
await cp(publicDir, outputDir, { recursive: true });

const templates = (await readdir(viewsDir))
  .filter((file) => file.endsWith(".ejs"))
  .sort();

if (templates.length === 0) {
  throw new Error("Nenhuma página EJS foi encontrada em /views.");
}

for (const file of templates) {
  let html = await readFile(path.join(viewsDir, file), "utf8");

  // O site usa apenas a expressão EJS do ano no rodapé. Ela é resolvida
  // durante o build para que o resultado seja HTML estático no Workers.
  html = html.replaceAll("<%= new Date().getFullYear() %>", year);

  if (/<%[\\s\\S]*?%>/.test(html)) {
    throw new Error(`A página ${file} contém uma expressão EJS não tratada.`);
  }

  if (!/^<!doctype html>/i.test(html.trimStart())) {
    html = `<!doctype html>\\n${html}`;
  }

  if (!/<html\\b/i.test(html)) {
    html = html.replace(/^<!doctype html>\\s*/i, (doctype) => `${doctype}<html lang="pt-BR">\\n`);
    if (!/<\\/html>/i.test(html)) {
      html = `${html}\\n</html>\\n`;
    }
  } else if (!/<html[^>]*lang=/i.test(html)) {
    html = html.replace(/<html\\b/i, '<html lang="pt-BR"');
  }

  const outputName = file.replace(/\\.ejs$/i, ".html");
  await writeFile(path.join(outputDir, outputName), html, "utf8");
  console.log(`✓ ${outputName}`);
}

console.log(`\\nBuild concluído: ${templates.length} páginas e arquivos públicos copiados para /dist.`);
