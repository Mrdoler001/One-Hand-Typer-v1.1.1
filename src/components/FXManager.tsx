import { useEffect, useRef } from 'react';
import confetti from 'canvas-confetti';

// Audio Context for better performance and pitch shifting
const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();

const createOscillatorSound = (type: OscillatorType, freq: number, duration: number, vol: number = 0.1) => {
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  
  osc.type = type;
  osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
  
  gain.gain.setValueAtTime(vol, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + duration);
  
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  
  osc.start();
  osc.stop(audioCtx.currentTime + duration);
};

export const playKeystroke = () => {
  // Mechanical switch sound (varied slightly in pitch)
  const baseFreq = 400 + Math.random() * 50; // 400-450Hz
  createOscillatorSound('square', baseFreq, 0.05, 0.05);
};

export const playPowerUp = () => {
  // Power-up sound (Streak 10)
  createOscillatorSound('sine', 800, 0.1, 0.1);
  setTimeout(() => createOscillatorSound('sine', 1200, 0.2, 0.1), 100);
};

export const playElectricAura = () => {
  // Electric Aura (Streak 50)
  createOscillatorSound('sawtooth', 200, 0.5, 0.05);
  setTimeout(() => createOscillatorSound('sawtooth', 300, 0.5, 0.05), 100);
};

export const playError = () => {
  // Glass breaking / Error buzzer
  createOscillatorSound('sawtooth', 150, 0.3, 0.2);
  setTimeout(() => createOscillatorSound('square', 100, 0.3, 0.2), 50);
};

export const triggerPerfectWordParticles = (x: number, y: number) => {
  confetti({
    particleCount: 30,
    spread: 60,
    origin: { x: x / window.innerWidth, y: y / window.innerHeight },
    colors: ['#FFD700', '#FFA500', '#FFF8DC'],
    disableForReducedMotion: true,
    zIndex: 1000
  });
};

export const playLevelComplete = (isPlatinum: boolean) => {
  if (isPlatinum) {
    // Epic fanfare for Platinum
    createOscillatorSound('sine', 523.25, 0.2, 0.2); // C5
    setTimeout(() => createOscillatorSound('sine', 659.25, 0.2, 0.2), 150); // E5
    setTimeout(() => createOscillatorSound('sine', 783.99, 0.2, 0.2), 300); // G5
    setTimeout(() => createOscillatorSound('sine', 1046.50, 0.5, 0.3), 450); // C6
    
    confetti({
      particleCount: 150,
      spread: 100,
      origin: { y: 0.6 },
      colors: ['#E5E7EB', '#9CA3AF', '#60A5FA', '#FFFFFF'],
      zIndex: 2000
    });
  } else {
    // Standard win sound
    createOscillatorSound('sine', 440, 0.1, 0.1);
    setTimeout(() => createOscillatorSound('sine', 880, 0.3, 0.1), 100);
    
    confetti({
      particleCount: 80,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#FBBF24', '#F59E0B', '#D97706'],
      zIndex: 2000
    });
  }
};

export const triggerStreakFire = () => {
  const root = document.getElementById('root');
  if (root) {
    root.classList.add('streak-fire');
    setTimeout(() => root.classList.remove('streak-fire'), 1000);
  }
};

export const triggerScreenShake = (intensity: number) => {
  const root = document.getElementById('root');
  if (root) {
    const shakeAmount = Math.min(intensity * 5, 40); // Increased max shake
    const duration = 200;
    const startTime = Date.now();
    
    const shake = () => {
      const elapsed = Date.now() - startTime;
      if (elapsed < duration) {
        const currentAmount = shakeAmount * (1 - elapsed / duration);
        root.style.transform = `translate(${Math.random() * currentAmount - currentAmount/2}px, ${Math.random() * currentAmount - currentAmount/2}px)`;
        requestAnimationFrame(shake);
      } else {
        root.style.transform = 'translate(0, 0)';
      }
    };
    
    shake();
  }
};

export const FXManager = () => {
  return (
    <style>{`
      @keyframes streak-fire-pulse {
        0% { box-shadow: inset 0 0 0px transparent; }
        50% { box-shadow: inset 0 0 100px rgba(239, 68, 68, 0.3); }
        100% { box-shadow: inset 0 0 0px transparent; }
      }
      .streak-fire {
        animation: streak-fire-pulse 1s ease-out;
      }
    `}</style>
  );
};

