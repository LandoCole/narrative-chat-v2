'use client';

import { useState, useEffect } from 'react';
import { Slider } from '@/components/ui/slider';
import { Label } from '@/components/ui/label';

interface SliderControlProps {
  id: string;
  label: string;
  value: number;
  onChange: (value: number) => void;
  min: number;
  max: number;
  step: number;
  description?: string;
}

export function SliderControl({
  id,
  label,
  value,
  onChange,
  min,
  max,
  step,
  description,
}: SliderControlProps) {
  const [localValue, setLocalValue] = useState([value ?? min]);

  useEffect(() => {
    setLocalValue([value ?? min]);
  }, [value, min]);

  const handleChange = (newValue: number[]) => {
    setLocalValue(newValue);
    onChange(newValue[0]);
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <Label htmlFor={id}>{label}</Label>
        <span className="text-sm text-muted-foreground font-mono">
          {localValue[0]?.toFixed(step < 1 ? 2 : 0)}
        </span>
      </div>
      <Slider
        id={id}
        value={localValue}
        onValueChange={handleChange}
        min={min}
        max={max}
        step={step}
        className="w-full"
      />
      <div className="flex justify-between text-xs text-muted-foreground">
        <span>{min}</span>
        <span>{max}</span>
      </div>
      {description && (
        <p className="text-xs text-muted-foreground">{description}</p>
      )}
    </div>
  );
}
