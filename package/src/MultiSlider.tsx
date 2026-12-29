import {
  Box,
  BoxProps,
  createVarsResolver,
  ElementProps,
  factory,
  Factory,
  getContrastColor,
  getRadius,
  getSize,
  getThemeColor,
  MantineColor,
  MantineRadius,
  MantineSize,
  rem,
  StylesApiProps,
  useDirection,
  useMantineTheme,
  useProps,
  useStyles,
} from '@mantine/core';
import { useIsomorphicEffect, useMove, useUncontrolled } from '@mantine/hooks';
import React, { useRef, useState } from 'react';
import { getClosestThumbs, getThumbPositions, getTotal, moveThumb } from './move-thumb';
import classes from './MultiSlider.module.css';

export type MultiSliderStylesNames = 'root' | 'track' | 'section' | 'value' | 'thumb' | 'label';
export type MultiSliderCssVariables = {
  root:
    | '--multi-slider-size'
    | '--multi-slider-radius'
    | '--multi-slider-thumb-size'
    | '--multi-slider-thumb-color';
};

export interface MultiSliderSection {
  /** Key of `theme.colors` or any valid CSS color */
  color: MantineColor;

  /** Section name, used in `aria-label` of the thumbs next to the section */
  name?: string;
}

export interface MultiSliderProps
  extends
    BoxProps,
    StylesApiProps<MultiSliderFactory>,
    ElementProps<'div', 'onChange' | 'value' | 'defaultValue'> {
  /** Sections data, one item for each value. Number of thumbs is `sections.length - 1`. */
  sections: MultiSliderSection[];

  /** Controlled value: size of each section. The sum of all sizes is the length of the slider. */
  value?: number[];

  /** Uncontrolled default value, equal parts of `100` by default */
  defaultValue?: number[];

  /** Called with sizes of all sections when a thumb moves, the sum of sizes never changes */
  onChange?: (value: number[]) => void;

  /** Called when the user stops dragging a thumb or moves it with the keyboard, only if the value has changed */
  onChangeEnd?: (value: number[]) => void;

  /** Number by which thumbs move, `1` by default */
  step?: number;

  /** Number by which thumbs move on `Shift + Arrow` and `PageUp`/`PageDown`, `10 × step` by default */
  largeStep?: number;

  /** Minimum size of each section, `0` by default */
  minRange?: number;

  /** Content of the label displayed when a section is hovered. When a thumb is hovered, focused or dragged, labels of both sections next to it are displayed. Set to `null` to disable. Value rounded to 2 decimals by default. */
  label?: ((value: number, index: number) => React.ReactNode) | null;

  /** Displays the value of each section inside the section, a value that does not fit is hidden. Font size depends on `size`. `false` by default */
  withValues?: boolean;

  /** Content displayed inside each section when `withValues` is set, value rounded to 2 decimals by default */
  renderValue?: (value: number, index: number) => React.ReactNode;

  /** Adjusts color of the values inside sections based on the section color, `theme.autoContrast` by default */
  autoContrast?: boolean;

  /** Hides thumbs and disables interactions, `false` by default */
  disabled?: boolean;

  /** Controls track height, number is converted to rem, `'md'` by default */
  size?: MantineSize | (string & {}) | number;

  /** Key of `theme.radius` or any valid CSS value to set `border-radius` of the track and thumbs, `1000px` by default */
  radius?: MantineRadius;

  /** Thumb width and height, number is converted to rem, twice the track height by default */
  thumbSize?: number | string;

  /** Key of `theme.colors` or any valid CSS color, controls color of all thumbs, `'dark.6'` by default */
  thumbColor?: MantineColor;
}

export type MultiSliderFactory = Factory<{
  props: MultiSliderProps;
  ref: HTMLDivElement;
  stylesNames: MultiSliderStylesNames;
  vars: MultiSliderCssVariables;
}>;

interface LabelTarget {
  type: 'section' | 'thumb';
  index: number;
}

/** Minimum distance between the label and the edge of the screen in px */
const LABEL_SCREEN_OFFSET = 4;

interface DragState {
  /** Value at the moment when the track was pressed */
  initial: number[];

  /** Thumbs that the user might have pressed, several when they are stacked */
  thumbs: number[];

  current: number[];
}

function formatValue(value: number) {
  return Number(value.toFixed(2));
}

const defaultProps = {
  step: 1,
  minRange: 0,
  size: 'md',
  label: formatValue,
  withValues: false,
  renderValue: formatValue,
} satisfies Partial<MultiSliderProps>;

const varsResolver = createVarsResolver<MultiSliderFactory>(
  (theme, { size, radius, thumbSize, thumbColor }) => ({
    root: {
      '--multi-slider-size': getSize(size, 'multi-slider-size'),
      '--multi-slider-radius': radius === undefined ? undefined : getRadius(radius),
      '--multi-slider-thumb-size': thumbSize === undefined ? undefined : rem(thumbSize),
      '--multi-slider-thumb-color': thumbColor ? getThemeColor(thumbColor, theme) : undefined,
    },
  })
);

function isEqual(a: number[], b: number[]) {
  return a.length === b.length && a.every((item, index) => item === b[index]);
}

export const MultiSlider = factory<MultiSliderFactory>((_props) => {
  const props = useProps('MultiSlider', defaultProps, _props);
  const {
    classNames,
    className,
    style,
    styles,
    unstyled,
    vars,
    attributes,
    sections,
    value,
    defaultValue,
    onChange,
    onChangeEnd,
    step,
    largeStep,
    minRange,
    label,
    withValues,
    renderValue,
    autoContrast,
    disabled,
    size,
    radius,
    thumbSize,
    thumbColor,
    mod,
    ...others
  } = props;

  const getStyles = useStyles<MultiSliderFactory>({
    name: 'MultiSlider',
    classes,
    props,
    className,
    style,
    classNames,
    styles,
    unstyled,
    vars,
    varsResolver,
    attributes,
  });

  const theme = useMantineTheme();
  const { dir } = useDirection();
  const thumbsRef = useRef<(HTMLDivElement | null)[]>([]);
  const labelRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<DragState | null>(null);

  const [hovered, setHovered] = useState<LabelTarget | null>(null);

  /** Thumb that is dragged or was last used with the keyboard, its label is displayed instead of the hovered one */
  const [activeThumb, setActiveThumb] = useState<number | null>(null);

  const [_value, setValue] = useUncontrolled({
    value,
    defaultValue,
    finalValue: sections.map(() => 100 / sections.length),
    onChange,
  });

  const positions = getThumbPositions(_value);
  const total = getTotal(_value);
  const getPercent = (amount: number) => (total > 0 ? (amount / total) * 100 : 0);

  const handleMove = ({ x }: { x: number }) => {
    // useMove may call the handler once more after the drag has ended
    if (!dragRef.current || disabled || total <= 0 || positions.length === 0) {
      return;
    }

    const { initial, thumbs } = dragRef.current;
    const initialPositions = getThumbPositions(initial);
    const target = x * getTotal(initial);
    const pressed = thumbs.length > 0 ? thumbs : getClosestThumbs(initialPositions, target);

    // Only the outer thumb of the stack can move in each direction
    const index = target < initialPositions[pressed[0]] ? pressed[0] : pressed[pressed.length - 1];
    const next = moveThumb({ values: initial, index, target, step, minRange });

    dragRef.current = { initial, thumbs: pressed, current: next };
    thumbsRef.current[index]?.focus({ preventScroll: true });
    setActiveThumb(index);

    if (!isEqual(next, _value)) {
      setValue(next);
    }
  };

  const { ref: trackRef } = useMove<HTMLDivElement>(
    handleMove,
    {
      onScrubStart: () => {
        dragRef.current = { initial: _value, thumbs: [], current: _value };
      },
      onScrubEnd: () => {
        const drag = dragRef.current;
        dragRef.current = null;
        setActiveThumb(null);

        if (drag && !isEqual(drag.initial, drag.current)) {
          onChangeEnd?.(drag.current);
        }
      },
    },
    dir
  );

  const getKeyboardDelta = (event: React.KeyboardEvent) => {
    const large = largeStep ?? step * 10;
    const delta = event.shiftKey ? large : step;

    switch (event.key) {
      case 'ArrowUp':
        return delta;
      case 'ArrowDown':
        return -delta;
      case 'ArrowRight':
        return dir === 'rtl' ? -delta : delta;
      case 'ArrowLeft':
        return dir === 'rtl' ? delta : -delta;
      case 'PageUp':
        return large;
      case 'PageDown':
        return -large;
      case 'Home':
        return -Infinity;
      case 'End':
        return Infinity;
      default:
        return null;
    }
  };

  const handleThumbKeyDown = (event: React.KeyboardEvent, index: number) => {
    const delta = getKeyboardDelta(event);

    if (delta === null || disabled) {
      return;
    }

    event.preventDefault();
    setActiveThumb(index);
    const target = positions[index] + delta;
    const next = moveThumb({ values: _value, index, target, step, minRange });

    if (!isEqual(next, _value)) {
      setValue(next);
      onChangeEnd?.(next);
    }
  };

  const getHoverProps = (type: LabelTarget['type'], index: number) => ({
    onMouseEnter: () => {
      setHovered({ type, index });

      if (!dragRef.current) {
        setActiveThumb(null);
      }
    },
    onMouseLeave: () => setHovered(null),
  });

  // Runs after each render, label moves and changes its width while a thumb is dragged
  useIsomorphicEffect(() => {
    const node = labelRef.current;

    if (!node) {
      return;
    }

    node.style.setProperty('--multi-slider-label-shift', '0px');
    const { left, right } = node.getBoundingClientRect();
    const max = document.documentElement.clientWidth - LABEL_SCREEN_OFFSET;
    const shift = Math.max(LABEL_SCREEN_OFFSET - left, Math.min(0, max - right));
    node.style.setProperty('--multi-slider-label-shift', `${shift}px`);
  });

  const labelTarget: LabelTarget | null =
    activeThumb === null ? hovered : { type: 'thumb', index: activeThumb };

  const renderLabel = () => {
    if (!label || !labelTarget) {
      return null;
    }

    const { type, index } = labelTarget;
    const indices = (type === 'thumb' ? [index, index + 1] : [index]).filter(
      (item) => item < _value.length
    );
    const parts = indices
      .map((item) => label(_value[item], item))
      .filter((part) => part !== null && part !== undefined);

    if (parts.length === 0) {
      return null;
    }

    const start = positions[index - 1] ?? 0;
    const position = type === 'thumb' ? positions[index] : start + _value[index] / 2;

    return (
      <Box
        ref={labelRef}
        aria-hidden
        __vars={{ '--multi-slider-label-offset': `${getPercent(position)}%` }}
        {...getStyles('label')}
      >
        {parts[0]}
        {parts.length > 1 && <> / {parts[1]}</>}
      </Box>
    );
  };

  const firstVisible = _value.findIndex((item) => item > 0);
  const lastVisible = _value.reduce((last, item, index) => (item > 0 ? index : last), -1);

  const renderSectionValue = (index: number) => {
    // Part of the section that is covered by the thumb, outer sections start further from it
    const getInset = (hasThumb: boolean, isOuter: boolean) => {
      if (!hasThumb || disabled) {
        return '0px';
      }

      const covered = 'var(--multi-slider-thumb-size) / 2';
      return isOuter ? `(var(--multi-slider-size) + ${covered})` : `(${covered})`;
    };

    const start = getInset(index > 0, index === firstVisible);
    const end = getInset(index < _value.length - 1, index === lastVisible);

    return (
      <Box
        __vars={{
          '--multi-slider-value-start': `calc(${start} + ${rem(4)})`,
          '--multi-slider-value-end': `calc(${end} + ${rem(4)})`,
          '--multi-slider-value-color': getContrastColor({
            color: sections[index]?.color,
            theme,
            autoContrast,
          }),
        }}
        {...getStyles('value')}
      >
        <span>{renderValue(_value[index], index)}</span>
      </Box>
    );
  };

  const sectionElements = _value.map((item, index) => {
    const first = index === firstVisible;
    const last = index === lastVisible;
    const offset = getPercent(positions[index - 1] ?? 0);

    // First and last sections also cover the part of the track that is outside of the thumbs range
    const outside = Number(first) + Number(last);

    return (
      <Box
        key={index}
        mod={{ first, last, disabled }}
        __vars={{
          '--multi-slider-section-color': getThemeColor(sections[index]?.color, theme),
          '--multi-slider-section-width': `calc(${getPercent(item)}% + ${outside} * var(--multi-slider-size))`,
          '--multi-slider-section-offset': first
            ? 'calc(var(--multi-slider-size) * -1)'
            : `${offset}%`,
        }}
        {...getHoverProps('section', index)}
        {...getStyles('section')}
      >
        {withValues && renderSectionValue(index)}
      </Box>
    );
  });

  const thumbElements = positions.map((position, index) => (
    <Box
      key={index}
      ref={(node: HTMLDivElement | null) => {
        thumbsRef.current[index] = node;
      }}
      role="slider"
      tabIndex={disabled ? -1 : 0}
      aria-label={
        [sections[index]?.name, sections[index + 1]?.name].filter(Boolean).join(' / ') || undefined
      }
      aria-valuemin={position - _value[index] + minRange}
      aria-valuemax={position + _value[index + 1] - minRange}
      aria-valuenow={position}
      aria-valuetext={`${_value[index]} / ${_value[index + 1]}`}
      aria-disabled={disabled}
      onKeyDown={(event: React.KeyboardEvent) => handleThumbKeyDown(event, index)}
      onFocus={() => setActiveThumb(index)}
      onBlur={() => setActiveThumb(null)}
      {...getHoverProps('thumb', index)}
      mod={{ disabled }}
      __vars={{ '--multi-slider-thumb-offset': `${getPercent(position)}%` }}
      {...getStyles('thumb', { focusable: true })}
    />
  ));

  return (
    <Box size={size} mod={[{ disabled }, mod]} {...getStyles('root')} {...others}>
      <Box ref={trackRef} mod={{ disabled }} {...getStyles('track')}>
        {sectionElements}
        {thumbElements}
        {renderLabel()}
      </Box>
    </Box>
  );
});

MultiSlider.displayName = 'MultiSlider';
MultiSlider.classes = classes;
MultiSlider.varsResolver = varsResolver;
