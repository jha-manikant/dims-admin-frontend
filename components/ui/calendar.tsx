"use client";

import * as React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

export interface CalendarProps {
  value?: Date;
  onChange?: (date: Date | undefined) => void;
  minDate?: Date;
  maxDate?: Date;
  className?: string;
}

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export const Calendar = React.forwardRef<HTMLDivElement, CalendarProps>(
  ({ value, onChange, minDate, maxDate, className }, ref) => {
    const [currentMonth, setCurrentMonth] = React.useState(
      value ? new Date(value.getFullYear(), value.getMonth(), 1) : new Date()
    );

    React.useEffect(() => {
      if (value) {
        setCurrentMonth(new Date(value.getFullYear(), value.getMonth(), 1));
      }
    }, [value]);

    const getDaysInMonth = (date: Date) => {
      return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
    };

    const getFirstDayOfMonth = (date: Date) => {
      return new Date(date.getFullYear(), date.getMonth(), 1).getDay();
    };

    const isDateDisabled = (date: Date) => {
      if (minDate && date < minDate) return true;
      if (maxDate && date > maxDate) return true;
      return false;
    };

    const isSameDay = (date1: Date, date2: Date) => {
      return (
        date1.getDate() === date2.getDate() &&
        date1.getMonth() === date2.getMonth() &&
        date1.getFullYear() === date2.getFullYear()
      );
    };

    const isToday = (date: Date) => {
      const today = new Date();
      return isSameDay(date, today);
    };

    const handleDateClick = (day: number) => {
      const selectedDate = new Date(
        currentMonth.getFullYear(),
        currentMonth.getMonth(),
        day
      );
      if (!isDateDisabled(selectedDate)) {
        onChange?.(selectedDate);
      }
    };

    const handlePreviousMonth = () => {
      setCurrentMonth(
        new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1)
      );
    };

    const handleNextMonth = () => {
      setCurrentMonth(
        new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1)
      );
    };

    const daysInMonth = getDaysInMonth(currentMonth);
    const firstDay = getFirstDayOfMonth(currentMonth);
    const days: (number | null)[] = [];

    for (let i = 0; i < firstDay; i++) {
      days.push(null);
    }

    for (let day = 1; day <= daysInMonth; day++) {
      days.push(day);
    }

    const monthYear = `${
      MONTHS[currentMonth.getMonth()]
    } ${currentMonth.getFullYear()}`;

    return (
      <div
        ref={ref}
        data-date-picker-calendar="true"
        className={cn(
          "w-full bg-white rounded-xl border border-gray-200 shadow-lg p-3",
          className
        )}
      >
        {/* Month navigation header */}
        <div className="flex items-center justify-between mb-3">
          <button
            type="button"
            onClick={handlePreviousMonth}
            className="p-1.5 rounded-md hover:bg-dims-primary-tint text-dims-text-dark transition-colors active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-dims-primary"
            aria-label="Previous month"
          >
            <ChevronLeft className="h-4 w-4" strokeWidth={2.5} />
          </button>
          <span className="text-sm font-semibold text-dims-text-dark">
            {monthYear}
          </span>
          <button
            type="button"
            onClick={handleNextMonth}
            className="p-1.5 rounded-md hover:bg-dims-primary-tint text-dims-text-dark transition-colors active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-dims-primary"
            aria-label="Next month"
          >
            <ChevronRight className="h-4 w-4" strokeWidth={2.5} />
          </button>
        </div>

        {/* Weekday headers */}
        <div className="grid grid-cols-7 gap-1 mb-1">
          {WEEKDAYS.map((day, index) => (
            <div key={day} className="text-center py-1">
              <span
                className={cn(
                  "text-xs font-semibold",
                  index === 0
                    ? "text-dims-red"
                    : "text-dims-text-neutral"
                )}
              >
                {day}
              </span>
            </div>
          ))}
        </div>

        {/* Day grid */}
        <div className="grid grid-cols-7 gap-1">
          {days.map((day, index) => {
            if (day === null) {
              return <div key={`empty-${index}`} className="aspect-square" />;
            }

            const date = new Date(
              currentMonth.getFullYear(),
              currentMonth.getMonth(),
              day
            );
            const disabled = isDateDisabled(date);
            const selected = value && isSameDay(date, value);
            const today = isToday(date);
            const isSunday = date.getDay() === 0;

            return (
              <button
                key={day}
                type="button"
                onClick={() => handleDateClick(day)}
                disabled={disabled}
                className={cn(
                  "aspect-square rounded-md text-xs transition-all duration-150 flex items-center justify-center",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-dims-primary focus-visible:ring-offset-1",
                  "active:scale-95",
                  disabled && "opacity-30 cursor-not-allowed",
                  !disabled && !selected && "cursor-pointer",
                  // Selected: solid primary fill
                  selected &&
                    "bg-dims-primary text-white font-semibold shadow-sm",
                  // Today (not selected): primary tint bg + primary text + primary border
                  !selected &&
                    today &&
                    "bg-dims-primary-tint text-dims-primary font-semibold border border-dims-primary",
                  // Sunday (not selected, not today): red text
                  !selected &&
                    !today &&
                    isSunday &&
                    "text-dims-red hover:bg-dims-red-light",
                  // Normal day (not selected, not today, not sunday)
                  !selected &&
                    !today &&
                    !isSunday &&
                    !disabled &&
                    "text-dims-text-dark hover:bg-dims-primary-tint"
                )}
                aria-label={`Select ${
                  MONTHS[currentMonth.getMonth()]
                } ${day}, ${currentMonth.getFullYear()}`}
                aria-pressed={!!selected}
              >
                {day}
              </button>
            );
          })}
        </div>
      </div>
    );
  }
);

Calendar.displayName = "Calendar";
