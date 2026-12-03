import { Home, ShieldCheck } from 'lucide-react';
import type { AppScreen, ScaffoldingLevel } from '../types.ts';

interface TopBarProps {
  currentScreen: AppScreen;
  level: ScaffoldingLevel;
  isTeacher: boolean;
  onGoHome: () => void;
  onOpenTeacherView: () => void;
  onOpenRecords: () => void;
  isSignedIn: boolean;
}

const STEPS = [
  { id: 'step1' as const, num: 1, label: 'Brainstorm', stage: 'seed' as const },
  { id: 'step2' as const, num: 2, label: 'Write', stage: 'sprout' as const },
  { id: 'step3' as const, num: 3, label: 'Check', stage: 'leaf' as const },
  { id: 'step4' as const, num: 4, label: 'Fix', stage: 'bud' as const },
  { id: 'step5' as const, num: 5, label: 'Grow', stage: 'flower' as const },
];

function getStepIndex(screen: AppScreen): number {
  const idx = STEPS.findIndex((s) => s.id === screen);
  return idx;
}

function PlantStageIcon({
  stage,
  active,
  completed,
}: {
  stage: 'seed' | 'sprout' | 'leaf' | 'bud' | 'flower';
  active: boolean;
  completed: boolean;
}) {
  const stroke = active ? '#FFFFFF' : completed ? '#1F6B24' : '#7C8E7E';
  const fill = active ? '#FFFFFF' : completed ? '#2E7D32' : '#A6B7A8';

  if (stage === 'seed') {
    return (
      <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" aria-hidden="true">
        <path
          d="M12 5C9.2 8.2 8 11.4 8 14.2C8 16.9 9.8 19 12 19C14.2 19 16 16.9 16 14.2C16 11.4 14.8 8.2 12 5Z"
          fill={fill}
          fillOpacity={active ? 0.95 : 0.25}
          stroke={stroke}
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <path d="M12 10.5V15.5" stroke={stroke} strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    );
  }

  if (stage === 'sprout') {
    return (
      <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" aria-hidden="true">
        <path d="M12 19V11" stroke={stroke} strokeWidth="1.9" strokeLinecap="round" />
        <path
          d="M12 12C12 9 9.5 7 6.5 7C6.5 10 8.5 12 12 12Z"
          fill={fill}
          fillOpacity={active ? 0.9 : 0.28}
          stroke={stroke}
          strokeWidth="1.7"
          strokeLinejoin="round"
        />
        <path
          d="M12 11C12 8 14.5 6 17.5 6C17.5 9 15.5 11 12 11Z"
          fill={fill}
          fillOpacity={active ? 0.9 : 0.28}
          stroke={stroke}
          strokeWidth="1.7"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (stage === 'leaf') {
    return (
      <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" aria-hidden="true">
        <path d="M12 20V8" stroke={stroke} strokeWidth="1.8" strokeLinecap="round" />
        <path
          d="M12 15C8.5 15 6 12.6 6 9.5C9 9.5 12 11.5 12 15Z"
          fill={fill}
          fillOpacity={active ? 0.85 : 0.25}
          stroke={stroke}
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <path
          d="M12 13C15.5 13 18 10.6 18 7.5C15 7.5 12 9.5 12 13Z"
          fill={fill}
          fillOpacity={active ? 0.85 : 0.25}
          stroke={stroke}
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <path
          d="M12 8C10.5 6.2 10.7 4.4 12 3.5C13.3 4.4 13.5 6.2 12 8Z"
          fill={fill}
          stroke={stroke}
          strokeWidth="1.5"
        />
      </svg>
    );
  }

  if (stage === 'bud') {
    return (
      <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" aria-hidden="true">
        <path d="M12 20V12" stroke={stroke} strokeWidth="1.8" strokeLinecap="round" />
        <path
          d="M12 16C9.3 16 7.5 14.4 7.5 12.2C9.8 12.2 12 13.5 12 16Z"
          stroke={stroke}
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <path
          d="M12 16C14.7 16 16.5 14.4 16.5 12.2C14.2 12.2 12 13.5 12 16Z"
          stroke={stroke}
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <path
          d="M12 4.5C9.5 6.8 9 9.5 10.2 11.5C11.2 12.2 12.8 12.2 13.8 11.5C15 9.5 14.5 6.8 12 4.5Z"
          fill={fill}
          fillOpacity={active ? 0.95 : 0.35}
          stroke={stroke}
          strokeWidth="1.7"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  // flower
  return (
    <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" aria-hidden="true">
      <path d="M12 20V14" stroke={stroke} strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="12" cy="7" r="2.3" fill={fill} fillOpacity={active ? 0.9 : 0.35} stroke={stroke} strokeWidth="1.4" />
      <circle cx="15.3" cy="9.5" r="2.3" fill={fill} fillOpacity={active ? 0.9 : 0.35} stroke={stroke} strokeWidth="1.4" />
      <circle cx="8.7" cy="9.5" r="2.3" fill={fill} fillOpacity={active ? 0.9 : 0.35} stroke={stroke} strokeWidth="1.4" />
      <circle cx="14" cy="12.8" r="2.1" fill={fill} fillOpacity={active ? 0.9 : 0.35} stroke={stroke} strokeWidth="1.4" />
      <circle cx="10" cy="12.8" r="2.1" fill={fill} fillOpacity={active ? 0.9 : 0.35} stroke={stroke} strokeWidth="1.4" />
      <circle cx="12" cy="10.2" r="2" fill={active ? '#FEF08A' : '#EAB308'} stroke={stroke} strokeWidth="1.3" />
    </svg>
  );
}

const LEVEL_ICON: Record<ScaffoldingLevel, string> = {
  1: '🌱',
  2: '🌿',
  3: '🌸',
};

export function TopBar({
  currentScreen,
  level,
  isTeacher,
  onGoHome,
  onOpenTeacherView,
  onOpenRecords,
  isSignedIn,
}: TopBarProps) {
  const activeStepIdx = getStepIndex(currentScreen);

  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-[#DCE7D9]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        {/* Left: Home button */}
        <button
          type="button"
          onClick={onGoHome}
          aria-label="Go to Home screen"
          className="inline-flex items-center gap-2.5 px-3 py-2 rounded-xl text-[#1D2B1F] hover:bg-[#EDF5EA] transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2E7D32]"
        >
          <span className="w-9 h-9 rounded-lg bg-[#EAF4E6] text-[#2E7D32] flex items-center justify-center shrink-0">
            <Home className="w-5 h-5" />
          </span>
          <span className="font-bold text-base sm:text-lg tracking-tight font-[var(--font-display)] hidden sm:inline">
            Grow My Words
          </span>
        </button>

        {/* Center: Plant-shaped 5-step progress bar */}
        <nav aria-label="Writing steps" className="flex items-center gap-1 sm:gap-2 overflow-x-auto py-1">
          {STEPS.map((step, index) => {
            const isActive = activeStepIdx === index;
            const isCompleted = activeStepIdx > index;
            return (
              <div key={step.id} className="flex items-center shrink-0">
                <div
                  className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl transition-colors ${
                    isActive
                      ? 'bg-[#2E7D32] text-white shadow-xs'
                      : isCompleted
                        ? 'bg-[#E6F3E4] text-[#1F5E24]'
                        : 'bg-[#F2F6F1] text-[#647566]'
                  }`}
                  aria-current={isActive ? 'step' : undefined}
                >
                  <PlantStageIcon stage={step.stage} active={isActive} completed={isCompleted} />
                  <span className="text-xs sm:text-sm font-semibold whitespace-nowrap hidden md:inline">
                    {step.num}. {step.label}
                  </span>
                  <span className="text-xs font-semibold tabular-nums md:hidden">{step.num}</span>
                </div>
                {index < STEPS.length - 1 && (
                  <div
                    className={`w-3 sm:w-5 h-0.5 mx-0.5 rounded-full ${
                      isCompleted ? 'bg-[#4CAF50]' : 'bg-[#D7E3D4]'
                    }`}
                    aria-hidden="true"
                  />
                )}
              </div>
            );
          })}
        </nav>

        {/* Right: Level indicator + optional Teacher View (teacher email only) */}
        <div className="flex items-center gap-2.5 shrink-0">
          {isTeacher && (
            <button
              type="button"
              onClick={onOpenTeacherView}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2E7D32] ${
                currentScreen === 'teacher'
                  ? 'bg-[#1D2B1F] text-white'
                  : 'bg-[#EEF3EC] text-[#1D2B1F] hover:bg-[#E0EAE0]'
              }`}
            >
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <span>Teacher View</span>
            </button>
          )}

          {!isTeacher && isSignedIn && currentScreen !== 'records' && currentScreen !== 'start' && (
            <button
              type="button"
              onClick={onOpenRecords}
              className="hidden lg:inline-flex items-center px-3 py-2 text-xs font-semibold text-[#485C4B] hover:text-[#1D2B1F] hover:underline transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              My Records
            </button>
          )}

          <div
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#EEF6EC] border border-[#CFE2CB] text-[#1F5E24] font-semibold text-xs sm:text-sm whitespace-nowrap shrink-0 tabular-nums"
            title={`Current writing support level: Level ${level}`}
          >
            <span>Level {level}</span>
            <span aria-hidden="true">{LEVEL_ICON[level]}</span>
          </div>
        </div>
      </div>
    </header>
  );
}
