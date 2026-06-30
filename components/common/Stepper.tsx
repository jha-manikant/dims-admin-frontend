import { cn } from "@/lib/utils";
import { Check } from "lucide-react";

export interface StepperStep {
  label: string;
}

interface StepperProps {
  /** Ordered list of steps to render. */
  steps: StepperStep[];
  /** The active step, 1-based. */
  currentStep: number;
  className?: string;
}

/**
 * Generic, presentational multi-step progress indicator.
 *
 * Renders numbered circles joined by connector lines: completed steps show a
 * check, the active step is filled, and upcoming steps are outlined. It holds no
 * state of its own — the parent owns `currentStep` — so it can drive any wizard.
 */
export function Stepper({ steps, currentStep, className }: StepperProps) {
  return (
    <div className={cn("flex w-full", className)}>
      {steps.map((step, index) => {
        const stepNumber = index + 1;
        const isCompleted = stepNumber < currentStep;
        const isActive = stepNumber === currentStep;
        const isReached = isCompleted || isActive;

        return (
          <div
            key={step.label}
            className="relative flex flex-1 flex-col items-center"
          >
            {/* Connector from the previous circle's center to this one. */}
            {index !== 0 && (
              <div
                className={cn(
                  "absolute top-4 left-[-50%] right-1/2 h-[2px] -translate-y-1/2 transition-colors",
                  isReached ? "bg-dims-primary" : "bg-gray-200"
                )}
              />
            )}

            <div
              className={cn(
                "relative z-10 flex h-8 w-8 items-center justify-center rounded-full border-2 text-sm font-semibold transition-colors",
                isReached
                  ? "border-dims-primary bg-dims-primary text-white"
                  : "border-gray-300 bg-white text-gray-400"
              )}
            >
              {isCompleted ? <Check className="h-4 w-4" /> : stepNumber}
            </div>

            <span
              className={cn(
                "mt-2 text-center text-sm transition-colors",
                isActive
                  ? "font-semibold text-dims-primary"
                  : isCompleted
                  ? "font-medium text-dims-text-dark"
                  : "text-gray-400"
              )}
            >
              {step.label}
            </span>
          </div>
        );
      })}
    </div>
  );
}
