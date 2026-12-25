export {};

declare global {
  interface Window {
    webkitAudioContext?: typeof AudioContext;
    __webrtc_active_audio?: HTMLAudioElement | null;
    currentActiveChatId?: string | null;
    SpeechRecognition?: any;
    webkitSpeechRecognition?: any;
  }
}
