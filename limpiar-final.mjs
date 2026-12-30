import fs from 'fs';
const archivos = [
  'obj-a-glb.mjs',
  'copiar-isabela.mjs',
  'isabela-procesada.glb',
  'inspeccionar-isabela.mjs',
  'verificar-glb.mjs',
];
for (const f of archivos) {
  try {
    fs.unlinkSync(f);
    console.log('eliminado ' + f);
  } catch (e) {
    console.log('no existe ' + f);
  }
}
