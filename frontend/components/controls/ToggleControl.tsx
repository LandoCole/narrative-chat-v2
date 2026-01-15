'use client';

import { useState, useEffect } from 'react';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';

interface ToggleControlProps {
  id: string;
  label: string;
  value: boolean;
  onChange: (value: boolean) => void;
  description?: string;
}

export function ToggleControl({ id, label, value, onChange, description }: ToggleControlProps) {
  const [localValue, setLocalValue] = useState(!!value);

  useEffect(() => {
    setLocalValue(!!value);
  }, [value]);

  const handleToggle = (checked: boolean) => {
    setLocalValue(checked);
    onChange(checked);
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <Label htmlFor={id}>{label}</Label>
        <Switch
          id={id}
          checked={localValue}
          onCheckedChange={handleToggle}
        />
      </div>
      {description && (
        <p className="text-xs text-muted-foreground">{description}</p>
      )}
    </div>
  );
}
