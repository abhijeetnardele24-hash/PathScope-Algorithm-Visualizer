// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { LiveGraphPreview } from '../components/Home/LiveGraphPreview';

const installMatchMedia = (reducedMotion: boolean) => {
  window.matchMedia = vi.fn().mockImplementation((query: string) => ({
    matches: query === '(prefers-reduced-motion: reduce)' && reducedMotion,
    media: query,
    onchange: null,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    addListener: vi.fn(),
    removeListener: vi.fn(),
    dispatchEvent: vi.fn(),
  }));
};

describe('LiveGraphPreview', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    installMatchMedia(false);
  });

  afterEach(() => {
    cleanup();
    vi.clearAllTimers();
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('advances through the Dijkstra story and loops after the completed path hold', () => {
    render(<LiveGraphPreview />);

    const preview = screen.getByRole('region', { name: 'Live Dijkstra algorithm preview' });
    expect(preview.getAttribute('aria-describedby')).toBe('live-graph-preview-status');
    expect(screen.getByText('Initialize distances from source A')).toBeDefined();
    expect(screen.getByText('Initialize distances from source A').getAttribute('aria-live')).toBeNull();
    expect(screen.getByText('Step 1 of 8')).toBeDefined();

    act(() => vi.advanceTimersByTime(1200));
    expect(screen.getByText('Inspect edge A–B with weight 8')).toBeDefined();
    expect(screen.getByText('Step 2 of 8')).toBeDefined();

    act(() => vi.advanceTimersByTime(1200));
    const mobileDistances = screen.getByRole('list', { name: 'Current tentative distances' });
    const distanceItems = Array.from(mobileDistances.querySelectorAll('li')).map((item) => item.textContent);
    expect(distanceItems).toEqual(['A0', 'B8', 'C2']);

    for (let step = 0; step < 5; step += 1) {
      act(() => vi.advanceTimersByTime(1200));
    }
    expect(screen.getByText('Optimal path found: A → C → E → F')).toBeDefined();
    expect(screen.getByText('Step 8 of 8')).toBeDefined();

    act(() => vi.advanceTimersByTime(2400));
    expect(screen.getByText('Initialize distances from source A')).toBeDefined();
  });

  it('pauses while hovered or keyboard-focused and resumes afterward', () => {
    render(<LiveGraphPreview />);
    const preview = screen.getByRole('region', { name: 'Live Dijkstra algorithm preview' });

    fireEvent.mouseEnter(preview);
    act(() => vi.advanceTimersByTime(2400));
    expect(screen.getByText('Initialize distances from source A')).toBeDefined();

    fireEvent.mouseLeave(preview);
    act(() => vi.advanceTimersByTime(1200));
    expect(screen.getByText('Inspect edge A–B with weight 8')).toBeDefined();

    fireEvent.focus(preview);
    act(() => vi.advanceTimersByTime(2400));
    expect(screen.getByText('Inspect edge A–B with weight 8')).toBeDefined();

    fireEvent.blur(preview);
    act(() => vi.advanceTimersByTime(1200));
    expect(screen.getByText('Relax A–C: update distance to 2')).toBeDefined();
  });

  it('shows the completed path without scheduling playback for reduced motion', () => {
    installMatchMedia(true);
    render(<LiveGraphPreview />);

    expect(screen.getByText('Optimal path found: A → C → E → F')).toBeDefined();
    expect(screen.getByText('Step 8 of 8')).toBeDefined();
    expect(vi.getTimerCount()).toBe(0);
  });

  it('cleans up its scheduled step when unmounted', () => {
    const { unmount } = render(<LiveGraphPreview />);
    expect(vi.getTimerCount()).toBe(1);

    unmount();
    expect(vi.getTimerCount()).toBe(0);
  });
});
