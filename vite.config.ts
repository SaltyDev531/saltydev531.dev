import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'
import { resolve } from 'node:path'

export default defineConfig({
    plugins: [tailwindcss()],
    build: {
        rolldownOptions: {
            input: {
                main: resolve(import.meta.dirname, 'index.html'),
                bot: resolve(import.meta.dirname, 'bot/index.html'),
                contact: resolve(import.meta.dirname, 'contact/index.html'),
                thanks: resolve(import.meta.dirname, 'contact/thanks/index.html')
            }
        }
    }
})