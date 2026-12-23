'use strict';

// Each file is a consecutive piece of the same fragmented MP4, including both
// original tracks. Streaming and the complete-file fallback consume the same bytes.
function prepareOriginalMovie(film, notify, reportFailure) {
  const sizes = [1354, 463312, 504892, 440296, 505958, 460828, 514545, 466912, 519399, 460572, 509513, 511022, 408808, 477757, 380733, 506817, 521629, 379789, 431295, 417661, 430379, 443769, 497640, 518380, 468898, 468067, 469257, 479155, 481527, 483045, 466573, 467753, 473383, 495608, 517517, 490252, 425616, 497019, 494844, 457095, 521542, 390669, 298763, 246729, 303667, 200535, 182971, 165719, 173352, 48149, 3078];
  const total = sizes.reduce((sum, size) => sum + size, 0);
  const parts = new Array(sizes.length);
  const mime = 'video/mp4; codecs="avc1.640029,mp4a.40.2"';
  const Media = [window.MediaSource, window.ManagedMediaSource].find(m => m?.isTypeSupported(mime));
  let received = 0, nextAppend = 0, source, buffer, sourceURL;
  let wholeFile = !Media, blobInstalled = false, downloading = false;
  let downloadStarted = 0, problem = false, resumeAt = 0;

  function installBlob() {
    if (blobInstalled || received !== total) return;
    blobInstalled = true;
    const url = URL.createObjectURL(new Blob(parts, {type:'video/mp4'}));
    if (resumeAt > 0) film.addEventListener('loadedmetadata', () => {film.currentTime = resumeAt;}, {once:true});
    film.src = url;
    if (sourceURL) URL.revokeObjectURL(sourceURL);
    film.load();
  }
  function useWholeFile() {
    if (!wholeFile) {
      resumeAt = film.currentTime;
      wholeFile = true;
      film.pause();
    }
    installBlob();
    notify();
  }
  function append() {
    if (wholeFile) { installBlob(); return; }
    if (!buffer || buffer.updating || source.readyState !== 'open') return;
    try {
      if (nextAppend === parts.length) source.endOfStream();
      else if (parts[nextAppend]) buffer.appendBuffer(parts[nextAppend++]);
    } catch { useWholeFile(); }
  }
  if (Media) {
    source = new Media();
    source.addEventListener('sourceopen', () => {
      if (wholeFile || buffer) return;
      try {
        buffer = source.addSourceBuffer(mime);
        buffer.addEventListener('error', useWholeFile, {once:true});
        buffer.addEventListener('updateend', () => {append(); notify();});
        append();
      } catch { useWholeFile(); }
    });
    sourceURL = URL.createObjectURL(source);
    film.src = sourceURL;
  }
  film.addEventListener('error', () => {
    if (!blobInstalled) useWholeFile();
    else {problem = true; reportFailure();}
  });
  async function getPiece(i) {
    const url = 'media/original/p' + i + '.mp4';
    for (let attempt=0; ; attempt++) {
      const abort = new AbortController();
      const timer = setTimeout(() => abort.abort(), 30000);
      try {
        const response = await fetch(url,{signal:abort.signal,cache:attempt?'reload':'default'});
        if (!response.ok) throw Error('Could not load film');
        const bytes = await response.arrayBuffer();
        if (bytes.byteLength !== sizes[i]) throw Error('Incomplete film');
        return bytes;
      } catch (error) {
        if (attempt === 2) throw error;
      } finally {clearTimeout(timer);}
    }
  }
  async function warm() {
    if (downloading) return;
    downloading = true; problem = false;
    if (!downloadStarted) downloadStarted = performance.now();
    const missing = sizes.map((_,i)=>i).filter(i=>!parts[i]);
    let cursor = 0;
    async function worker() {
      while (cursor < missing.length && !problem) {
        const i = missing[cursor++];
        try {
          parts[i] = await getPiece(i);
        } catch {problem = true; return;}
        received += parts[i].byteLength;
        append(); notify();
      }
    }
    await Promise.all([worker(),worker(),worker()]);
    downloading = false;
    if (problem) reportFailure();
    else if (received === total && Media && (!buffer || source.readyState === 'closed')) useWholeFile();
  }
  function canRoll() {
    if (problem || film.readyState < 2 || (wholeFile && !blobInstalled)) return false;
    const t = film.currentTime;
    let ahead = 0;
    for (let i=0; i<film.buffered.length; i++) {
      if (film.buffered.start(i) <= t + .18 && film.buffered.end(i) >= t)
        ahead = Math.max(ahead, film.buffered.end(i) - t);
    }
    if (received === total) return ahead >= .4 || (film.duration - t < .55 && ahead > 0);
    const rate = received / Math.max(.25,(performance.now()-downloadStarted)/1000);
    const estimatedRemaining = 1.3 * (total-received)/Math.max(1,rate);
    return ahead >= 1.4 && estimatedRemaining < Math.max(0,15 - t - 1.5);
  }
  function retry() {
    if (blobInstalled && film.error) {
      problem = false;
      const t=film.currentTime;
      film.addEventListener('loadedmetadata',()=>{film.currentTime=t;},{once:true});
      film.load();
    } else if (problem && !downloading) warm();
  }
  function rescue() {
    if (!wholeFile && received === total) useWholeFile();
  }
  return {warm,retry,canRoll,rescue,get failed(){return problem;},get percent(){return Math.floor(100*received/total);}};
}
