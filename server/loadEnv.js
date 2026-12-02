import { config } from "dotenv";
import { fileURLToPath } from "url";
import { dirname, resolve } from "path";
import fs from "fs";

const __dirname = dirname(fileURLToPath(import.meta.url));

// Check local .env first (for standalone server hosting), fallback to parent directory (for local monorepo setup)
const localEnv = resolve(__dirname, ".env");
const parentEnv = resolve(__dirname, "..", ".env");

if (fs.existsSync(localEnv)) {
  config({ path: localEnv });
}
if (fs.existsSync(parentEnv)) {
  config({ path: parentEnv });
}
config();

