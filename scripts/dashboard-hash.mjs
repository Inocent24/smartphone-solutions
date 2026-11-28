// Makes the DASHBOARD_PASSWORD_HASH value for Cloudflare. Run: node scripts/admin-hash.mjs
import readline from "node:readline";
import { makeHash } from "../dashboard-app/auth.mjs";

function askHidden(prompt) {
  return new Promise((resolve) => {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true });
    rl._writeToOutput = (s) => { if (s.includes(prompt)) rl.output.write(s); };
    rl.question(prompt, (a) => { rl.close(); process.stdout.write("\n"); resolve(a); });
  });
}

const one = await askHidden("New dashboard password (min 10 characters): ");
if (one.length < 10 || one.length > 200) {
  console.error("Password must be 10 to 200 characters.");
  process.exit(1);
}
const two = await askHidden("Type it again: ");
if (one !== two) {
  console.error("The two passwords do not match.");
  process.exit(1);
}
console.log("\nPaste this into Cloudflare as DASHBOARD_PASSWORD_HASH (Encrypt it):\n");
console.log(await makeHash(one));
