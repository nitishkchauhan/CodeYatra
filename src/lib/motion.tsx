import { useIsFocused } from 'expo-router';
import { createContext, useContext, useLayoutEffect, useRef, type ReactNode } from 'react';
import type { ViewStyle } from 'react-native';
import Animated, { Easing, FadeInDown, SlideInDown, useAnimatedStyle, useSharedValue, withSequence, withTiming, ZoomIn, type CSSStyle } from 'react-native-reanimated';

/**
 * The app's shared motion. Use these instead of `.springify().damping(n)`: Reanimated 4 made springs much stiffer and
 * heavier (mass 4, stiffness 900), so a bare damping of 12-20 now overshoots by half the distance and shakes for
 * more than a second. `dampingRatio` doesn't depend on those defaults.
 */

/** A bottom bar or sheet sliding up: quick, and it never passes its place. */
export const sheetIn = () => SlideInDown.duration(300).easing(Easing.out(Easing.cubic));

/** Something small popping in, with one soft overshoot. */
export const popIn = (delay = 0) => ZoomIn.delay(delay).springify(380).dampingRatio(0.75);

/** A whole lesson step arriving. Parts of the step must not fade in on top of this. */
export const stepIn = () => FadeInDown.duration(220).easing(Easing.out(Easing.cubic));

/** Colours and position glide to their new value instead of jumping. */
export const glide: CSSStyle<ViewStyle> = { transitionProperty: ['backgroundColor', 'borderColor', 'opacity', 'transform'], transitionDuration: 220 };

/**
 * Shows `children`, with a small pop whenever `id` changes. The view stays in place and starts the pop almost full size,
 * so the value never blinks away (a new view with `ZoomIn` starts from nothing).
 */
export function Swap({ id, children }: { id: string | number; children: ReactNode }) {
  const scale = useSharedValue(1);
  const shown = useRef(id);
  useLayoutEffect(() => {
    if (shown.current === id) return;
    shown.current = id;
    scale.set(withSequence(withTiming(0.8, { duration: 0 }), withTiming(1, { duration: 220, easing: Easing.out(Easing.back(1.6)) })));
  }, [id, scale]);
  const style = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  return <Animated.View style={style}>{children}</Animated.View>;
}

const Active = createContext(true);

/** Tells looping animations inside a screen whether that screen is the one in front. */
export function ScreenActive({ children }: { children: ReactNode }) {
  const outer = useContext(Active);
  const focused = useIsFocused();
  return <Active.Provider value={outer && focused}>{children}</Active.Provider>;
}

/** False while another screen covers this one: endless animations should rest then. */
export const useScreenActive = () => useContext(Active);
