import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react-swc'

export default defineConfig({
  base: '/halitosis/',
  plugins: [react()],
  optimizeDeps: {
    include: ['react-flatpickr']
  }
})
