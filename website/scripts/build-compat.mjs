import { copyFileSync, rmSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
const route = new URL('../src/pages/qa-compat.astro', import.meta.url);
copyFileSync(new URL('../src/qa/Compatibility.astro',import.meta.url),route);
try {
  const result=spawnSync('npm',['exec','--','astro','build'],{stdio:'inherit',env:{...process.env,TEEDEE_COMPATIBILITY:'1'},shell:process.platform==='win32'});
  if(result.error)throw result.error;
  process.exitCode=result.status??1;
} finally { rmSync(route,{force:true}); }
