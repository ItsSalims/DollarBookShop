/* FaceMatch — browser-only facial similarity checker
 * Uses face-api.js (vladmandic fork). All processing happens locally.
 */

// Model weights are loaded from the same CDN package as the library.
const MODEL_URL = "https://cdn.jsdelivr.net/npm/@vladmandic/face-api@1.7.13/model/";

// Holds the 128-d face descriptor for each slot ("A" / "B").
const descriptors = { A: null, B: null };

// --- DOM refs ---
const loader = document.getElementById("loader");
const loaderText = document.getElementById("loaderText");
const appUI = document.getElementById("app-ui");
const compareBtn = document.getElementById("compareBtn");
const result = document.getElementById("result");
const errorBox = document.getElementById("errorBox");
const meterArc = document.getElementById("meterArc");
const percentValue = document.getElementById("percentValue");
const verdict = document.getElementById("verdict");

const RING_CIRCUMFERENCE = 2 * Math.PI * 52; // matches r=52 in the SVG

// ---------------------------------------------------------------------------
// 1. Load the models
// ---------------------------------------------------------------------------
async function loadModels() {
  try {
    await faceapi.nets.ssdMobilenetv1.loadFromUri(MODEL_URL);
    await faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL);
    await faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL);
    loader.classList.add("hidden");
    appUI.classList.remove("hidden");
  } catch (err) {
    loaderText.textContent =
      "Could not load the face-recognition models. Please check your internet connection and reload the page.";
    console.error(err);
  }
}

// ---------------------------------------------------------------------------
// 2. Handle a photo being selected
// ---------------------------------------------------------------------------
function setupSlot(slot) {
  const input = document.getElementById("file" + slot);
  const preview = document.getElementById("preview" + slot);
  const status = document.getElementById("status" + slot);

  input.addEventListener("change", async () => {
    const file = input.files && input.files[0];
    if (!file) return;

    hideError();
    result.classList.add("hidden");
    descriptors[slot] = null;
    updateCompareButton();

    // Show preview
    const url = URL.createObjectURL(file);
    preview.innerHTML = `<img alt="Selected photo ${slot}" src="${url}" />`;
    preview.classList.add("filled");

    status.className = "card-status";
    status.textContent = "Detecting face…";

    try {
      const img = await loadImage(url);
      const detection = await faceapi
        .detectSingleFace(img)
        .withFaceLandmarks()
        .withFaceDescriptor();

      if (!detection) {
        status.className = "card-status err";
        status.textContent = "No face found — try another photo";
        return;
      }

      descriptors[slot] = detection.descriptor;
      status.className = "card-status ok";
      status.textContent = "✓ Face detected";
    } catch (err) {
      console.error(err);
      status.className = "card-status err";
      status.textContent = "Error reading this photo";
    } finally {
      updateCompareButton();
    }
  });
}

function loadImage(url) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = url;
  });
}

// ---------------------------------------------------------------------------
// 3. Compare
// ---------------------------------------------------------------------------
function updateCompareButton() {
  compareBtn.disabled = !(descriptors.A && descriptors.B);
}

compareBtn.addEventListener("click", () => {
  if (!descriptors.A || !descriptors.B) return;

  // Euclidean distance: 0 = identical, ~0.6 is the usual "same person" threshold.
  const distance = faceapi.euclideanDistance(descriptors.A, descriptors.B);

  // Map distance to an intuitive 0–100% similarity score.
  // distance 0 -> 100%, distance >= 1.0 -> 0%.
  const similarity = Math.max(0, Math.min(100, (1 - distance) * 100));
  showResult(Math.round(similarity));
});

function showResult(percent) {
  result.classList.remove("hidden");

  // Animate the ring
  const offset = RING_CIRCUMFERENCE * (1 - percent / 100);
  meterArc.style.strokeDashoffset = offset;

  // Color + verdict bands
  let color, message;
  if (percent >= 70) {
    color = getCss("--good");
    message = "High visual similarity 👀";
  } else if (percent >= 45) {
    color = getCss("--warn");
    message = "Moderate visual similarity";
  } else {
    color = getCss("--bad");
    message = "Low visual similarity";
  }
  meterArc.style.stroke = color;
  verdict.textContent = message;
  verdict.style.color = color;

  // Count-up animation for the number
  animateNumber(percent);
}

function animateNumber(target) {
  const duration = 900;
  const start = performance.now();
  function tick(now) {
    const t = Math.min(1, (now - start) / duration);
    percentValue.textContent = Math.round(target * t);
    if (t < 1) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
function getCss(varName) {
  return getComputedStyle(document.documentElement).getPropertyValue(varName).trim();
}
function hideError() {
  errorBox.classList.add("hidden");
  errorBox.textContent = "";
}

// Init the ring dash length so the animation works correctly.
meterArc.style.strokeDasharray = RING_CIRCUMFERENCE;
meterArc.style.strokeDashoffset = RING_CIRCUMFERENCE;

setupSlot("A");
setupSlot("B");
loadModels();
