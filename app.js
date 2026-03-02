const promptInput = document.getElementById('prompt');
const widthInput = document.getElementById('width');
const heightInput = document.getElementById('height');
const seedInput = document.getElementById('seed');
const voiceBtn = document.getElementById('voiceBtn');
const generateBtn = document.getElementById('generateBtn');
const downloadBtn = document.getElementById('downloadBtn');
const statusText = document.getElementById('status');
const resultImage = document.getElementById('image');
const placeholder = document.getElementById('placeholder');

const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
let recognition;
let isListening = false;

const clamp = (value, min, max, fallback) => {
  const parsed = Number(value);
  if (Number.isNaN(parsed)) return fallback;
  return Math.min(max, Math.max(min, parsed));
};

const setStatus = (text) => {
  statusText.textContent = text;
};

if (SpeechRecognition) {
  recognition = new SpeechRecognition();
  recognition.lang = 'en-US';
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;

  recognition.onstart = () => {
    isListening = true;
    voiceBtn.textContent = 'Listening...';
    setStatus('Listening for your prompt...');
  };

  recognition.onresult = (event) => {
    const transcript = event.results[0][0].transcript;
    const current = promptInput.value.trim();
    promptInput.value = current ? `${current} ${transcript}` : transcript;
    setStatus(`Captured voice text: "${transcript}"`);
  };

  recognition.onend = () => {
    isListening = false;
    voiceBtn.textContent = 'Start Voice Input';
  };

  recognition.onerror = (event) => {
    setStatus(`Voice input error: ${event.error}`);
  };
} else {
  voiceBtn.disabled = true;
  voiceBtn.textContent = 'Voice Not Supported';
  setStatus('SpeechRecognition is not supported in this browser. You can still type prompts manually.');
}

voiceBtn.addEventListener('click', () => {
  if (!recognition) return;
  if (isListening) {
    recognition.stop();
  } else {
    recognition.start();
  }
});

downloadBtn.addEventListener('click', () => {
  if (!resultImage.src) return;
  const link = document.createElement('a');
  link.href = resultImage.src;
  link.download = `voice-image-${Date.now()}.png`;
  link.click();
});

generateBtn.addEventListener('click', () => {
  const prompt = promptInput.value.trim();

  if (!prompt) {
    setStatus('Please enter or speak a prompt first.');
    return;
  }

  const width = clamp(widthInput.value, 256, 1536, 1024);
  const height = clamp(heightInput.value, 256, 1536, 1024);
  const seed = seedInput.value.trim() ? clamp(seedInput.value, 0, 99999999, 0) : Math.floor(Math.random() * 1_000_000);

  widthInput.value = String(width);
  heightInput.value = String(height);
  seedInput.value = String(seed);

  const encodedPrompt = encodeURIComponent(prompt);
  const imageUrl = `https://image.pollinations.ai/prompt/${encodedPrompt}?width=${width}&height=${height}&seed=${seed}&nologo=true`;

  setStatus('Generating image...');
  generateBtn.disabled = true;
  downloadBtn.disabled = true;
  placeholder.style.display = 'grid';
  placeholder.textContent = 'Generating image, please wait...';

  const img = new Image();
  img.crossOrigin = 'anonymous';

  img.onload = () => {
    resultImage.src = imageUrl;
    resultImage.style.display = 'block';
    placeholder.style.display = 'none';
    setStatus(`Image generated (${width}×${height}, seed ${seed}).`);
    generateBtn.disabled = false;
    downloadBtn.disabled = false;
  };

  img.onerror = () => {
    setStatus('Failed to generate image. Try another prompt or seed.');
    generateBtn.disabled = false;
    placeholder.style.display = 'grid';
    placeholder.textContent = 'Generation failed. Please try again.';
  };

  img.src = imageUrl;
});
