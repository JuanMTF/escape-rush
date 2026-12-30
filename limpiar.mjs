import fs from 'fs';
const archivos = [
  'obj-a-glb.mjs',
  'copiar-isabela.mjs',
  'isabela-procesada.glb',
];
for (const f of archivos) {
  try {
    fs.unlinkSync(f);
    console.log('eliminado ' + f);
  } catch {
    console.log('no existe ' + f);
  }
}
