// NativeWind writes its compiled CSS to node_modules/react-native-css-interop/.cache
// during the build. On a clean machine (e.g. Vercel) Metro has already scanned the
// files by then and fails with "Failed to get the SHA-1 for ... web.css".
// Creating empty placeholders first lets Metro see the files; NativeWind fills them in.
const fs = require("fs");
const path = require("path");

const dir = path.join(path.dirname(require.resolve("react-native-css-interop/package.json")), ".cache");
fs.mkdirSync(dir, { recursive: true });
for (const file of ["web.css", "native.js", "ios.js", "android.js"]) {
  const p = path.join(dir, file);
  if (!fs.existsSync(p)) fs.writeFileSync(p, "");
}
