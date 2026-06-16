'use client'

interface StepControlsProps {
  currentStep: number
  totalSteps: number
  isPlaying: boolean
  onPlay: () => void
  onPause: () => void
  onStepForward: () => void
  onStepBack: () => void
  onReset: () => void
}

export function StepControls({
  currentStep,
  totalSteps,
  isPlaying,
  onPlay,
  onPause,
  onStepForward,
  onStepBack,
  onReset,
}: StepControlsProps) {
  return (
    <div className="flex items-center gap-2">
      <button onClick={onReset} className="rounded-md border border-border px-3 py-1.5 text-xs hover:bg-accent">
        Reset
      </button>
      <button onClick={onStepBack} className="rounded-md border border-border px-3 py-1.5 text-xs hover:bg-accent">
        ← Step
      </button>
      <button
        onClick={isPlaying ? onPause : onPlay}
        className={`rounded-md px-4 py-1.5 text-xs font-medium ${
          isPlaying ? 'bg-red-500/10 text-red-400' : 'bg-green-500/10 text-green-400'
        }`}
      >
        {isPlaying ? 'Pause' : 'Play'}
      </button>
      <button onClick={onStepForward} className="rounded-md border border-border px-3 py-1.5 text-xs hover:bg-accent">
        Step →
      </button>
      <span className="ml-auto text-xs text-muted-foreground">
        Step {Math.max(0, currentStep + 1)} / {totalSteps}
      </span>
    </div>
  )
}
