import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Ajusta `base` al nombre del repo cuando publiques en GitHub Pages:
// https://<user>.github.io/StaffPlanner -> base: '/StaffPlanner/'
export default defineConfig({
  base: '/StaffPlanner/',
  plugins: [react()],
})