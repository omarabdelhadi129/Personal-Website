import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  // Prebundle the lazy globe dependencies so the first launch doesn't refresh the page in development.
  optimizeDeps: { include: ["three", "three/examples/jsm/controls/OrbitControls.js"] },
  build: {
    // The journey and simulator share the engine. Cache its core separately from WebGL.
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [{ name: "three-core", test: /[\\/]three[\\/]build[\\/]three\.core\.js$/ }],
        },
      },
    },
  },
});
