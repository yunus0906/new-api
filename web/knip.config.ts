import type { KnipConfig } from 'knip'

const config: KnipConfig = {
  ignore: [
    'src/components/ui/**',
    'src/routeTree.gen.ts',
    // Vendored ReactBits component; keep upstream shape and exported types.
    'src/components/Topography.tsx',
  ],
  ignoreDependencies: ['tailwindcss', 'tw-animate-css'],
}

export default config
