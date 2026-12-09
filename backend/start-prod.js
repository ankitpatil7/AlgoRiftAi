import { spawn } from "child_process";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const buildMongoUri = (baseUrl, dbName) => {
  if (!baseUrl) return "";
  try {
    const parsed = new URL(baseUrl);
    parsed.pathname = `/${dbName}`;
    if (!parsed.searchParams.has("authSource") && parsed.protocol === "mongodb:") {
      parsed.searchParams.set("authSource", "admin");
    }
    return parsed.toString();
  } catch {
    return baseUrl;
  }
};

const baseMongoUrl = process.env.MONGO_URL || process.env.MONGODB_URI || "";
const redisUrl = process.env.REDIS_URL || "";
const gatewayPort = process.env.PORT || "8000";

const internalPorts = {
  auth: "18001",
  chat: "18002",
  agent: "18003",
  billing: "18004",
};

const serviceUrls = {
  AUTH_SERVICE: `http://127.0.0.1:${internalPorts.auth}`,
  CHAT_SERVICE: `http://127.0.0.1:${internalPorts.chat}`,
  AGENT_SERVICE: `http://127.0.0.1:${internalPorts.agent}`,
  BILLING_SERVICE: `http://127.0.0.1:${internalPorts.billing}`,
};

const services = [
  {
    name: "auth",
    cwd: path.join(__dirname, "services", "auth"),
    env: {
      PORT: internalPorts.auth,
      MONGODB_URI: buildMongoUri(baseMongoUrl, "auth"),
      REDIS_URL: redisUrl,
    },
  },
  {
    name: "chat",
    cwd: path.join(__dirname, "services", "chat"),
    env: {
      PORT: internalPorts.chat,
      MONGODB_URI: buildMongoUri(baseMongoUrl, "chat"),
    },
  },
  {
    name: "agent",
    cwd: path.join(__dirname, "services", "agent"),
    env: {
      PORT: internalPorts.agent,
      MONGODB_URI: buildMongoUri(baseMongoUrl, "agent"),
      REDIS_URL: redisUrl,
      CHAT_SERVICE: serviceUrls.CHAT_SERVICE,
      AUTH_SERVICE: serviceUrls.AUTH_SERVICE,
    },
  },
  {
    name: "billing",
    cwd: path.join(__dirname, "services", "billing"),
    env: {
      PORT: internalPorts.billing,
      MONGODB_URI: buildMongoUri(baseMongoUrl, "billing"),
      AUTH_SERVICE: serviceUrls.AUTH_SERVICE,
    },
  },
  {
    name: "gateway",
    cwd: path.join(__dirname, "gateway"),
    env: {
      PORT: gatewayPort,
      REDIS_URL: redisUrl,
      ...serviceUrls,
    },
  },
];

const children = new Map();
let shuttingDown = false;

const startService = (svc) => {
  const child = spawn("node", ["index.js"], {
    cwd: svc.cwd,
    env: { ...process.env, ...svc.env },
    stdio: ["ignore", "pipe", "pipe"],
  });

  child.stdout.on("data", (chunk) => {
    for (const line of chunk.toString().split(/\r?\n/)) {
      if (line) console.log(`[${svc.name}] ${line}`);
    }
  });

  child.stderr.on("data", (chunk) => {
    for (const line of chunk.toString().split(/\r?\n/)) {
      if (line) console.error(`[${svc.name}] ${line}`);
    }
  });

  child.on("exit", (code, signal) => {
    console.error(`[${svc.name}] exited (code=${code}, signal=${signal})`);
    if (!shuttingDown) {
      setTimeout(() => startService(svc), 2000);
    }
  });

  children.set(svc.name, child);
};

for (const svc of services) {
  startService(svc);
}

const shutdown = () => {
  if (shuttingDown) return;
  shuttingDown = true;
  for (const child of children.values()) {
    child.kill("SIGTERM");
  }
  process.exit(0);
};

process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);
