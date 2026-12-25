// RecuadroInfo's original portrait order is 10 columns, row-major.
// The HTML5 panel keeps that order and adds a third compact row for the requested 30-unit cap.
export const GROUP_SELECTION_COLUMNS = 10;
export const GROUP_SELECTION_MAX = 30;
export const GROUP_SELECTION_LEFT = 17;
export const GROUP_SELECTION_TOP = 8;
export const GROUP_SELECTION_COLUMN_STEP = 50;
export const GROUP_SELECTION_ROW_STEP = 44;
export const GROUP_SELECTION_CARD_WIDTH = 44;
export const GROUP_SELECTION_CARD_HEIGHT = 42;
export const GROUP_SELECTION_PANEL_WIDTH = 580;
export const GROUP_SELECTION_PANEL_HEIGHT = 146;

export function groupPortraitPosition(index) {
  const i = Math.max(0, Math.floor(Number(index) || 0));
  return {
    left: GROUP_SELECTION_LEFT + (i % GROUP_SELECTION_COLUMNS) * GROUP_SELECTION_COLUMN_STEP,
    top: GROUP_SELECTION_TOP + Math.floor(i / GROUP_SELECTION_COLUMNS) * GROUP_SELECTION_ROW_STEP,
  };
}
