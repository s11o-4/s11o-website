import { cpSync, rmSync } from "node:fs";

// Bundle the web assets next to the compiled server so the runtime image
// only needs dist/.
rmSync("dist/web", { recursive: true, force: true });
cpSync("web", "dist/web", { recursive: true });
