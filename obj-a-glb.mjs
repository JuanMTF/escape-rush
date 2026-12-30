// Shim de FileReader para Node (solo lo que usa GLTFExporter en modo binario)
globalThis.FileReader = class {
  readAsArrayBuffer(blob) {
    blob.arrayBuffer().then((arr) => {
      this.result = arr;
      if (this.onloadend) this.onloadend();
    });
  }
};

const fs = await import('fs');
const { OBJLoader } = await import('three/examples/jsm/loaders/OBJLoader.js');
const { GLTFExporter } =
  await import('three/examples/jsm/exporters/GLTFExporter.js');
const THREE = await import('three');

// Convierte isabela.obj a GLB usando Three.js en Node.
const src = 'capturas/guias de imagenes/isabela.obj';
const buffer = fs.readFileSync(src);
const texto = buffer.toString('utf8');

const loader = new OBJLoader();
const objetos = loader.parse(texto);
const scene = new THREE.Scene();
scene.add(objetos);

const exporter = new GLTFExporter();
const resultado = await new Promise((resolve, reject) => {
  exporter.parse(
    scene,
    (datos) => {
      if (datos && typeof datos.json === 'object') {
        resolve(datos);
      } else if (datos instanceof ArrayBuffer) {
        resolve(datos);
      } else if (datos instanceof Blob) {
        datos.arrayBuffer().then((arr) => resolve(arr), reject);
      } else {
        reject(new Error('Formato no soportado'));
      }
    },
    (err) => reject(err),
    { binary: true },
  );
});

if (!(resultado instanceof ArrayBuffer)) {
  throw new Error('Se esperaba ArrayBuffer');
}
fs.writeFileSync('isabela.glb', Buffer.from(resultado));
console.log('Guardado isabela.glb, tamaño:', resultado.byteLength);
