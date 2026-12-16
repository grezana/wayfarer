import React from 'react';
import { GlassDialog, type GlassDialogProps } from './GlassDialog';

/**
 * GlassSheet (Part 3 Iris overlay)
 * Uses `.bottom-sheet.glass.g-sheet` (36px top radius, handle, swipe down, blurred 14px scrim)
 * on phone or always when `alwaysBottom` is true, and centered 480px dialog on tablet/desktop.
 */
export interface GlassSheetProps extends Omit<GlassDialogProps, 'alwaysSheet'> {
  alwaysBottom?: boolean;
}

export const GlassSheet: React.FC<GlassSheetProps> = ({
  alwaysBottom = false,
  ...props
}) => <GlassDialog alwaysSheet={alwaysBottom} {...props} />;
