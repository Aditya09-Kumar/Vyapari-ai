/**
 * Vyapari AI - Multilingual Voice Engine & Audio Visualizer
 * Powered by Web Speech Recognition, SpeechSynthesis, and Web Audio API
 */

class VyapariVoiceEngine {
  constructor() {
    this.recognition = null;
    this.isListening = false;
    this.currentLanguage = 'hi-IN'; // Default Hindi
    this.isMuted = false;
    this.speechRate = 1.0;
    
    // Audio Context & Analyser for visualizer
    this.audioCtx = null;
    this.analyser = null;
    this.dataArray = null;
    this.mediaStream = null;
    this.animFrameId = null;
    this.canvas = null;
    this.canvasCtx = null;

    // Callbacks
    this.onTranscriptUpdate = null;
    this.onStateChange = null;
    this.onError = null;

    this.supportedLanguages = [
      { code: 'hi-IN', label: 'हिंदी (Hindi)', flag: '🇮🇳' },
      { code: 'en-IN', label: 'English (India / Hinglish)', flag: '🇮🇳' },
      { code: 'mr-IN', label: 'मराठी (Marathi)', flag: '🇮🇳' },
      { code: 'te-IN', label: 'తెలుగు (Telugu)', flag: '🇮🇳' },
      { code: 'kn-IN', label: 'ಕನ್ನಡ (Kannada)', flag: '🇮🇳' }
    ];

    this.initSpeechRecognition();
  }

  initSpeechRecognition() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      console.warn('SpeechRecognition API not supported in this browser. Using simulation / text fallback.');
      return;
    }

    this.recognition = new SpeechRecognition();
    this.recognition.continuous = false; // single utterance per command for clean transactions
    this.recognition.interimResults = true;
    this.recognition.lang = this.currentLanguage;

    this.recognition.onstart = () => {
      this.isListening = true;
      if (this.onStateChange) this.onStateChange('LISTENING');
      this.startVisualizer();
    };

    this.recognition.onresult = (event) => {
      let interimTranscript = '';
      let finalTranscript = '';

      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          finalTranscript += event.results[i][0].transcript;
        } else {
          interimTranscript += event.results[i][0].transcript;
        }
      }

      if (this.onTranscriptUpdate) {
        this.onTranscriptUpdate({
          interim: interimTranscript,
          final: finalTranscript,
          isFinal: finalTranscript.length > 0
        });
      }
    };

    this.recognition.onerror = (event) => {
      console.warn('Speech recognition error:', event.error);
      this.isListening = false;
      this.stopVisualizer();
      if (this.onError) this.onError(event.error);
      if (this.onStateChange) this.onStateChange('IDLE');
    };

    this.recognition.onend = () => {
      this.isListening = false;
      this.stopVisualizer();
      if (this.onStateChange) this.onStateChange('IDLE');
    };
  }

  setLanguage(langCode) {
    this.currentLanguage = langCode;
    if (this.recognition) {
      this.recognition.lang = langCode;
    }
  }

  toggleListening() {
    if (this.isListening) {
      this.stopListening();
    } else {
      this.startListening();
    }
  }

  startListening() {
    if (!this.recognition) {
      if (this.onError) {
        this.onError('no-speech-support');
      }
      return;
    }

    try {
      this.recognition.lang = this.currentLanguage;
      this.recognition.start();
    } catch (e) {
      console.warn('Error starting speech recognition:', e);
      // Restart if already running
      try {
        this.recognition.stop();
        setTimeout(() => this.recognition.start(), 200);
      } catch (err) {
        if (this.onError) this.onError(err.message);
      }
    }
  }

  stopListening() {
    if (this.recognition && this.isListening) {
      try {
        this.recognition.stop();
      } catch (e) {
        console.warn('Error stopping speech recognition:', e);
      }
    }
    this.isListening = false;
    this.stopVisualizer();
    if (this.onStateChange) this.onStateChange('IDLE');
  }

  // --- Visualizer using Web Audio API / Fallback Wave Generator ---
  attachCanvas(canvasElement) {
    this.canvas = canvasElement;
    this.canvasCtx = canvasElement.getContext('2d');
  }

  async startVisualizer() {
    if (!this.canvas) return;

    // Try real microphone stream
    try {
      if (!this.audioCtx) {
        const AudioCtxClass = window.AudioContext || window.webkitAudioContext;
        this.audioCtx = new AudioCtxClass();
      }
      if (this.audioCtx.state === 'suspended') {
        await this.audioCtx.resume();
      }

      if (!this.mediaStream && navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        this.mediaStream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
        const source = this.audioCtx.createMediaStreamSource(this.mediaStream);
        this.analyser = this.audioCtx.createAnalyser();
        this.analyser.fftSize = 64;
        source.connect(this.analyser);
        this.dataArray = new Uint8Array(this.analyser.frequencyBinCount);
      }
    } catch (e) {
      // Audio capture permission denied or not available; we will use realistic simulated wave
      this.analyser = null;
    }

    this.renderWave();
  }

  renderWave() {
    if (!this.canvas || !this.canvasCtx) return;
    const ctx = this.canvasCtx;
    const width = this.canvas.width;
    const height = this.canvas.height;
    let phase = 0;

    const draw = () => {
      if (!this.isListening) {
        // Draw flat resting wave
        ctx.clearRect(0, 0, width, height);
        ctx.beginPath();
        ctx.moveTo(0, height / 2);
        ctx.lineTo(width, height / 2);
        ctx.strokeStyle = '#05966940';
        ctx.lineWidth = 2;
        ctx.stroke();
        return;
      }

      this.animFrameId = requestAnimationFrame(draw);
      ctx.clearRect(0, 0, width, height);

      let values = [];
      if (this.analyser && this.dataArray) {
        this.analyser.getByteFrequencyData(this.dataArray);
        values = Array.from(this.dataArray);
      } else {
        // Simulated voice rhythm
        phase += 0.08;
        values = Array.from({ length: 32 }, (_, i) => {
          return 40 + Math.sin(phase + i * 0.4) * 35 + Math.cos(phase * 1.5 + i * 0.2) * 25;
        });
      }

      // Draw active multi-layered animated sound bars / waves
      const barCount = 28;
      const barWidth = Math.floor(width / barCount) - 3;

      for (let i = 0; i < barCount; i++) {
        const valIndex = Math.floor((i / barCount) * values.length);
        const intensity = (values[valIndex] || 20) / 255;
        const barHeight = Math.max(6, intensity * (height - 8));
        const x = i * (barWidth + 3) + 4;
        const y = (height - barHeight) / 2;

        const gradient = ctx.createLinearGradient(0, y, 0, y + barHeight);
        gradient.addColorStop(0, '#10b981'); // Emerald 500
        gradient.addColorStop(1, '#047857'); // Emerald 700

        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.roundRect(x, y, barWidth, barHeight, [3]);
        ctx.fill();
      }
    };

    draw();
  }

  stopVisualizer() {
    if (this.animFrameId) {
      cancelAnimationFrame(this.animFrameId);
      this.animFrameId = null;
    }
    if (this.canvas && this.canvasCtx) {
      this.canvasCtx.clearRect(0, 0, this.canvas.width, this.canvas.height);
      // Flat idle line
      this.canvasCtx.beginPath();
      this.canvasCtx.moveTo(0, this.canvas.height / 2);
      this.canvasCtx.lineTo(this.canvas.width, this.canvas.height / 2);
      this.canvasCtx.strokeStyle = '#05966930';
      this.canvasCtx.lineWidth = 2;
      this.canvasCtx.stroke();
    }
  }

  // --- Text-To-Speech (TTS) ---
  speak(text, lang = null) {
    if (this.isMuted || !text) return;
    if (!('speechSynthesis' in window)) return;

    // Cancel current speaking
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang || this.currentLanguage;
    utterance.rate = this.speechRate;

    // Try to find matching regional voice
    const voices = window.speechSynthesis.getVoices();
    const targetLang = utterance.lang.toLowerCase();
    const matchingVoice = voices.find(v => v.lang.toLowerCase().replace('_', '-') === targetLang) ||
                          voices.find(v => v.lang.toLowerCase().startsWith(targetLang.split('-')[0])) ||
                          voices.find(v => v.lang.includes('IN') || v.name.includes('India'));

    if (matchingVoice) {
      utterance.voice = matchingVoice;
    }

    window.speechSynthesis.speak(utterance);
  }

  toggleMute() {
    this.isMuted = !this.isMuted;
    if (this.isMuted && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    return this.isMuted;
  }
}

window.vyapariVoice = new VyapariVoiceEngine();
