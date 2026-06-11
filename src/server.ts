import express, { Request } from "express";
import cors from "cors";
import path from "path";
import { UAParser } from "ua-parser-js";

const app = express();
const PORT = 3005;

app.set("trust proxy", true);

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "../public")));

const getHeader = (req: Request, key: string): string => {
  const value = req.headers[key.toLowerCase()];

  if (Array.isArray(value)) {
    return value[0] || "";
  }

  return value || "";
};

const getClientIp = (req: Request): string => {
  const cfIp = getHeader(req, "cf-connecting-ip");
  if (cfIp) return cfIp;

  const realIp = getHeader(req, "x-real-ip");
  if (realIp) return realIp;

  const forwardedFor = getHeader(req, "x-forwarded-for");
  if (forwardedFor) {
    return forwardedFor.split(",")[0].trim();
  }

  return req.ip || req.socket.remoteAddress || "";
};

const getDeviceName = (ua: string): string => {
  const parser = new UAParser(ua);
  const result = parser.getResult();

  const browser = result.browser.name || "Unknown Browser";
  const os = result.os.name || "Unknown OS";
  const deviceType = result.device.type || "Desktop";

  return `${browser} on ${os} (${deviceType})`;
};

app.get("/api/myData", (req: Request, res) => {
  const ua = getHeader(req, "user-agent");

  const parser = new UAParser(ua);
  const parsedUa = parser.getResult();

  const info = {
    ip: getClientIp(req),

    host: getHeader(req, "host"),
    hostname: req.hostname,
    ua,

    deviceName: getDeviceName(ua),

    browser: {
      name: parsedUa.browser.name || "",
      version: parsedUa.browser.version || "",
    },

    os: {
      name: parsedUa.os.name || "",
      version: parsedUa.os.version || "",
    },

    device: {
      vendor: parsedUa.device.vendor || "",
      model: parsedUa.device.model || "",
      type: parsedUa.device.type || "desktop",
    },

    cpu: {
      architecture: parsedUa.cpu.architecture || "",
    },

    language: getHeader(req, "accept-language"),
    origin: getHeader(req, "origin"),
    referer: getHeader(req, "referer"),

    method: req.method,
    path: req.originalUrl,
    protocol: req.protocol,

    time: new Date().toISOString(),
  };

  res.json(info);
});

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
