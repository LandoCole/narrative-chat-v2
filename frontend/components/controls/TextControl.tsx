'use client';

import { useState, useEffect } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface TextControlProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  description?: string;
}

export function TextControl({ id, label, value, onChange, description }: TextControlProps) {
  // Local state to prevent input clearing on every keystroke
  const [localValue, setLocalValue] = useState(value || '');

  // Update local value when prop changes (e.g., reset)
  useEffect(() => {
    setLocalValue(value || '');
  }, [value]);

  const handleChange = (newValue: string) => {
    setLocalValue(newValue);
    onChange(newValue);
  };

  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      <Input
        id={id}
        type="text"
        value={localValue}
        onChange={(e) => handleChange(e.target.value)}
      />
      {description && (
        <p className="text-xs text-muted-foreground">{description}</p>
      )}
    </div>
  );
}
