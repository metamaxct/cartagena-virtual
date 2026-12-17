self.onmessage = ({ data }) => {
  try {
    const value = JSON.parse(data);
    // Las ampliaciones comparten un único búfer transferible por archivo.
    // Evita duplicar todas las cotas durante el paso del worker al hilo principal.
    if (Array.isArray(value?.reliefRows) && Array.isArray(value?.limits) && Array.isArray(value?.roads)) {
      const storage = new Float32Array(value.reliefRows.reduce((n,row)=>n+row.length,0));
      let offset = 0;
      value.reliefRows = value.reliefRows.map(row => {
        storage.set(row, offset);
        const view = storage.subarray(offset, offset+row.length);
        offset += row.length;
        return view;
      });
      self.postMessage({ ok: true, value }, [storage.buffer]);
    } else self.postMessage({ ok: true, value });
  } catch (error) {
    self.postMessage({ ok: false, error: error?.message || 'JSON no válido' });
  }
};
