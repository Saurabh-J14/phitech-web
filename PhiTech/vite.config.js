import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import http from 'node:http';
import path from 'node:path';

const BROWSER_ONLY_HEADERS = ['origin', 'referer', 'cookie'];

function apiProxy(target) {
  return {
    target,
    changeOrigin: true,
    secure: false,
    agent: new http.Agent({ keepAlive: false }),
    proxyTimeout: 60000,
    timeout: 60000,
    configure(proxy) {
      proxy.on('proxyReq', (proxyReq, req) => {
        BROWSER_ONLY_HEADERS.forEach((h) => proxyReq.removeHeader(h));
        Object.keys(req.headers)
          .filter((h) => h.startsWith('sec-'))
          .forEach((h) => proxyReq.removeHeader(h));
        proxyReq.setHeader('accept-encoding', 'gzip');
        proxyReq.setHeader('connection', 'close');
      });
      proxy.on('error', (err, req, res) => {
        console.error(`[api proxy] ${req.method} ${req.url} -> ${err.code || err.message}`);
        if (res && typeof res.writeHead === 'function' && !res.headersSent) {
          res.writeHead(502, { 'Content-Type': 'application/json' });
          res.end(
            JSON.stringify({
              resCode: 502,
              resData: null,
              resMessage: `Dev proxy could not reach the API server (${err.code || err.message}).`,
            }),
          );
        }
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const target = env.VITE_API_PROXY_TARGET;

  return {
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: { '@': path.resolve(import.meta.dirname, 'src') },
    },
    build: {
      rolldownOptions: {
        output: {
          // Long-lived vendor chunks: cached across app releases, loaded in parallel.
          codeSplitting: {
            groups: [
              { name: 'vendor-charts', test: /node_modules[\\/](recharts|d3-[a-z-]+|victory-vendor|decimal\.js-light|@reduxjs|immer|reselect|redux|react-redux|eventemitter3|tiny-invariant|es-toolkit)[\\/]/, priority: 10 },
              { name: 'vendor-motion', test: /node_modules[\\/](motion|framer-motion|motion-dom|motion-utils)[\\/]/, priority: 20 },
              { name: 'vendor-react', test: /node_modules[\\/](react|react-dom|scheduler|react-router|react-router-dom|@tanstack|zustand|axios|react-hot-toast|goober|lucide-react|clsx)[\\/]/, priority: 30 },
            ],
          },
        },
      },
    },
    test: {
      environment: 'jsdom',
      include: ['src/**/*.test.{js,jsx}'],
      restoreMocks: true,
    },
    server: {
      port: 5173,
      host: true,
      proxy: target ? { '/api': apiProxy(target), '/images': apiProxy(target) } : undefined,
    },
  };
});
