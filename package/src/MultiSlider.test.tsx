import { render, screen, tests } from '@mantine-tests/core';
import { DirectionProvider } from '@mantine/core';
import { act, fireEvent } from '@testing-library/react';
import React from 'react';
import { MultiSlider, MultiSliderProps, MultiSliderStylesNames } from './MultiSlider';

const defaultProps: MultiSliderProps = {
  sections: [
    { color: 'red', name: 'first' },
    { color: 'blue', name: 'second' },
    { color: 'teal', name: 'third' },
    { color: '#fff', name: 'fourth' },
  ],
  defaultValue: [4, 8, 4, 2],
};

const waitForMove = () => act(() => new Promise<void>((resolve) => setTimeout(resolve, 40)));

/** Track is 180px wide, 10px for each unit when the total is 18 */
function getTrack() {
  const track = screen.getAllByRole('slider')[0].parentElement!;
  track.getBoundingClientRect = () => ({ left: 0, top: 0, width: 180, height: 16 }) as DOMRect;
  return track;
}

async function press(clientX: number) {
  fireEvent.mouseDown(getTrack(), { clientX });
  await waitForMove();
}

async function move(clientX: number) {
  fireEvent.mouseMove(document, { clientX });
  await waitForMove();
}

async function release() {
  fireEvent.mouseUp(document);
  await waitForMove();
}

describe('MultiSlider', () => {
  tests.itSupportsSystemProps<MultiSliderProps, MultiSliderStylesNames>({
    component: MultiSlider,
    props: defaultProps,
    styleProps: true,
    extend: true,
    variant: true,
    size: true,
    classes: true,
    refType: HTMLDivElement,
    displayName: 'MultiSlider',
    stylesApiSelectors: ['root', 'track', 'section', 'thumb'],
  });

  it('renders one thumb less than sections', () => {
    const { container } = render(<MultiSlider {...defaultProps} />);
    expect(screen.getAllByRole('slider')).toHaveLength(3);
    expect(container.querySelectorAll('.mantine-MultiSlider-section')).toHaveLength(4);
    expect(screen.getAllByRole('slider')[0]).toHaveAccessibleName('first / second');
  });

  it('moves the closest thumb when dragged', async () => {
    const onChange = jest.fn();
    const onChangeEnd = jest.fn();
    render(<MultiSlider {...defaultProps} onChange={onChange} onChangeEnd={onChangeEnd} />);

    await press(41);
    expect(onChange).not.toHaveBeenCalled();
    await move(20);
    expect(onChange).toHaveBeenLastCalledWith([2, 10, 4, 2]);
    expect(onChangeEnd).not.toHaveBeenCalled();
    expect(screen.getAllByRole('slider')[0]).toHaveFocus();
    await move(175);
    expect(onChange).toHaveBeenLastCalledWith([12, 0, 4, 2]);
    await release();
    expect(onChangeEnd).toHaveBeenCalledTimes(1);
    expect(onChangeEnd).toHaveBeenCalledWith([12, 0, 4, 2]);
  });

  it('moves stacked thumbs in both directions during the same drag', async () => {
    const onChange = jest.fn();
    render(<MultiSlider {...defaultProps} defaultValue={[9, 0, 0, 9]} onChange={onChange} />);

    await press(90);
    await move(60);
    expect(onChange).toHaveBeenLastCalledWith([6, 3, 0, 9]);
    await move(120);
    expect(onChange).toHaveBeenLastCalledWith([9, 0, 3, 6]);
    await release();
  });

  it('does not get stuck when all thumbs are at the end', async () => {
    const onChange = jest.fn();
    render(<MultiSlider {...defaultProps} defaultValue={[18, 0, 0, 0]} onChange={onChange} />);

    await press(180);
    await move(100);
    expect(onChange).toHaveBeenLastCalledWith([10, 8, 0, 0]);
    await release();
  });

  it('supports keyboard', () => {
    const onChange = jest.fn();
    render(<MultiSlider {...defaultProps} onChange={onChange} />);
    const thumb = screen.getAllByRole('slider')[1];

    fireEvent.keyDown(thumb, { key: 'ArrowRight' });
    expect(onChange).toHaveBeenLastCalledWith([4, 9, 3, 2]);
    fireEvent.keyDown(thumb, { key: 'Home' });
    expect(onChange).toHaveBeenLastCalledWith([4, 0, 12, 2]);
    fireEvent.keyDown(thumb, { key: 'ArrowRight', shiftKey: true });
    expect(onChange).toHaveBeenLastCalledWith([4, 10, 2, 2]);
    fireEvent.keyDown(thumb, { key: 'End' });
    expect(onChange).toHaveBeenLastCalledWith([4, 12, 0, 2]);
    fireEvent.keyDown(thumb, { key: 'End' });
    expect(onChange).toHaveBeenCalledTimes(4);
  });

  it('inverts horizontal arrows and dragging in rtl', async () => {
    const onChange = jest.fn();
    render(
      <DirectionProvider initialDirection="rtl" detectDirection={false}>
        <MultiSlider {...defaultProps} onChange={onChange} />
      </DirectionProvider>
    );

    fireEvent.keyDown(screen.getAllByRole('slider')[0], { key: 'ArrowRight' });
    expect(onChange).toHaveBeenLastCalledWith([3, 9, 4, 2]);
    await press(150);
    await move(160);
    expect(onChange).toHaveBeenLastCalledWith([2, 10, 4, 2]);
    await release();
  });

  it('supports controlled value', () => {
    const onChange = jest.fn();
    render(<MultiSlider {...defaultProps} value={[4, 8, 4, 2]} onChange={onChange} />);
    const thumb = screen.getAllByRole('slider')[0];
    fireEvent.keyDown(thumb, { key: 'ArrowRight' });
    expect(onChange).toHaveBeenCalledWith([5, 7, 4, 2]);
    expect(thumb).toHaveAttribute('aria-valuenow', '4');
  });

  it('does not change when disabled or empty', async () => {
    const onChange = jest.fn();
    const { rerender } = render(<MultiSlider {...defaultProps} disabled onChange={onChange} />);
    await press(20);
    await release();
    fireEvent.keyDown(screen.getAllByRole('slider')[0], { key: 'ArrowRight' });

    rerender(<MultiSlider {...defaultProps} value={[0, 0, 0, 0]} onChange={onChange} />);
    await press(20);
    await release();
    expect(onChange).not.toHaveBeenCalled();
  });

  describe('label', () => {
    const getLabel = () => document.querySelector('.mantine-MultiSlider-label');
    const getSection = (index: number) =>
      document.querySelectorAll('.mantine-MultiSlider-section')[index];
    const named = (value: number, index: number) =>
      `${defaultProps.sections[index].name}: ${value}`;

    it('displays value of the hovered section', () => {
      render(<MultiSlider {...defaultProps} defaultValue={[4, 8.126, 4, 2]} />);
      expect(getLabel()).toBe(null);
      fireEvent.mouseEnter(getSection(1));
      expect(getLabel()).toHaveTextContent(/^8.13$/);
      fireEvent.mouseLeave(getSection(1));
      expect(getLabel()).toBe(null);
    });

    it('displays both values next to the hovered or focused thumb', () => {
      render(<MultiSlider {...defaultProps} label={named} />);
      const thumbs = screen.getAllByRole('slider');
      fireEvent.mouseEnter(thumbs[0]);
      expect(getLabel()).toHaveTextContent('first: 4 / second: 8');
      fireEvent.mouseLeave(thumbs[0]);

      act(() => thumbs[1].focus());
      fireEvent.keyDown(thumbs[1], { key: 'ArrowLeft' });
      expect(getLabel()).toHaveTextContent('second: 7 / third: 5');
      act(() => thumbs[1].blur());
      expect(getLabel()).toBe(null);
    });

    it('displays only the thumb label while dragging', async () => {
      render(<MultiSlider {...defaultProps} />);
      fireEvent.mouseEnter(getSection(0));
      await press(20);
      expect(getLabel()).toHaveTextContent('2 / 10');
      fireEvent.mouseLeave(getSection(0));
      fireEvent.mouseEnter(getSection(1));
      await move(50);
      expect(getLabel()).toHaveTextContent('5 / 7');
      await release();
      expect(getLabel()).toHaveTextContent(/^7$/);
      expect(document.querySelectorAll('.mantine-MultiSlider-label')).toHaveLength(1);
    });

    it('stays inside the screen', () => {
      const setLabelRect = (left: number, right: number) =>
        jest
          .spyOn(HTMLElement.prototype, 'getBoundingClientRect')
          .mockReturnValue({ left, right } as DOMRect);
      const getShift = () =>
        (getLabel() as HTMLElement).style.getPropertyValue('--multi-slider-label-shift');
      jest.spyOn(document.documentElement, 'clientWidth', 'get').mockReturnValue(300);

      setLabelRect(250, 340);
      render(<MultiSlider {...defaultProps} />);
      fireEvent.mouseEnter(getSection(0));
      expect(getShift()).toBe('-44px');
      setLabelRect(-10, 80);
      fireEvent.mouseEnter(getSection(1));
      expect(getShift()).toBe('14px');
      setLabelRect(100, 190);
      fireEvent.mouseEnter(getSection(2));
      expect(getShift()).toBe('0px');
      jest.restoreAllMocks();
    });

    it('works when disabled and can be turned off', () => {
      const { rerender } = render(<MultiSlider {...defaultProps} disabled />);
      fireEvent.mouseEnter(getSection(0));
      expect(getLabel()).toHaveTextContent(/^4$/);
      rerender(<MultiSlider {...defaultProps} label={null} />);
      expect(getLabel()).toBe(null);
      rerender(<MultiSlider {...defaultProps} label={() => null} />);
      expect(getLabel()).toBe(null);
    });
  });

  describe('withValues', () => {
    const getValues = () =>
      Array.from(document.querySelectorAll('.mantine-MultiSlider-value')).map(
        (node) => node.textContent
      );

    it('displays values inside sections only when withValues is set', () => {
      const { rerender } = render(<MultiSlider {...defaultProps} renderValue={() => 'test'} />);
      expect(getValues()).toEqual([]);
      rerender(<MultiSlider {...defaultProps} withValues />);
      expect(getValues()).toEqual(['4', '8', '4', '2']);
      fireEvent.keyDown(screen.getAllByRole('slider')[0], { key: 'ArrowRight' });
      expect(getValues()).toEqual(['5', '7', '4', '2']);
    });

    it('supports renderValue', () => {
      render(
        <MultiSlider
          {...defaultProps}
          withValues
          renderValue={(value, index) => (
            <i>
              {defaultProps.sections[index].name} {value}h
            </i>
          )}
        />
      );
      expect(getValues()).toEqual(['first 4h', 'second 8h', 'third 4h', 'fourth 2h']);
      expect(document.querySelectorAll('.mantine-MultiSlider-value i')).toHaveLength(4);
    });

    it('supports autoContrast', () => {
      const getLastColor = () =>
        Array.from(document.querySelectorAll<HTMLElement>('.mantine-MultiSlider-value'))
          .at(-1)!
          .style.getPropertyValue('--multi-slider-value-color');
      const { rerender } = render(<MultiSlider {...defaultProps} withValues />);
      expect(getLastColor()).toBe('var(--mantine-color-white)');
      rerender(<MultiSlider {...defaultProps} withValues autoContrast />);
      expect(getLastColor()).toBe('var(--mantine-color-black)');
    });
  });
});
