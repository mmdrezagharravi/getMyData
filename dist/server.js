"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const path_1 = __importDefault(require("path"));
const app = (0, express_1.default)();
const PORT = 6700;
app.set("trust proxy", true);
app.use((0, cors_1.default)());
app.use(express_1.default.json());
app.use(express_1.default.static(path_1.default.join(__dirname, "../public")));
const getHeader = (req, key) => {
    const val = req.headers[key.toLowerCase()];
    if (Array.isArray(val)) {
        return val[0] || "";
    }
    return val || "";
};
const getClientIp = (req) => {
    const cfIp = getHeader(req, "cf-connectig-ip");
    if (cfIp)
        return cfIp;
    const realIp = getHeader(req, "x-real-ip");
    if (realIp)
        return realIp;
    const forwardedFor = getHeader(req, "x-forwarded-for");
    if (forwardedFor) {
        return forwardedFor.split(",")[0].trim();
    }
    return req.ip || req.socket.remoteAddress || "";
};
app.get("/api/myData", (req, res) => {
    const ua = getHeader(req, "user-agent");
    //   const parser = new UAParser(ua);
    //   const parseUa = parser.getResult();
    res.json({
        ua,
    });
});
app.listen(PORT, () => {
    console.log("server is running :)");
});
