// src/shared/utils/logger.ts
import fs from "fs";
import path from "path";
import { getMessage } from "@/shared/lang";
import { Request } from "express";

const LOG_DIR = process.env.LOG_PATH || path.resolve(process.cwd(), "logs");

if (!fs.existsSync(LOG_DIR)) {
  fs.mkdirSync(LOG_DIR, { recursive: true });
}

type LogLevel = "info" | "warn" | "error";

class Logger {
  private module: string;
  private lang: string;

  constructor(module: string, lang: string = "id") {
    this.module = module.toUpperCase();
    this.lang = lang;
  }

  setLang(lang: string) {
    this.lang = lang;
  }

  private getFilePath(): string {
    const date = new Date().toISOString().split("T")[0]; // YYYY-MM-DD
    return path.join(LOG_DIR, `${this.module}-${date}.log`);
  }

  private write(level: LogLevel, message: string, meta?: any, req?: Request) {
    let resolvedMessage = message;

    if (typeof message === "string" && message.startsWith("api.")) {
      resolvedMessage = getMessage(this.lang, message);
    }

    const timestamp = new Date().toISOString();

    // Ambil info request kalau ada
    let reqInfo = "";
    if (req) {
      const method = req.method;
      const url = req.originalUrl || req.url;
      const ip = req.ip || req.socket.remoteAddress;
      reqInfo = `[${method}: ${url}] [${ip}] `;
    }

    let log = `[${timestamp}] ${reqInfo}[${level.toUpperCase()}] [${this.module}] ${resolvedMessage}`;
    if (meta) log += ` | ${JSON.stringify(meta)}`;
    log += "\n";

    fs.appendFileSync(this.getFilePath(), log);
  }

  info(message: string, meta?: any, req?: Request) {
    this.write("info", message, meta, req);
  }

  warn(message: string, meta?: any, req?: Request) {
    this.write("warn", message, meta, req);
  }

  error(message: any, meta?: any, req?: Request) {
    let msg = message;
    if (message instanceof Error) msg = message.message;
    this.write("error", msg, meta, req);
  }
}

export const Loggers = {
  user: new Logger("USER"),
  test: new Logger("TEST"),
  category: new Logger("CATEGORY"),
  product: new Logger("PRODUCT"),
  auth: new Logger("AUTH"),
  general: new Logger("GENERAL"),
};
