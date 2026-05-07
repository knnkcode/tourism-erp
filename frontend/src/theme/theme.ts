import { colors } from './colors';
import { spacing } from './spacing';
import { borderRadius } from './borderRadius';
import { shadows } from './shadows';
import { typography } from './typography';
import { zIndex } from './zIndex';
import { breakpoints } from './breakpoints';
import { transitions } from './transitions';

export const theme = {
  colors,
  spacing,
  borderRadius,
  shadows,
  typography,
  zIndex,
  breakpoints,
  transitions,
};

export type Theme = typeof theme;
