import React from "react";
import { validateDateField } from "../utils/dateUtils";

interface DateInputGroupProps {
  year: string;
  month: string;
  day: string;
  onYearChange: (value: string) => void;
  onMonthChange: (value: string) => void;
  onDayChange: (value: string) => void;
}

const DateInputGroup: React.FC<DateInputGroupProps> = ({
  year,
  month,
  day,
  onYearChange,
  onMonthChange,
  onDayChange,
}) => {
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    // Allow Tab key to work normally
    if (e.key === 'Tab') {
      return; // Let default behavior happen
    }
  };

  return (
    <div className="date-input-group">
      <label>Year:</label>
      <input
        type="number"
        value={year}
        onChange={(e) =>
          onYearChange(validateDateField("year", e.target.value, year))
        }
        onKeyDown={handleKeyDown}
        min="1800"
        max="2024"
        placeholder="YYYY"
        maxLength={4}
      />
      <label>Month:</label>
      <input
        type="number"
        value={month}
        onChange={(e) =>
          onMonthChange(validateDateField("month", e.target.value, month))
        }
        onKeyDown={handleKeyDown}
        min="1"
        max="12"
        placeholder="MM"
      />
      <label>Day:</label>
      <input
        type="number"
        value={day}
        onChange={(e) =>
          onDayChange(validateDateField("day", e.target.value, day))
        }
        onKeyDown={handleKeyDown}
        min="1"
        max="31"
        placeholder="DD"
      />
    </div>
  );
};

export default DateInputGroup;
