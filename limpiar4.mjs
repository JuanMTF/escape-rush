import fs from 'fs';
for (const f of ['limpiar2.mjs', 'limpiar3.mjs']) {
  try {
    fs.unlinkSync(f);
    console.log('eliminado ' + f);
  } catch {
    console.log('no existe ' + f);
  }
}
