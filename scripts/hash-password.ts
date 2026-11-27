import bcrypt from "bcryptjs";

const password = process.argv[2];
if (!password || password.length < 10) {
  console.error('Usage: npm run hash-password -- "your-password"   (min 10 characters)');
  process.exit(1);
}
const hash = bcrypt.hashSync(password, 12);
// Next.js expands $VARS inside .env files, so every "$" in the hash must be escaped.
console.log("\nPaste this line into your .env file:\n");
console.log(`ADMIN_PASSWORD_HASH='${hash.replace(/\$/g, "\\$")}'\n`);
