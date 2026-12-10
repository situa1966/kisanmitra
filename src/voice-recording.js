export const recordingSeconds = 15;

export function voiceRecorder(stream) {
  const types = ['audio/webm;codecs=opus', 'audio/mp4', 'audio/webm'];
  const mimeType = types.find(type => MediaRecorder.isTypeSupported?.(type));
  return mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);
}

// Normalize Chrome and Safari recordings to a small, Gemini-compatible mono WAV.
export async function encodeVoice(blob) {
  const Context = window.AudioContext || window.webkitAudioContext;
  const OfflineContext = window.OfflineAudioContext || window.webkitOfflineAudioContext;
  const source = new Context();
  let audio;
  try {
    audio = await source.decodeAudioData(await blob.arrayBuffer());
  } finally {
    await source.close();
  }
  const sampleRate = 16_000;
  const count = Math.min(Math.ceil(audio.duration * sampleRate), sampleRate * recordingSeconds);
  if (!count) throw Error('Empty recording');
  const offline = new OfflineContext(1, count, sampleRate);
  const node = offline.createBufferSource();
  node.buffer = audio;
  node.connect(offline.destination);
  node.start();
  const samples = (await offline.startRendering()).getChannelData(0);
  const wave = new ArrayBuffer(44 + count * 2);
  const view = new DataView(wave);
  for (const [offset, label] of [[0, 'RIFF'], [8, 'WAVE'], [12, 'fmt '], [36, 'data']]) {
    for (let index = 0; index < label.length; index++) view.setUint8(offset + index, label.charCodeAt(index));
  }
  for (const [offset, value] of [[4, wave.byteLength - 8], [16, 16], [24, sampleRate], [28, sampleRate * 2], [40, count * 2]]) {
    view.setUint32(offset, value, true);
  }
  for (const [offset, value] of [[20, 1], [22, 1], [32, 2], [34, 16]]) view.setUint16(offset, value, true);
  for (let index = 0; index < count; index++) {
    view.setInt16(44 + index * 2, Math.max(-1, Math.min(1, samples[index])) * 32767, true);
  }
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve({ mimeType: 'audio/wav', data: reader.result.split(',')[1] });
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(new Blob([wave], { type: 'audio/wav' }));
  });
}
