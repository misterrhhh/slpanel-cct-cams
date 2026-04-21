import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import fs from 'fs'
import path from 'path'
import { transform } from '@svgr/core'
import type { Plugin } from 'vite'

const VIRTUAL_PREFIX = '\0svg-react:'

function svgReactPlugin(): Plugin {
  return {
    name: 'svg-react',
    enforce: 'pre',
    resolveId(source, importer) {
      if (!source.includes('.svg') || !source.includes('?react') || !importer) return
      const filePath = path.resolve(path.dirname(importer.split('?')[0]), source.replace('?react', ''))
      return VIRTUAL_PREFIX + filePath
    },
    async load(id) {
      if (!id.startsWith(VIRTUAL_PREFIX)) return
      const filePath = id.slice(VIRTUAL_PREFIX.length)
      const svg = fs.readFileSync(filePath, 'utf8')
      return transform(svg, { plugins: ['@svgr/plugin-jsx'], exportType: 'default' }, { componentName: 'ReactComponent' })
    },
  }
}

export default defineConfig({
  plugins: [svgReactPlugin(), react()],
  base: '/panels/cct-cams/',
  build: {
    outDir: 'cct-cams',
    assetsDir: 'assets',
  },
})
