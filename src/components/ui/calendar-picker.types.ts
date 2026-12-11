export type CalendarPickerProps = {
  value: string;
  onChange: (value: string) => void;
  minimumDate?: string;
  maximumDate?: string;
};