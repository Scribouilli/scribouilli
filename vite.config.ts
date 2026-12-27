import adapter from '@sveltejs/adapter-static'
import { sveltekit } from '@sveltejs/kit/vite'
import { env } from 'node:process'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [
    sveltekit({
      compilerOptions: {
        // Force runes mode for the project, except for libraries. Can be removed in svelte 6.
        runes: ({ filename }) =>
          filename.split(/[/\\]/).includes('node_modules') ? undefined : true,
      },

      adapter: adapter(),
      paths: {
        // @ts-ignore
        base: process.env.BASE_PATH
      },
    }),
  ],
  resolve: {
    alias: [
      {
        find: '@env/config',
        replacement: env.NODE_ENV === 'development' ?
          fileURLToPath(new URL("./src/env/dev.config", import.meta.url)) :
          fileURLToPath(new URL("./src/env/config", import.meta.url))
      }
    ]
  }
})
