import { useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import { Volume2, VolumeX } from 'lucide-react';
import { SPROUT_IMAGE_URL } from '../data/topics.ts';
import type { StepRewardInfo } from '../types.ts';
import { playRewardChime } from '../utils/rewardSound.ts';

interface StepRewardPopupProps {
  reward: StepRewardInfo | null;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onClose: () => void;
}

function GrowingPlantIllustration({ stage }: { stage: StepRewardInfo['stage'] }) {
  return (
    <motion.div
      initial={{ scale: 0.65, y: 12, opacity: 0 }}
      animate={{ scale: 1, y: 0, opacity: 1 }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      className="w-24 h-24 rounded-3xl bg-[#EDF7EA] border border-[#C6E3C1] flex items-center justify-center shrink-0"
    >
      {stage === 'seed' && (
        <svg viewBox="0 0 64 64" className="w-16 h-16" fill="none" aria-hidden="true">
          <ellipse cx="32" cy="52" rx="18" ry="5" fill="#D7E6D3" />
          <motion.path
            initial={{ scale: 0.7, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.4, delay: 0.1 }}
            d="M32 14C23 23 20 32 20 39C20 46 25.4 51 32 51C38.6 51 44 46 44 39C44 32 41 23 32 14Z"
            fill="#8D5B3E"
            stroke="#5E3A25"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <path d="M32 25V43" stroke="#C79A7B" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      )}

      {stage === 'sprout' && (
        <svg viewBox="0 0 64 64" className="w-16 h-16" fill="none" aria-hidden="true">
          <ellipse cx="32" cy="53" rx="18" ry="5" fill="#D7E6D3" />
          <path d="M32 52V28" stroke="#2E7D32" strokeWidth="4" strokeLinecap="round" />
          <motion.path
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.35, delay: 0.12 }}
            d="M32 31C32 21 23 15 14 15C14 25 21 31 32 31Z"
            fill="#4CAF50"
            stroke="#1F5E24"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <motion.path
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.35, delay: 0.18 }}
            d="M32 28C32 18 41 12 50 12C50 22 43 28 32 28Z"
            fill="#66BB6A"
            stroke="#1F5E24"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
        </svg>
      )}

      {stage === 'leaf' && (
        <svg viewBox="0 0 64 64" className="w-16 h-16" fill="none" aria-hidden="true">
          <ellipse cx="32" cy="54" rx="18" ry="5" fill="#D7E6D3" />
          <path d="M32 53V18" stroke="#2E7D32" strokeWidth="4" strokeLinecap="round" />
          <path
            d="M32 41C21 41 14 34 14 25C23 25 32 31 32 41Z"
            fill="#43A047"
            stroke="#1F5E24"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <path
            d="M32 36C43 36 50 29 50 20C41 20 32 26 32 36Z"
            fill="#66BB6A"
            stroke="#1F5E24"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <motion.path
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.35, delay: 0.15 }}
            d="M32 21C26 16 27 10 32 7C37 10 38 16 32 21Z"
            fill="#81C784"
            stroke="#1F5E24"
            strokeWidth="2.2"
          />
        </svg>
      )}

      {stage === 'bud' && (
        <svg viewBox="0 0 64 64" className="w-16 h-16" fill="none" aria-hidden="true">
          <ellipse cx="32" cy="55" rx="18" ry="4.5" fill="#D7E6D3" />
          <path d="M32 54V30" stroke="#2E7D32" strokeWidth="4" strokeLinecap="round" />
          <path
            d="M32 45C23 45 17 40 17 33C25 33 32 38 32 45Z"
            fill="#4CAF50"
            stroke="#1F5E24"
            strokeWidth="2.2"
          />
          <path
            d="M32 45C41 45 47 40 47 33C39 33 32 38 32 45Z"
            fill="#66BB6A"
            stroke="#1F5E24"
            strokeWidth="2.2"
          />
          <motion.path
            initial={{ scale: 0.6, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.4, delay: 0.14 }}
            d="M32 10C24 17 22 26 26 32C29 34 35 34 38 32C42 26 40 17 32 10Z"
            fill="#F48FB1"
            stroke="#AD1457"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
        </svg>
      )}

      {stage === 'flower' && (
        <svg viewBox="0 0 64 64" className="w-16 h-16" fill="none" aria-hidden="true">
          <ellipse cx="32" cy="56" rx="18" ry="4.5" fill="#D7E6D3" />
          <path d="M32 55V35" stroke="#2E7D32" strokeWidth="4" strokeLinecap="round" />
          <path
            d="M32 48C24 48 19 44 19 38C26 38 32 42 32 48Z"
            fill="#4CAF50"
            stroke="#1F5E24"
            strokeWidth="2"
          />
          <path
            d="M32 48C40 48 45 44 45 38C38 38 32 42 32 48Z"
            fill="#66BB6A"
            stroke="#1F5E24"
            strokeWidth="2"
          />
          <motion.g
            initial={{ scale: 0.5, rotate: -18, opacity: 0 }}
            animate={{ scale: 1, rotate: 0, opacity: 1 }}
            transition={{ duration: 0.48, ease: [0.16, 1, 0.3, 1] }}
            style={{ transformOrigin: '32px 24px' }}
          >
            <circle cx="32" cy="14" r="7" fill="#F8BBD0" stroke="#C2185B" strokeWidth="2" />
            <circle cx="42" cy="21" r="7" fill="#F8BBD0" stroke="#C2185B" strokeWidth="2" />
            <circle cx="22" cy="21" r="7" fill="#F8BBD0" stroke="#C2185B" strokeWidth="2" />
            <circle cx="38" cy="31" r="6.8" fill="#F8BBD0" stroke="#C2185B" strokeWidth="2" />
            <circle cx="26" cy="31" r="6.8" fill="#F8BBD0" stroke="#C2185B" strokeWidth="2" />
            <circle cx="32" cy="23.5" r="6.5" fill="#FDE047" stroke="#CA8A04" strokeWidth="2" />
          </motion.g>
        </svg>
      )}
    </motion.div>
  );
}

export function StepRewardPopup({
  reward,
  soundEnabled,
  onToggleSound,
  onClose,
}: StepRewardPopupProps) {
  const soundEnabledRef = useRef(soundEnabled);
  soundEnabledRef.current = soundEnabled;

  // Play optional gentle chime when pop-up opens (only if sound is enabled)
  useEffect(() => {
    if (!reward) return;
    if (soundEnabledRef.current) {
      playRewardChime(Boolean(reward.isFinalFlower));
    }
  }, [reward]);

  // Auto-close after 3 seconds without showing any countdown timer
  useEffect(() => {
    if (!reward) return;
    const timeoutId = window.setTimeout(() => {
      onClose();
    }, 3000);
    return () => window.clearTimeout(timeoutId);
  }, [reward, onClose]);

  if (!reward) return null;

  const handleToggleSpeaker = () => {
    const willEnable = !soundEnabled;
    onToggleSound();
    if (willEnable) {
      playRewardChime(Boolean(reward.isFinalFlower));
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="reward-popup-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45 backdrop-blur-[2px]"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.92, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
        className="relative w-full max-w-md bg-white border border-[#CFE2CB] rounded-3xl p-6 sm:p-8 shadow-xl text-center space-y-5"
      >
        {/* Small speaker button (sound OFF by default) */}
        <button
          type="button"
          onClick={handleToggleSpeaker}
          aria-label={soundEnabled ? 'Turn reward sound off' : 'Turn reward sound on'}
          title={soundEnabled ? 'Sound on' : 'Sound off'}
          className="absolute top-4 right-4 w-10 h-10 rounded-xl bg-[#F2F7F0] hover:bg-[#E4EFE1] text-[#3C5640] flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2E7D32]"
        >
          {soundEnabled ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
        </button>

        {/* Step Label */}
        <p className="text-xs font-bold text-[#2E7D32] tabular-nums">
          Step {reward.stepNumber} Complete · {reward.stageLabel} {reward.stageEmoji}
        </p>

        {/* Sprout + Growing Plant Stage */}
        <div className="flex items-center justify-center gap-4">
          <div className="w-20 h-20 rounded-2xl bg-[#F4F9F2] border border-[#DCE7D9] overflow-hidden shrink-0">
            <img
              src={SPROUT_IMAGE_URL}
              alt="Sprout cheering"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
          <GrowingPlantIllustration stage={reward.stage} />
        </div>

        {/* Fixed English Praise + Small Korean Line */}
        <div className="space-y-1.5">
          <h2
            id="reward-popup-title"
            className="text-2xl font-bold text-[#1D2B1F] leading-snug"
          >
            {reward.messageEn}
          </h2>
          <p className="text-sm font-medium text-[#556958]">{reward.messageKo}</p>
        </div>

        {/* Water Drop Sticker(s) */}
        <motion.div
          initial={{ scale: 0.85, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.3, delay: 0.12 }}
          className="rounded-2xl bg-[#F0F9FF] border border-[#BAE6FD] px-4 py-3 inline-flex flex-col items-center gap-1"
        >
          {reward.isFinalFlower ? (
            <>
              <div className="flex items-center gap-1.5 text-2xl" aria-label="5 water drops collected">
                <span>💧</span>
                <span>💧</span>
                <span>💧</span>
                <span>💧</span>
                <span>💧</span>
              </div>
              <span className="text-xs font-bold text-[#0369A1] tabular-nums">
                5 / 5 water drops collected · Full flower 🌸
              </span>
            </>
          ) : (
            <>
              <div className="flex items-center gap-2 text-lg font-bold text-[#0369A1]">
                <span className="text-2xl" aria-hidden="true">💧</span>
                <span>+1 water drop!</span>
              </div>
              <span className="text-xs font-medium text-[#0284C7] tabular-nums">
                {reward.dropsCollected} / 5 drops for this topic
              </span>
            </>
          )}
        </motion.div>

        {/* One Large Green OK! Button */}
        <div>
          <button
            type="button"
            onClick={onClose}
            className="w-full min-h-[54px] px-6 py-3 rounded-2xl bg-[#2E7D32] hover:bg-[#236527] text-white font-bold text-lg transition-colors cursor-pointer shadow-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2E7D32]"
          >
            OK!
          </button>
        </div>
      </motion.div>
    </div>
  );
}
