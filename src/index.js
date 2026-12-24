const PAGE_ROUTES = new Map([
  ["/", "/index.html"],
  ["/servicos", "/servicos.html"],
  ["/produtos", "/produtos.html"],
  ["/sites", "/sites.html"],
  ["/portfolio", "/portfolio.html"],
  ["/sobre", "/sobre.html"],
  ["/contato", "/contato.html"]
]);

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const normalizedPath = url.pathname.replace(/\/+$/, "") || "/";
    const target = PAGE_ROUTES.get(normalizedPath);

    if (target) {
      url.pathname = target;
      return env.ASSETS.fetch(new Request(url.toString(), request));
    }

    return env.ASSETS.fetch(request);
  }
};
