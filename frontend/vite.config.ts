import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

// Production ships only the main app's public assets. The learning artwork
// retains its original /prototypes/ URLs and provenance after prototype cleanup.
const productionAssets = [
  'neutral-init.js',
  'communit.svg',
  'brand/communit-cit.svg',
  'brand/google-sign-in.svg',
  'brand/communit-cit-32.png',
  'brand/communit-cit-64.png',
  'brand/communit-share.png',
  'brand/event-placeholder-painting.webp',
  'fonts/manrope-latin.woff2',
  'fonts/manrope-latin-ext.woff2',
  'fonts/OFL.txt',
  'prototypes/learning-cards/ignite.jpg',
  'prototypes/learning-cards/isc2-cc.png',
  'prototypes/learning-cards/tesda.png',
  'prototypes/learning-cards/provenance.json',
];

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'communit-production-assets',
      apply: 'build',
      generateBundle() {
        for (const fileName of productionAssets) {
          this.emitFile({
            type: 'asset',
            fileName,
            source: readFileSync(new URL(`./public/${fileName}`, import.meta.url)),
          });
        }
        if (process.env.VITE_STATIC_SNAPSHOT) {
          if (!process.env.COMMUNIT_SNAPSHOT_DIRECTORY) throw new Error('A static preview requires its explicit public snapshot directory.');
          for (const name of ['events', 'opportunities', 'public-sources']) {
            this.emitFile({
              type: 'asset',
              fileName: `snapshot/${name}.json`,
              source: readFileSync(resolve(process.env.COMMUNIT_SNAPSHOT_DIRECTORY, `${name}.json`)),
            });
          }
        }
      },
    },
  ],
  build: { copyPublicDir: false },
  server: { proxy: { '/api': process.env.VITE_API_TARGET || 'http://127.0.0.1:5000' } },
});
