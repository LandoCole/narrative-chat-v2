'use client';

import { useState, useEffect } from 'react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Label } from '@/components/ui/label';

interface SelectControlProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: string[];
  description?: string;
}

export function SelectControl({
  id,
  label,
  value,
  onChange,
  options,
  description,
}: SelectControlProps) {
  const [localValue, setLocalValue] = useState(value || options[0] || '');

  useEffect(() => {
    setLocalValue(value || options[0] || '');
  }, [value, options]);

  const handleChange = (newValue: string) => {
    setLocalValue(newValue);
    onChange(newValue);
  };

  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      <Select value={localValue} onValueChange={handleChange}>
        <SelectTrigger id={id} className="w-full">
          <SelectValue placeholder="Select an option" />
        </SelectTrigger>
        <SelectContent>
          {options.map((option) => (
            <SelectItem key={option} value={option}>
              {option}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {description && (
        <p className="text-xs text-muted-foreground">{description}</p>
      )}
    </div>
  );
}
