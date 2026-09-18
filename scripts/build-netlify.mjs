import { copyFileSync, existsSync, renameSync, rmSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { join } from "node:path";

const root = process.cwd();
const nextConfig = join(root, "next.config.ts");
const netlifyConfig = join(root, "next.config.netlify.ts");
const configBackup = join(root, ".next.config.netlify-backup.ts");
const apiDirectory = join(root, "app", "api");
const disabledApiDirectory = join(root, ".netlify-api-disabled");

let restoredConfig = false;
let restoredApi = false;

try {
  if (existsSync(nextConfig)) {
    renameSync(nextConfig, configBackup);
    restoredConfig = true;
  }
  copyFileSync(netlifyConfig, nextConfig);

  if (existsSync(apiDirectory)) {
    renameSync(apiDirectory, disabledApiDirectory);
    restoredApi = true;
  }

  const result = spawnSync(
    process.execPath,
    ["node_modules/next/dist/bin/next", "build"],
    {
      cwd: root,
      env: {
        ...process.env,
        NEXT_PUBLIC_STATIC_CONTACT_FORM: "true",
        NEXT_PUBLIC_SITE_URL:
          (process.env.CONTEXT === "production"
            ? process.env.URL
            : process.env.DEPLOY_PRIME_URL) ??
          process.env.URL ??
          process.env.DEPLOY_PRIME_URL ??
          process.env.NEXT_PUBLIC_SITE_URL ??
          "https://cdrc-design-studio.tayyab-nasir007.chatgpt.site",
      },
      stdio: "inherit",
    },
  );
  if (result.status !== 0) process.exitCode = result.status ?? 1;
} finally {
  rmSync(nextConfig, { force: true });
  if (restoredConfig) renameSync(configBackup, nextConfig);
  if (restoredApi) renameSync(disabledApiDirectory, apiDirectory);
}
