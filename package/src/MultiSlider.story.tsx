import React, { useState } from 'react';
import { MultiSlider } from './MultiSlider';

export default { title: 'MultiSlider' };

const sections = [
  { color: 'red', name: 'First' },
  { color: 'yellow', name: 'Second' },
  { color: 'teal', name: 'Third' },
  { color: 'blue', name: 'Fourth' },
];

export function Usage() {
  const [value, setValue] = useState([4, 8, 4, 2]);
  return (
    <div style={{ padding: 40 }}>
      <MultiSlider sections={sections} value={value} onChange={setValue} />
      <p>{value.join(', ')}</p>
    </div>
  );
}

export function Uncontrolled() {
  return (
    <div style={{ padding: 40 }}>
      <MultiSlider sections={sections} />
    </div>
  );
}

export function StackedThumbs() {
  return (
    <div style={{ padding: 40 }}>
      <MultiSlider sections={sections} defaultValue={[18, 0, 0, 0]} />
    </div>
  );
}

export function Sizes() {
  return (
    <div style={{ padding: 40, display: 'grid', gap: 40 }}>
      {['xs', 'sm', 'md', 'lg', 'xl', 40].map((size) => (
        <MultiSlider key={size} sections={sections} size={size} />
      ))}
      <MultiSlider sections={sections} size="xl" thumbSize={14} radius={0} />
    </div>
  );
}

export function Label() {
  return (
    <div style={{ padding: 40, display: 'grid', gap: 40 }}>
      <MultiSlider
        sections={sections}
        label={(value, index) => `${sections[index].name}: ${value}%`}
      />
      <MultiSlider sections={sections} label={null} />
    </div>
  );
}

export function WithValues() {
  const shared = { sections, withValues: true, autoContrast: true, size: 24, thumbSize: 24 };
  return (
    <div style={{ padding: 40, display: 'grid', gap: 40 }}>
      <MultiSlider {...shared} defaultValue={[40, 30, 25, 5]} />
      <MultiSlider {...shared} defaultValue={[0, 30, 70, 0]} />
      <MultiSlider {...shared} disabled />
      <MultiSlider
        {...shared}
        size={40}
        renderValue={(value, index) => `${sections[index].name} ${value}%`}
      />
    </div>
  );
}

export function Disabled() {
  return (
    <div style={{ padding: 40 }}>
      <MultiSlider sections={sections} disabled />
    </div>
  );
}
