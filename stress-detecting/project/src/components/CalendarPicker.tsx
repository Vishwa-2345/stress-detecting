import { Calendar } from 'lucide-react';

interface CalendarPickerProps {
  selectedDate: string;
  onChange: (date: string) => void;
}

export default function CalendarPicker({ selectedDate, onChange }: CalendarPickerProps) {
  return (
    <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-lg border border-slate-300 shadow-sm">
      <Calendar size={20} className="text-slate-600" />
      <input
        type="date"
        value={selectedDate}
        onChange={(e) => onChange(e.target.value)}
        className="outline-none text-slate-700 bg-transparent"
      />
    </div>
  );
}
