'use strict';

function prepareMovie(film, notify, reportFailure) {
  const versions = {"original": [1354, 496943, 475472, 328450, 370182, 374835, 410203, 521762, 434076, 472095, 488508, 448073, 466560, 509845, 497900, 425605, 512213, 461247, 523686, 413296, 359717, 501567, 510195, 514469, 458557, 413628, 394897, 389554, 410379, 366656, 333390, 365436, 488626, 228037, 493724, 311217, 318152, 372407, 365787, 309828, 281309, 267685, 339224, 259284, 210868, 145457, 41143], "mobile": [1282, 476640, 425369, 417333, 485201, 403954, 469143, 471447, 414073, 435850, 474761, 450619, 457001, 387998, 400012, 405876, 129975]};
  const original = 'original';
  const compact = 'mobile';
  const stem = (version, index) => 'media/' + version + '/p' + index + '.mp4';
  let version, parts, sizes, total, source, buffer, sourceURL, blobURL;
  let received = 0, nextAppend = 0, startedAt = 0, resumeAt = 0;
  let pending = false, failed = false, readyToStream = false, wholeFile = false;
  const mime = {
    original: 'video/mp4; codecs="avc1.640029,mp4a.40.2"',
    mobile: 'video/mp4; codecs="avc1.64001f,mp4a.40.2"'
  };
  const MS = [window.MediaSource, window.ManagedMediaSource].find(m => m?.isTypeSupported(mime.mobile));
  if (MS) {
    source = new MS();
    sourceURL = URL.createObjectURL(source);
    source.addEventListener('sourceopen', append);
    film.src = sourceURL;
  } else wholeFile = true;

  async function fetchPart(v, i, retries = 2, timeout = 25000) {
    for (let attempt = 0; ; attempt++) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), timeout);
      try {
        const response = await fetch(stem(v,i), {signal:controller.signal,cache:attempt?'reload':'default'});
        if (!response.ok) throw Error('Film transfer failed');
        const bytes = await response.arrayBuffer();
        if (bytes.byteLength !== versions[v][i]) throw Error('Incomplete film');
        return bytes;
      } catch (error) {
        if (attempt === retries) throw error;
      } finally {clearTimeout(timer);}
    }
  }

  async function select() {
    const network = navigator.connection;
    let probe;
    const narrow = network?.saveData || ['slow-2g','2g','3g'].includes(network?.effectiveType) ||
      (network?.downlink > 0 && network.downlink < 5);
    version = compact;
    const fast = !narrow && (network?.downlink >= 10 || network?.type === 'ethernet');
    if (fast) {
      version = original;
    } else if (!narrow) {
      // The first picture segment is useful film data on a fast connection.
      const start = performance.now();
      try {
        probe = await fetchPart(original,1,0,600);
        const bytesPerSecond = probe.byteLength * 1000 / Math.max(1,performance.now()-start);
        if (bytesPerSecond >= 1500000) version = original;
      } catch { /* The full-resolution compact version can still be fetched. */ }
    }
    sizes = versions[version];
    parts = new Array(sizes.length);
    total = sizes.reduce((n,size) => n + size,0);
    startedAt = performance.now();
    if (version === original && probe) {
      parts[1] = probe;
      received += probe.byteLength;
    }
  }

  function installBlob() {
    if (blobURL || !total || received !== total) return;
    blobURL = URL.createObjectURL(new Blob(parts,{type:'video/mp4'}));
    if (resumeAt) film.addEventListener('loadedmetadata',() => {film.currentTime = resumeAt;},{once:true});
    film.src = blobURL;
    film.load();
    if (sourceURL) URL.revokeObjectURL(sourceURL);
  }
  function fallBack() {
    if (!wholeFile) resumeAt = film.currentTime;
    wholeFile = true;
    installBlob();
  }

  function hasRunway() {
    if (received === total) return true;
    // The opening is also the most detailed, highest-bitrate part of the film.
    if (!parts[0] || !parts[1] || !parts[2] || !parts[3] || !parts[4]) return false;
    const seconds = Math.max(.25,(performance.now()-startedAt)/1000);
    const rate = received / seconds;
    return (total - received) / rate * 1.55 <= 12;
  }
  function append() {
    if (!parts || !total) return;
    if (wholeFile) {installBlob(); return;}
    if (source.readyState !== 'open') return;
    if (!readyToStream) readyToStream = hasRunway();
    if (!readyToStream) return;
    try {
      if (!buffer) {
        buffer = source.addSourceBuffer(mime[version]);
        buffer.addEventListener('error',fallBack,{once:true});
        buffer.addEventListener('updateend',() => {append(); notify();});
      }
      if (buffer.updating) return;
      if (nextAppend === parts.length) source.endOfStream();
      else if (parts[nextAppend]) buffer.appendBuffer(parts[nextAppend++]);
    } catch {fallBack();}
  }
  film.addEventListener('error',() => {
    if (!blobURL) fallBack();
    else {failed=true;reportFailure();}
  });

  async function warm() {
    if (pending || (total && received === total)) return;
    pending=true; failed=false;
    try {
      if (!parts) await select();
      const queue = sizes.map((_,i)=>i).filter(i=>!parts[i]);
      let cursor=0;
      async function worker() {
        while (!failed && cursor < queue.length) {
          const i=queue[cursor++];
          try {
            parts[i]=await fetchPart(version,i);
            received+=parts[i].byteLength;
            append(); notify();
          } catch {failed=true;}
        }
      }
      await Promise.all([worker(),worker(),worker()]);
      if (received===total && !buffer && (!source || source.readyState!=='open')) fallBack();
    } finally {pending=false;}
    if (failed) reportFailure();
  }
  function retry() {
    if (blobURL && film.error) {failed=false;film.load();}
    else if (failed) warm();
  }
  return {warm,retry,get failed(){return failed;}};
}
