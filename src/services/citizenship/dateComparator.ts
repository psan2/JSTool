// Utility functions for comparing partial dates in citizenship calculations

import { PartialDate } from "../../types";

/**
 * Converts a PartialDate to a comparable number
 * Missing month defaults to January (1), missing day defaults to 1st
 */
const toComparableNumber = (date: PartialDate): number => {
  const year = date.year ?? 0;
  const month = date.month ?? 1;
  const day = date.day ?? 1;
  return year * 10000 + month * 100 + day;
};

/**
 * Checks if date1 is before date2
 */
export const isDateBefore = (date1: PartialDate, date2: PartialDate): boolean => {
  return toComparableNumber(date1) < toComparableNumber(date2);
};

/**
 * Checks if date1 is after date2
 */
export const isDateAfter = (date1: PartialDate, date2: PartialDate): boolean => {
  return toComparableNumber(date1) > toComparableNumber(date2);
};

/**
 * Checks if date1 is the same as date2
 */
export const isDateEqual = (date1: PartialDate, date2: PartialDate): boolean => {
  return toComparableNumber(date1) === toComparableNumber(date2);
};

/**
 * Checks if date1 is before or equal to date2
 */
export const isDateBeforeOrEqual = (date1: PartialDate, date2: PartialDate): boolean => {
  return toComparableNumber(date1) <= toComparableNumber(date2);
};

/**
 * Checks if date1 is after or equal to date2
 */
export const isDateAfterOrEqual = (date1: PartialDate, date2: PartialDate): boolean => {
  return toComparableNumber(date1) >= toComparableNumber(date2);
};

/**
 * Checks if a date falls between start and end dates (inclusive)
 * If end is not provided, only checks if date is after or equal to start
 */
export const isDateBetween = (
  date: PartialDate,
  start: PartialDate,
  end?: PartialDate
): boolean => {
  const afterStart = isDateAfterOrEqual(date, start);
  if (!end) {
    return afterStart;
  }
  const beforeEnd = isDateBeforeOrEqual(date, end);
  return afterStart && beforeEnd;
};

/**
 * Calculates the difference in years between two dates
 */
export const yearsDifference = (date1: PartialDate, date2: PartialDate): number => {
  const year1 = date1.year ?? 0;
  const year2 = date2.year ?? 0;
  return Math.abs(year2 - year1);
};

/**
 * Checks if a date is valid (has at least a year)
 */
export const isValidDate = (date?: PartialDate): boolean => {
  return date !== undefined && date.year !== undefined;
};

/**
 * Returns the earlier of two dates
 */
export const minDate = (date1: PartialDate, date2: PartialDate): PartialDate => {
  return isDateBefore(date1, date2) ? date1 : date2;
};

/**
 * Returns the later of two dates
 */
export const maxDate = (date1: PartialDate, date2: PartialDate): PartialDate => {
  return isDateAfter(date1, date2) ? date1 : date2;
};

/**
 * Formats a PartialDate as a string for display
 */
export const formatDate = (date: PartialDate): string => {
  const parts: string[] = [];
  if (date.year !== undefined) {
    parts.push(date.year.toString());
  }
  if (date.month !== undefined) {
    parts.push(date.month.toString().padStart(2, "0"));
  }
  if (date.day !== undefined) {
    parts.push(date.day.toString().padStart(2, "0"));
  }
  return parts.join("-");
};
