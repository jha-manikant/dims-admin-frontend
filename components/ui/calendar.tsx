"use client";

import * as React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { Typography } from "@/components/ui/typography";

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
          "w-full bg-white rounded-xl border border-darkGray shadow-lg p-6",
          className
        )}
      >
        <div className="flex items-center justify-between mb-4">
          <button
            type="button"
            onClick={handlePreviousMonth}
            className={cn(
              "p-2 rounded-lg transition-all duration-200 flex items-center justify-center",
              "hover:bg-light-green focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary focus-visible:ring-offset-2",
              "active:scale-95"
            )}
            aria-label="Previous month"
          >
            <ChevronLeft className="h-5 w-5 text-primary" strokeWidth={2.5} />
          </button>
          <Typography size="lg" weight="semibold" color="primary">
            {monthYear}
          </Typography>
          <button
            type="button"
            onClick={handleNextMonth}
            className={cn(
              "p-2 rounded-lg transition-all duration-200 flex items-center justify-center",
              "hover:bg-light-green focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary focus-visible:ring-offset-2",
              "active:scale-95"
            )}
            aria-label="Next month"
          >
            <ChevronRight className="h-5 w-5 text-primary" strokeWidth={2.5} />
          </button>
        </div>

        <div className="grid grid-cols-7 gap-2 mb-2">
          {WEEKDAYS.map((day, index) => (
            <div
              key={day}
              className={cn(
                "text-center py-2.5",
                index === 0 && "text-secondary"
              )}
            >
              <Typography size="xs" weight="semibold" color="gray">
                {day}
              </Typography>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-2">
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
                  "aspect-square rounded-lg transition-all duration-200 flex items-center justify-center relative",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary focus-visible:ring-offset-2",
                  "active:scale-95",
                  disabled
                    ? "opacity-30 cursor-not-allowed bg-darkGray/50"
                    : "cursor-pointer",
                  selected
                    ? "bg-secondary text-secondary-foreground hover:bg-secondary-hover shadow-md scale-105 border-2 border-secondary"
                    : today
                    ? "bg-light-green text-primary border-2 border-secondary hover:bg-light-green hover:border-secondary-hover font-medium"
                    : isSunday
                    ? "bg-darkGray text-white hover:bg-darkGray/80 hover:text-secondary border border-transparent hover:border-secondary/30"
                    : "text-primary hover:bg-light-green hover:text-primary border border-transparent"
                )}
                aria-label={`Select ${
                  MONTHS[currentMonth.getMonth()]
                } ${day}, ${currentMonth.getFullYear()}`}
                aria-pressed={selected}
              >
                <Typography
                  size="sm"
                  weight={selected ? "semibold" : today ? "medium" : "normal"}
                  color={today ? "primary" : isSunday ? "gray" : "primary"}
                  className={cn(selected && "text-secondary-foreground")}
                >
                  {day}
                </Typography>
              </button>
            );
          })}
        </div>
      </div>
    );
  }
);

Calendar.displayName = "Calendar";
