// Export subsystem (WebCodecs H.264+AAC MP4 faststart & MediaRecorder fallback).
export const canUseWebCodecs = () => typeof window !== 'undefined' && !!(window.VideoEncoder && window.VideoFrame && window.OfflineAudioContext && window.AudioEncoder && window.AudioData);
