import fs from 'node:fs';
import path from 'node:path';

const distDir = path.resolve(process.cwd(), 'dist');
if (!fs.existsSync(distDir)) {
  console.error('dist/ not found — run npm run build first.');
  process.exit(1);
}

const forbidden = [
  { name: 'Supabase service_role key', re: /service_role|sb_secret_[A-Za-z0-9_-]+/ },
  { name: 'JWT service_role payload', re: /eyJ[A-Za-z0-9_-]+\.eyJ[A-Za-z0-9_-]*InJvbGUiOiJzZXJ2aWNlX3JvbGUi/ },
  { name: 'Hardcoded Pexels/Pixabay env secret', re: /PEXELS_API_KEY|PIXABAY_API_KEY|R2_SECRET_ACCESS_KEY|STRIPE_SECRET_KEY|WEBHOOK_SECRET/ },
  { name: 'AWS/R2 secret prefix', re: /AKIA[0-9A-Z]{16}/ },
  { name: 'Private key block', re: /-----BEGIN (RSA |EC |OPENSSH )?PRIVATE KEY-----/ },
];

let hits = 0;
function walk(dir) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, ent.name);
    if (ent.isDirectory()) walk(p);
    else if (/\.(js|mjs|css|html|json|txt|webmanifest)$/i.test(ent.name)) {
      const text = fs.readFileSync(p, 'utf8');
      for (const f of forbidden) {
        if (f.re.test(text)) {
          console.error(`SECRET_LEAK: ${f.name} in ${path.relative(process.cwd(), p)}`);
          hits++;
        }
      }
    }
  }
}

walk(distDir);
if (hits > 0) process.exit(1);
console.log('Secret scan passed: 0 leaks detected in dist/.');
