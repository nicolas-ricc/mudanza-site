// Infra de myxomatosis.xyz/mudanza-site/: un Worker de Cloudflare en la ruta
// myxomatosis.xyz/mudanza-site*, que corre antes que el custom domain del
// sitio personal en el apex.
//
//   scripts/node24.sh npx alchemy deploy --stage prod
//
// El sitio es estático y sin build: scripts/build-site.sh lo copia a
// .site/mudanza-site para que los assets queden bajo /mudanza-site/ igual que
// las URLs. index.html supera el límite de 25 MB por asset, así que va
// comprimido y lo sirve worker/index.ts.
import * as Alchemy from "alchemy";
import * as Cloudflare from "@alchemy.run/cloudflare";
import * as Effect from "effect/Effect";

const ZONE = "myxomatosis.xyz";

export default Alchemy.Stack(
  "mudanza-site",
  { providers: Cloudflare.providers(), state: Cloudflare.state() },
  Effect.gen(function* () {
    const site = yield* Cloudflare.Website.StaticSite("Site", {
      main: "./worker/index.ts",
      command: "scripts/build-site.sh",
      outdir: ".site",
      memo: { include: ["*.html", "*.js", "*.css", "worker/**", "scripts/build-site.sh"] },
      routes: [{ pattern: `${ZONE}/mudanza-site*`, zoneName: ZONE }],
    });

    return { url: site.url };
  }),
);
