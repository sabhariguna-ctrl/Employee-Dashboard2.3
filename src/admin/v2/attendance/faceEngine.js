// Face recognition in the browser (face-api, models loaded once from CDN on first use).
// Produces a 128-number "descriptor" per face; two descriptors of the same person
// are usually < 0.5 apart.
const MODEL_URL = "https://cdn.jsdelivr.net/npm/@vladmandic/face-api@1.7.15/model";
let api = null;
let loading = null;

export async function loadFaceEngine() {
  if (api) return api;
  if (!loading) {
    loading = (async () => {
      const faceapi = await import("@vladmandic/face-api");
      try {
        await faceapi.tf.setBackend("webgl");
        await faceapi.tf.ready();
      } catch {
        /* falls back to the default backend */
      }
      await Promise.all([
        faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
        faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL),
        faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL),
      ]);
      api = faceapi;
      return api;
    })().catch((e) => {
      loading = null;
      throw e;
    });
  }
  return loading;
}

// → { descriptor: number[128], box, score } or null
export async function detectFace(input) {
  const faceapi = await loadFaceEngine();
  const result = await faceapi
    .detectSingleFace(input, new faceapi.TinyFaceDetectorOptions({ inputSize: 320, scoreThreshold: 0.5 }))
    .withFaceLandmarks()
    .withFaceDescriptor();
  if (!result) return null;
  return { descriptor: Array.from(result.descriptor), box: result.detection.box, score: result.detection.score };
}

export const faceDistance = (a, b) => {
  if (!a || !b || a.length !== b.length) return null;
  let s = 0;
  for (let i = 0; i < a.length; i++) s += (a[i] - b[i]) ** 2;
  return Math.sqrt(s);
};

// distance → friendly match % (0.6+ = 0 %, 0.25 = ~100 %)
export const matchPercent = (d) => (d == null ? null : Math.max(0, Math.min(100, Math.round(((0.6 - d) / 0.35) * 100))));
