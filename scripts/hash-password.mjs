import bcrypt from "bcryptjs";

const password = process.argv[2];

if (!password || password.length < 8) {
  console.error(
    'Usage: npm run admin:hash -- "YourStrongPassword123!" (min 8 characters)'
  );
  process.exit(1);
}

const hash = bcrypt.hashSync(password, 12);
const b64 = Buffer.from(hash, "utf8").toString("base64");
console.log("Raw bcrypt hash:", hash);
console.log('Safe .env value (recommended for Next.js dotenv-expand):');
console.log(`ADMIN_PASSWORD_HASH="b64:${b64}"`);
