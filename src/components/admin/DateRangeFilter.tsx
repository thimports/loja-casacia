import React from 'react';
import { Button } from '@/components/ui/button';
import { Calendar } from 'lucide-react';

export type DateRange = 'today' | 'yesterday' | '7days';

interface DateRangeFilterProps {
  selected: DateRange;
  onChange: (range: DateRange) => void;
}

export const getDateRangeLabel = (range: DateRange): string => {
  switch (range) {
    case 'today':
      return 'Hoje';
    case 'yesterday':
      return 'Ontem';
    case '7days':
      return '7 dias';
  }
};

// Get local date in YYYY-MM-DD format
const getLocalDateString = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export const getDateRangeFilter = (range: DateRange): { startDate: string; endDate: string } => {
  const now = new Date();
  const today = getLocalDateString(now);
  
  const yesterday = new Date(now);
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayStr = getLocalDateString(yesterday);
  
  const sevenDaysAgo = new Date(now);
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);
  const sevenDaysAgoStr = getLocalDateString(sevenDaysAgo);
  
  switch (range) {
    case 'today':
      return { startDate: today, endDate: today };
    case 'yesterday':
      return { startDate: yesterdayStr, endDate: yesterdayStr };
    case '7days':
      return { startDate: sevenDaysAgoStr, endDate: today };
  }
};

// Get ISO timestamp for the start of a date range
export const getDateRangeTimestamp = (range: DateRange): { start: string; end: string } => {
  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const tomorrowStart = new Date(todayStart);
  tomorrowStart.setDate(tomorrowStart.getDate() + 1);
  
  const yesterdayStart = new Date(todayStart);
  yesterdayStart.setDate(yesterdayStart.getDate() - 1);
  
  const sevenDaysAgoStart = new Date(todayStart);
  sevenDaysAgoStart.setDate(sevenDaysAgoStart.getDate() - 6);
  
  switch (range) {
    case 'today':
      return { start: todayStart.toISOString(), end: tomorrowStart.toISOString() };
    case 'yesterday':
      return { start: yesterdayStart.toISOString(), end: todayStart.toISOString() };
    case '7days':
      return { start: sevenDaysAgoStart.toISOString(), end: tomorrowStart.toISOString() };
  }
};

export const DateRangeFilter: React.FC<DateRangeFilterProps> = ({ selected, onChange }) => {
  const options: DateRange[] = ['today', 'yesterday', '7days'];

  return (
    <div className="flex items-center gap-1 bg-muted/50 rounded-lg p-1">
      <Calendar className="h-4 w-4 text-muted-foreground ml-2 mr-1" />
      {options.map((option) => (
        <Button
          key={option}
          variant={selected === option ? 'default' : 'ghost'}
          size="sm"
          className="h-7 px-3 text-xs"
          onClick={() => onChange(option)}
        >
          {getDateRangeLabel(option)}
        </Button>
      ))}
    </div>
  );
};
