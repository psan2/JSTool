// Mock uuid for testing
let counter = 0;

export const v4 = (): string => {
  counter++;
  return `test-uuid-${counter}`;
};

export const reset = (): void => {
  counter = 0;
};
