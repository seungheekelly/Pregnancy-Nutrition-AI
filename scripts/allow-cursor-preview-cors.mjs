#!/usr/bin/env node
/** Let Cursor / VS Code Simple Browser load Expo web (origin vscode-file://vscode-app). */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const file = join(
  root,
  'node_modules/expo/node_modules/@expo/cli/build/src/start/server/middleware/CorsMiddleware.js'
);

if (!existsSync(file)) process.exit(0);

const marker = "req.headers.origin.startsWith('vscode-file:')";
const source = readFileSync(file, 'utf8');
if (source.includes(marker)) process.exit(0);

const needle = `        if (typeof req.headers.origin === 'string') {
            const { host, hostname } = new URL(req.headers.origin);`;
const insert = `        if (typeof req.headers.origin === 'string') {
            if (req.headers.origin.startsWith('vscode-file:') || req.headers.origin.startsWith('vscode-webview:')) {
                req.headers.origin = \`http://\${req.headers.host}\`;
            }
            const { host, hostname } = new URL(req.headers.origin);`;

if (!source.includes(needle)) process.exit(0);
writeFileSync(file, source.replace(needle, insert));
console.log('[postinstall] allowed Cursor preview CORS');
