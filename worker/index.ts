// index.html pesa ~30 MB (los avisos van inline) y Workers acepta assets de
// hasta 25 MB. scripts/build-site.sh lo sube ya comprimido como
// index.html.gz (~4.6 MB); este Worker lo sirve con Content-Encoding: gzip y
// encodeBody "manual", para que Cloudflare no lo vuelva a comprimir. El resto
// (mapa.html, js, css) lo sirve el asset layer sin pasar por acá.

interface Env {
  ASSETS: { fetch(input: Request | string): Promise<Response> };
}

const BASE = "/mudanza-site";

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname === BASE) {
      return Response.redirect(`${url.origin}${BASE}/${url.search}`, 301);
    }
    if (url.pathname === `${BASE}/` || url.pathname === `${BASE}/index.html`) {
      const gz = await env.ASSETS.fetch(new Request(`${url.origin}${BASE}/index.html.gz`));
      if (!gz.ok) return gz;
      return new Response(gz.body, {
        headers: {
          "Content-Type": "text/html; charset=utf-8",
          "Content-Encoding": "gzip",
          "Cache-Control": "public, max-age=300",
        },
        encodeBody: "manual",
      } as ResponseInit);
    }
    return env.ASSETS.fetch(request);
  },
};
