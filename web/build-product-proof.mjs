import { build } from 'vite'
if (process.permission?.has('net') !== false) throw Error('network must be disabled')
for (const n of Object.keys(process.env)) if (/^(VITE_|BASE_SITE$)/.test(n)) delete process.env[n]
await build({envDir:false,configLoader:'native',build:{outDir:process.argv[2], ...(process.argv[3] ? {rolldownOptions:{input:['index.html','product-proof-fixture.html']}} : {})}})
