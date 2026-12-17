import { build } from "esbuild";
await build({
  entryPoints: ["local/client.tsx"],
  outfile: "local/client.js",
  bundle: true,
  minify: true,
  platform: "browser",
  target: "es2022",
  jsx: "automatic",
  define: { "process.env.NODE_ENV": '"production"' },
  legalComments: "eof",
});
