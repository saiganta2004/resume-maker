export class VoiceService {
  private synthesis: SpeechSynthesis;
  private recognition: SpeechRecognition | null = null;
  private isSupported: boolean;

  public onSpeechStart?: () => void;
  public onSpeechEnd?: () => void;
  public onListeningStart?: () => void;
  public onListeningEnd?: () => void;
  public onSpeechResult?: (text: string) => void;

  constructor() {
    this.synthesis = window.speechSynthesis;
    this.isSupported = 'webkitSpeechRecognition' in window || 'SpeechRecognition' in window;
    
    if (this.isSupported) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      this.recognition = new SpeechRecognition();
      this.setupRecognition();
    }
  }

  private setupRecognition() {
    if (!this.recognition) return;

    this.recognition.continuous = false;
    this.recognition.interimResults = false;
    this.recognition.lang = 'en-US';

    this.recognition.onstart = () => {
      this.onListeningStart?.();
    };

    this.recognition.onend = () => {
      this.onListeningEnd?.();
    };

    this.recognition.onresult = (event) => {
      const result = event.results[0];
      if (result.isFinal) {
        this.onSpeechResult?.(result[0].transcript);
      }
    };

    this.recognition.onerror = (event) => {
      console.error('Speech recognition error:', event.error);
      this.onListeningEnd?.();
    };
  }

  speak(text: string): void {
    // Cancel any ongoing speech
    this.synthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    
    // Configure voice settings
    utterance.rate = 0.9;
    utterance.pitch = 1;
    utterance.volume = 0.8;

    // Try to use a natural-sounding voice
    const voices = this.synthesis.getVoices();
    const preferredVoice = voices.find(voice => 
      voice.lang.startsWith('en-') && 
      (voice.name.includes('Natural') || voice.name.includes('Enhanced'))
    ) || voices.find(voice => voice.lang.startsWith('en-')) || voices[0];

    if (preferredVoice) {
      utterance.voice = preferredVoice;
    }

    utterance.onstart = () => {
      this.onSpeechStart?.();
    };

    utterance.onend = () => {
      this.onSpeechEnd?.();
    };

    this.synthesis.speak(utterance);
  }

  startListening(): void {
    if (!this.recognition || !this.isSupported) {
      console.warn('Speech recognition not supported');
      return;
    }

    try {
      this.recognition.start();
    } catch (error) {
      console.error('Error starting speech recognition:', error);
    }
  }

  stopListening(): void {
    if (this.recognition) {
      this.recognition.stop();
    }
  }

  stopSpeaking(): void {
    this.synthesis.cancel();
  }

  get isVoiceSupported(): boolean {
    return this.isSupported && 'speechSynthesis' in window;
  }
}

// Extend the Window interface to include speech recognition
declare global {
  interface Window {
    SpeechRecognition: any;
    webkitSpeechRecognition: any;
  }
}