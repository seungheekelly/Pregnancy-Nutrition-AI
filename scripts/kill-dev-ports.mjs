#!/usr/bin/env node
/** Free ports 8081/8083 so `npm run dev` always starts on 8081. */
import { execSync } from 'node:child_process';

const PORTS = [8081, 8083, 8787];

for (const port of PORTS) {
  try {
    const pids = execSync(`lsof -ti tcp:${port}`, { encoding: 'utf8' }).trim();
    if (!pids) continue;
    for (const pid of pids.split('\n').filter(Boolean)) {
      try {
        process.kill(Number(pid), 'SIGTERM');
        console.log(`[predev] stopped pid ${pid} on port ${port}`);
      } catch {
        // ignore
      }
    }
  } catch {
    // no process on port
  }
}
