const fs = require("fs");
const { execSync } = require("child_process");

if (fs.existsSync("deploy-staging")) {
  fs.rmSync("deploy-staging", { recursive: true, force: true });
}
fs.mkdirSync("deploy-staging");
fs.cpSync("public", "deploy-staging/public", { recursive: true });
fs.cpSync(".next/standalone", "deploy-staging/standalone", { recursive: true });
fs.cpSync(".next/static", "deploy-staging/static", { recursive: true });

const dockerfile = `FROM node:24-bookworm-slim
WORKDIR /app
ENV NODE_ENV=production HOSTNAME=0.0.0.0 PORT=3000
COPY standalone ./
COPY public ./public
COPY static ./.next/static
RUN mkdir -p /app/data && chown -R node:node /app/data
USER node
EXPOSE 3000
HEALTHCHECK --interval=15s --timeout=5s --start-period=10s --retries=3 \\
  CMD node -e "fetch('http://127.0.0.1:3000/api/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
CMD ["node", "server.js"]
`;

fs.writeFileSync("deploy-staging/Dockerfile", dockerfile, "utf8");
execSync("tar -czf deploy-bundle.tar.gz -C deploy-staging .");
const stats = fs.statSync("deploy-bundle.tar.gz");
console.log("Bundle created:", (stats.size / 1024 / 1024).toFixed(2), "MB");

