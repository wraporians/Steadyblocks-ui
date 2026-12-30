import type { ComponentSpec } from "./spec.js";

/**
 * Icon geometry is stroke segments on a 24x24 grid, defined once in core
 * and rendered by every adapter (SVG lines on web, rotated Views on React
 * Native — no icon font, no emoji, no third-party icon dependency).
 * Each definition is a pure const so bundlers tree-shake unused icons;
 * importing one `*Icon` component must not pull the other 199
 * (guarded by scripts/check-icon-bundle.mjs).
 */
export type IconSegment = readonly [number, number, number, number];

export interface IconDefinition {
  name: string;
  segments: readonly IconSegment[];
  viewBox?: string;
}

const round2 = (n: number) => Math.round(n * 100) / 100;
/** Polyline through "x,y x,y ..." points. */
function L(points: string): IconSegment[] {
  const pts = points.trim().split(/\s+/).map((p) => p.split(",").map(Number));
  const out: IconSegment[] = [];
  for (let i = 1; i < pts.length; i += 1) {
    out.push([pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1]]);
  }
  return out;
}
/** Closed polygon through points. */
function P(points: string): IconSegment[] {
  const pts = points.trim().split(/\s+/);
  return /*#__PURE__*/ L(`${points} ${pts[0]}`);
}
function C(cx: number, cy: number, r: number, n = 20): IconSegment[] {
  const pts: string[] = [];
  for (let i = 0; i <= n; i += 1) {
    const a = (i / n) * Math.PI * 2;
    pts.push(`${round2(cx + r * Math.cos(a))},${round2(cy + r * Math.sin(a))}`);
  }
  return /*#__PURE__*/ L(pts.join(" "));
}
function A(cx: number, cy: number, r: number, fromDeg: number, toDeg: number, n = 14): IconSegment[] {
  const pts: string[] = [];
  for (let i = 0; i <= n; i += 1) {
    const a = ((fromDeg + ((toDeg - fromDeg) * i) / n) * Math.PI) / 180;
    pts.push(`${round2(cx + r * Math.cos(a))},${round2(cy + r * Math.sin(a))}`);
  }
  return /*#__PURE__*/ L(pts.join(" "));
}
function E(cx: number, cy: number, rx: number, ry: number, fromDeg: number, toDeg: number, n = 16): IconSegment[] {
  const pts: string[] = [];
  for (let i = 0; i <= n; i += 1) {
    const a = ((fromDeg + ((toDeg - fromDeg) * i) / n) * Math.PI) / 180;
    pts.push(`${round2(cx + rx * Math.cos(a))},${round2(cy + ry * Math.sin(a))}`);
  }
  return /*#__PURE__*/ L(pts.join(" "));
}
function R(x: number, y: number, w: number, h: number): IconSegment[] {
  return /*#__PURE__*/ P(`${x},${y} ${x + w},${y} ${x + w},${y + h} ${x},${y + h}`);
}
function def(name: string, ...parts: IconSegment[][]): IconDefinition {
  return { name, segments: parts.flat() };
}

/* ------------------------------- navigation ------------------------------ */
export const homeIcon = /*#__PURE__*/ def("home", /*#__PURE__*/ L("3,10.5 12,3 21,10.5"), /*#__PURE__*/ L("5,9.5 5,21 19,21 19,9.5"), /*#__PURE__*/ L("9.5,21 9.5,15 14.5,15 14.5,21"));
export const compassIcon = /*#__PURE__*/ def("compass", /*#__PURE__*/ C(12, 12, 9), /*#__PURE__*/ P("15.5,8.5 13.5,13.5 8.5,15.5 10.5,10.5"));
export const mapIcon = /*#__PURE__*/ def("map", /*#__PURE__*/ L("9,4 3,6 3,20 9,18 15,20 21,18 21,4 15,6 9,4"), /*#__PURE__*/ L("9,4 9,18"), /*#__PURE__*/ L("15,6 15,20"));
export const mapPinIcon = /*#__PURE__*/ def("map-pin", /*#__PURE__*/ A(12, 10, 7, -210, 30), /*#__PURE__*/ L("5.9,13.5 12,21 18.1,13.5"), /*#__PURE__*/ C(12, 10, 2.6));
export const navigationIcon = /*#__PURE__*/ def("navigation", /*#__PURE__*/ P("21,3 10,21 7,14 3,10"));
export const routeIcon = /*#__PURE__*/ def("route", /*#__PURE__*/ C(6, 19, 2.5), /*#__PURE__*/ C(18, 5, 2.5), /*#__PURE__*/ L("8.5,19 15,19 15,12 9,12 9,7.5 15.5,7.5"));
export const globeIcon = /*#__PURE__*/ def("globe", /*#__PURE__*/ C(12, 12, 9), /*#__PURE__*/ L("3,12 21,12"), /*#__PURE__*/ A(12, 12, 9, -90, 90), /*#__PURE__*/ L("12,3 8,7 8,17 12,21"), /*#__PURE__*/ L("12,3 16,7 16,17 12,21"));
export const flagIcon = /*#__PURE__*/ def("flag", /*#__PURE__*/ L("5,21 5,4"), /*#__PURE__*/ L("5,4 19,4 16,8 19,12 5,12"));
export const bookmarkIcon = /*#__PURE__*/ def("bookmark", /*#__PURE__*/ L("6,3 18,3 18,21 12,16 6,21 6,3"));
export const layersIcon = /*#__PURE__*/ def("layers", /*#__PURE__*/ P("12,3 22,8 12,13 2,8"), /*#__PURE__*/ L("2,13 12,18 22,13"), /*#__PURE__*/ L("2,18 12,23 22,18"));
export const gridIcon = /*#__PURE__*/ def("grid", /*#__PURE__*/ R(4, 4, 7, 7), /*#__PURE__*/ R(13, 4, 7, 7), /*#__PURE__*/ R(4, 13, 7, 7), /*#__PURE__*/ R(13, 13, 7, 7));
export const listIcon = /*#__PURE__*/ def("list", /*#__PURE__*/ L("9,6 21,6"), /*#__PURE__*/ L("9,12 21,12"), /*#__PURE__*/ L("9,18 21,18"), /*#__PURE__*/ L("4,6 4.01,6"), /*#__PURE__*/ L("4,12 4.01,12"), /*#__PURE__*/ L("4,18 4.01,18"));
export const menuIcon = /*#__PURE__*/ def("menu", /*#__PURE__*/ L("4,6 20,6"), /*#__PURE__*/ L("4,12 20,12"), /*#__PURE__*/ L("4,18 20,18"));
export const sidebarIcon = /*#__PURE__*/ def("sidebar", /*#__PURE__*/ R(3, 4, 18, 16), /*#__PURE__*/ L("9,4 9,20"));
export const columnsIcon = /*#__PURE__*/ def("columns", /*#__PURE__*/ R(3, 4, 18, 16), /*#__PURE__*/ L("9,4 9,20"), /*#__PURE__*/ L("15,4 15,20"));
export const layoutIcon = /*#__PURE__*/ def("layout", /*#__PURE__*/ R(3, 4, 18, 16), /*#__PURE__*/ L("3,9 21,9"), /*#__PURE__*/ L("9,9 9,20"));
export const maximizeIcon = /*#__PURE__*/ def("maximize", /*#__PURE__*/ L("4,9 4,4 9,4"), /*#__PURE__*/ L("15,4 20,4 20,9"), /*#__PURE__*/ L("20,15 20,20 15,20"), /*#__PURE__*/ L("9,20 4,20 4,15"));
export const minimizeIcon = /*#__PURE__*/ def("minimize", /*#__PURE__*/ L("9,4 9,9 4,9"), /*#__PURE__*/ L("20,9 15,9 15,4"), /*#__PURE__*/ L("15,20 15,15 20,15"), /*#__PURE__*/ L("4,15 9,15 9,20"));
export const moveIcon = /*#__PURE__*/ def("move", /*#__PURE__*/ L("12,3 12,21"), /*#__PURE__*/ L("3,12 21,12"), /*#__PURE__*/ L("9.5,5.5 12,3 14.5,5.5"), /*#__PURE__*/ L("9.5,18.5 12,21 14.5,18.5"), /*#__PURE__*/ L("5.5,9.5 3,12 5.5,14.5"), /*#__PURE__*/ L("18.5,9.5 21,12 18.5,14.5"));

/* --------------------------------- arrows -------------------------------- */
const arrow = (name: string, shaft: string, head: string) => def(name, /*#__PURE__*/ L(shaft), /*#__PURE__*/ L(head));
export const arrowUpIcon = /*#__PURE__*/ arrow("arrow-up", "12,20 12,4", "6,10 12,4 18,10");
export const arrowDownIcon = /*#__PURE__*/ arrow("arrow-down", "12,4 12,20", "6,14 12,20 18,14");
export const arrowLeftIcon = /*#__PURE__*/ arrow("arrow-left", "20,12 4,12", "10,6 4,12 10,18");
export const arrowRightIcon = /*#__PURE__*/ arrow("arrow-right", "4,12 20,12", "14,6 20,12 14,18");
export const arrowUpRightIcon = /*#__PURE__*/ arrow("arrow-up-right", "6,18 18,6", "9,6 18,6 18,15");
export const arrowUpLeftIcon = /*#__PURE__*/ arrow("arrow-up-left", "18,18 6,6", "15,6 6,6 6,15");
export const arrowDownRightIcon = /*#__PURE__*/ arrow("arrow-down-right", "6,6 18,18", "18,9 18,18 9,18");
export const arrowDownLeftIcon = /*#__PURE__*/ arrow("arrow-down-left", "18,6 6,18", "6,9 6,18 15,18");
export const chevronUpIcon = /*#__PURE__*/ def("chevron-up", /*#__PURE__*/ L("5,15 12,8 19,15"));
export const chevronDownIcon = /*#__PURE__*/ def("chevron-down", /*#__PURE__*/ L("5,9 12,16 19,9"));
export const chevronLeftIcon = /*#__PURE__*/ def("chevron-left", /*#__PURE__*/ L("15,5 8,12 15,19"));
export const chevronRightIcon = /*#__PURE__*/ def("chevron-right", /*#__PURE__*/ L("9,5 16,12 9,19"));
export const chevronsUpIcon = /*#__PURE__*/ def("chevrons-up", /*#__PURE__*/ L("5,13 12,6 19,13"), /*#__PURE__*/ L("5,19 12,12 19,19"));
export const chevronsDownIcon = /*#__PURE__*/ def("chevrons-down", /*#__PURE__*/ L("5,5 12,12 19,5"), /*#__PURE__*/ L("5,11 12,18 19,11"));
export const chevronsLeftIcon = /*#__PURE__*/ def("chevrons-left", /*#__PURE__*/ L("13,5 6,12 13,19"), /*#__PURE__*/ L("19,5 12,12 19,19"));
export const chevronsRightIcon = /*#__PURE__*/ def("chevrons-right", /*#__PURE__*/ L("11,5 18,12 11,19"), /*#__PURE__*/ L("5,5 12,12 5,19"));
export const cornerUpLeftIcon = /*#__PURE__*/ def("corner-up-left", /*#__PURE__*/ L("9,14 4,9 9,4"), /*#__PURE__*/ L("4,9 15,9 20,14 20,20"));
export const cornerUpRightIcon = /*#__PURE__*/ def("corner-up-right", /*#__PURE__*/ L("15,14 20,9 15,4"), /*#__PURE__*/ L("20,9 9,9 4,14 4,20"));
export const trendingUpIcon = /*#__PURE__*/ def("trending-up", /*#__PURE__*/ L("3,17 9,11 13,15 21,7"), /*#__PURE__*/ L("15,7 21,7 21,13"));
export const trendingDownIcon = /*#__PURE__*/ def("trending-down", /*#__PURE__*/ L("3,7 9,13 13,9 21,17"), /*#__PURE__*/ L("15,17 21,17 21,11"));

/* --------------------------------- actions ------------------------------- */
export const plusIcon = /*#__PURE__*/ def("plus", /*#__PURE__*/ L("12,5 12,19"), /*#__PURE__*/ L("5,12 19,12"));
export const minusIcon = /*#__PURE__*/ def("minus", /*#__PURE__*/ L("5,12 19,12"));
export const xIcon = /*#__PURE__*/ def("x", /*#__PURE__*/ L("6,6 18,18"), /*#__PURE__*/ L("18,6 6,18"));
export const checkIcon = /*#__PURE__*/ def("check", /*#__PURE__*/ L("4,12.5 9.5,18 20,6.5"));
export const pencilIcon = /*#__PURE__*/ def("pencil", /*#__PURE__*/ L("4,20 4,16 16,4 20,8 8,20 4,20"), /*#__PURE__*/ L("14,6 18,10"));
export const trashIcon = /*#__PURE__*/ def("trash", /*#__PURE__*/ L("4,7 20,7"), /*#__PURE__*/ L("9,7 9,4 15,4 15,7"), /*#__PURE__*/ L("6,7 7,21 17,21 18,7"), /*#__PURE__*/ L("10,11 10,17"), /*#__PURE__*/ L("14,11 14,17"));
export const copyIcon = /*#__PURE__*/ def("copy", /*#__PURE__*/ R(9, 9, 11, 11), /*#__PURE__*/ L("5,15 4,15 4,4 15,4 15,5"));
export const downloadIcon = /*#__PURE__*/ def("download", /*#__PURE__*/ L("12,4 12,15"), /*#__PURE__*/ L("6,10 12,16 18,10"), /*#__PURE__*/ L("4,21 20,21"));
export const uploadIcon = /*#__PURE__*/ def("upload", /*#__PURE__*/ L("12,15 12,4"), /*#__PURE__*/ L("6,9 12,3 18,9"), /*#__PURE__*/ L("4,21 20,21"));
export const shareIcon = /*#__PURE__*/ def("share", /*#__PURE__*/ C(6, 12, 2.5), /*#__PURE__*/ C(18, 5, 2.5), /*#__PURE__*/ C(18, 19, 2.5), /*#__PURE__*/ L("8.2,10.8 15.8,6.2"), /*#__PURE__*/ L("8.2,13.2 15.8,17.8"));
export const externalLinkIcon = /*#__PURE__*/ def("external-link", /*#__PURE__*/ L("14,4 20,4 20,10"), /*#__PURE__*/ L("20,4 11,13"), /*#__PURE__*/ L("19,14 19,20 5,20 5,5 11,5"));
export const refreshCwIcon = /*#__PURE__*/ def("refresh-cw", /*#__PURE__*/ A(12, 12, 8, -60, 300), /*#__PURE__*/ L("20,4 20,9 15,9"));
export const undoIcon = /*#__PURE__*/ def("undo", /*#__PURE__*/ L("9,14 4,9 9,4"), /*#__PURE__*/ L("4,9 14,9 20,15 20,20 4,20"));
export const redoIcon = /*#__PURE__*/ def("redo", /*#__PURE__*/ L("15,14 20,9 15,4"), /*#__PURE__*/ L("20,9 10,9 4,15 4,20 20,20"));
export const saveIcon = /*#__PURE__*/ def("save", /*#__PURE__*/ L("5,3 19,3 21,5 21,21 3,21 3,3 5,3"), /*#__PURE__*/ L("7,3 7,9 16,9 16,3"), /*#__PURE__*/ R(7, 14, 10, 7));
export const printerIcon = /*#__PURE__*/ def("printer", /*#__PURE__*/ L("7,8 7,3 17,3 17,8"), /*#__PURE__*/ R(3, 8, 18, 8), /*#__PURE__*/ R(7, 13, 10, 8), /*#__PURE__*/ L("17.5,11 17.51,11"));
export const searchIcon = /*#__PURE__*/ def("search", /*#__PURE__*/ C(11, 11, 7), /*#__PURE__*/ L("16.5,16.5 21,21"));
export const filterIcon = /*#__PURE__*/ def("filter", /*#__PURE__*/ P("4,5 20,5 14,12 14,19 10,21 10,12"));
export const slidersIcon = /*#__PURE__*/ def("sliders", /*#__PURE__*/ L("5,7 15,7"), /*#__PURE__*/ L("19,7 21,7"), /*#__PURE__*/ C(17, 7, 2), /*#__PURE__*/ L("3,12 7,12"), /*#__PURE__*/ L("11,12 21,12"), /*#__PURE__*/ C(9, 12, 2), /*#__PURE__*/ L("5,17 13,17"), /*#__PURE__*/ L("17,17 21,17"), /*#__PURE__*/ C(15, 17, 2));
export const moreHorizontalIcon = /*#__PURE__*/ def("more-horizontal", /*#__PURE__*/ C(5, 12, 1.4), /*#__PURE__*/ C(12, 12, 1.4), /*#__PURE__*/ C(19, 12, 1.4));
export const moreVerticalIcon = /*#__PURE__*/ def("more-vertical", /*#__PURE__*/ C(12, 5, 1.4), /*#__PURE__*/ C(12, 12, 1.4), /*#__PURE__*/ C(12, 19, 1.4));
export const settingsIcon = /*#__PURE__*/ def("settings", /*#__PURE__*/ C(12, 12, 6.5), /*#__PURE__*/ C(12, 12, 2.6), /*#__PURE__*/ L("12,2.5 12,5"), /*#__PURE__*/ L("12,19 12,21.5"), /*#__PURE__*/ L("2.5,12 5,12"), /*#__PURE__*/ L("19,12 21.5,12"), /*#__PURE__*/ L("5.3,5.3 7,7"), /*#__PURE__*/ L("17,17 18.7,18.7"), /*#__PURE__*/ L("18.7,5.3 17,7"), /*#__PURE__*/ L("7,17 5.3,18.7"));
/* ------------------------------ communication ---------------------------- */
export const mailIcon = /*#__PURE__*/ def("mail", /*#__PURE__*/ R(3, 5, 18, 14), /*#__PURE__*/ L("3,7 12,13 21,7"));
export const messageSquareIcon = /*#__PURE__*/ def("message-square", /*#__PURE__*/ L("4,4 20,4 20,16 9,16 4,21 4,4"));
export const messageCircleIcon = /*#__PURE__*/ def("message-circle", /*#__PURE__*/ A(12, 11, 8, -200, 130), /*#__PURE__*/ L("6.5,17.5 4,21 9,19"));
export const phoneIcon = /*#__PURE__*/ def("phone", /*#__PURE__*/ L("5,4 9,4 11,9 8.5,11 12,15.5 14.5,13 19,15 19,20 16,20 8,16 4,8 5,4"));
export const bellIcon = /*#__PURE__*/ def("bell", /*#__PURE__*/ L("6,16 6,11"), /*#__PURE__*/ A(12, 11, 6, 180, 360), /*#__PURE__*/ L("18,11 18,16 20,19 4,19 6,16"), /*#__PURE__*/ A(12, 19, 2.2, 0, 180));
export const bellOffIcon = /*#__PURE__*/ def("bell-off", /*#__PURE__*/ L("6,16 6,11"), /*#__PURE__*/ A(12, 11, 6, 180, 300), /*#__PURE__*/ L("18,14 18,16 20,19 4,19 6,16"), /*#__PURE__*/ L("4,4 20,20"));
export const sendIcon = /*#__PURE__*/ def("send", /*#__PURE__*/ P("21,3 10,21 7,14 3,10"), /*#__PURE__*/ L("21,3 7,14"));
export const inboxIcon = /*#__PURE__*/ def("inbox", /*#__PURE__*/ L("3,13 8,13 10,16 14,16 16,13 21,13"), /*#__PURE__*/ L("5,5 19,5 21,13 21,19 3,19 3,13 5,5"));
export const atSignIcon = /*#__PURE__*/ def("at-sign", /*#__PURE__*/ C(12, 12, 3.8), /*#__PURE__*/ A(12, 12, 8.5, -50, 270), /*#__PURE__*/ L("15.8,8.5 15.8,15.5 18,17 20,15"));
export const hashIcon = /*#__PURE__*/ def("hash", /*#__PURE__*/ L("10,3 8,21"), /*#__PURE__*/ L("16,3 14,21"), /*#__PURE__*/ L("4,9 20,9"), /*#__PURE__*/ L("4,15 20,15"));
export const micIcon = /*#__PURE__*/ def("mic", /*#__PURE__*/ R(9, 3, 6, 11), /*#__PURE__*/ A(12, 11, 6, 0, 180), /*#__PURE__*/ L("12,17 12,21"), /*#__PURE__*/ L("8,21 16,21"));
export const micOffIcon = /*#__PURE__*/ def("mic-off", /*#__PURE__*/ L("9,5 9,11"), /*#__PURE__*/ L("15,3 15,11"), /*#__PURE__*/ A(12, 11, 6, 20, 160), /*#__PURE__*/ L("12,17 12,21"), /*#__PURE__*/ L("4,4 20,20"));
export const videoIcon = /*#__PURE__*/ def("video", /*#__PURE__*/ R(3, 6, 13, 12), /*#__PURE__*/ L("16,10 21,7 21,17 16,14"));
export const videoOffIcon = /*#__PURE__*/ def("video-off", /*#__PURE__*/ L("3,6 13,6"), /*#__PURE__*/ L("16,10 21,7 21,17 16,14 16,18 3,18 3,10"), /*#__PURE__*/ L("4,4 20,20"));
export const headphonesIcon = /*#__PURE__*/ def("headphones", /*#__PURE__*/ A(12, 13, 8, 180, 360), /*#__PURE__*/ R(4, 13, 4, 7), /*#__PURE__*/ R(16, 13, 4, 7), /*#__PURE__*/ L("20,20 20,21 14,21"));
export const rssIcon = /*#__PURE__*/ def("rss", /*#__PURE__*/ L("5,19 5.01,19"), /*#__PURE__*/ A(5, 19, 7, -90, 0), /*#__PURE__*/ A(5, 19, 13, -90, 0));
export const megaphoneIcon = /*#__PURE__*/ def("megaphone", /*#__PURE__*/ L("3,11 3,14 18,19 18,5 3,11"), /*#__PURE__*/ L("7,14 8,20 12,20 11,15"), /*#__PURE__*/ A(19, 12, 3, -70, 70));
export const replyIcon = /*#__PURE__*/ def("reply", /*#__PURE__*/ L("9,14 4,9 9,4"), /*#__PURE__*/ L("4,9 14,9 20,15 20,20"));
export const forwardIcon = /*#__PURE__*/ def("forward", /*#__PURE__*/ L("15,14 20,9 15,4"), /*#__PURE__*/ L("20,9 10,9 4,15 4,20"));
export const phoneCallIcon = /*#__PURE__*/ def("phone-call", /*#__PURE__*/ L("5,4 9,4 11,9 8.5,11 12,15.5 14.5,13 19,15 19,20 16,20 8,16 4,8 5,4"), /*#__PURE__*/ A(15, 9, 5, -60, 30), /*#__PURE__*/ A(15, 9, 8.5, -60, 30));

/* ---------------------------------- files -------------------------------- */
export const fileIcon = /*#__PURE__*/ def("file", /*#__PURE__*/ L("7,3 14,3 19,8 19,21 7,21 7,3"), /*#__PURE__*/ L("14,3 14,8 19,8"));
export const fileTextIcon = /*#__PURE__*/ def("file-text", /*#__PURE__*/ L("7,3 14,3 19,8 19,21 7,21 7,3"), /*#__PURE__*/ L("14,3 14,8 19,8"), /*#__PURE__*/ L("10,13 16,13"), /*#__PURE__*/ L("10,17 16,17"));
export const folderIcon = /*#__PURE__*/ def("folder", /*#__PURE__*/ L("3,7 9,7 11,9 21,9 21,19 3,19 3,7"));
export const folderOpenIcon = /*#__PURE__*/ def("folder-open", /*#__PURE__*/ L("3,7 9,7 11,9 20,9"), /*#__PURE__*/ L("3,19 5,11 22,11 20,19 3,19"));
export const archiveIcon = /*#__PURE__*/ def("archive", /*#__PURE__*/ R(3, 4, 18, 5), /*#__PURE__*/ L("5,9 5,20 19,20 19,9"), /*#__PURE__*/ L("10,13 14,13"));
export const clipboardIcon = /*#__PURE__*/ def("clipboard", /*#__PURE__*/ R(6, 4, 12, 17), /*#__PURE__*/ R(9, 2, 6, 4), /*#__PURE__*/ L("9,12 15,12"), /*#__PURE__*/ L("9,16 13,16"));
export const bookIcon = /*#__PURE__*/ def("book", /*#__PURE__*/ L("5,3 19,3 19,21 5,21 5,3"), /*#__PURE__*/ L("5,17 19,17"), /*#__PURE__*/ L("9,3 9,17"));
export const bookOpenIcon = /*#__PURE__*/ def("book-open", /*#__PURE__*/ L("12,6 8,4 3,4 3,19 8,19 12,21 16,19 21,19 21,4 16,4 12,6"), /*#__PURE__*/ L("12,6 12,21"));
export const newspaperIcon = /*#__PURE__*/ def("newspaper", /*#__PURE__*/ R(3, 5, 15, 15), /*#__PURE__*/ L("18,9 21,9 21,20 6,20"), /*#__PURE__*/ L("7,9 14,9"), /*#__PURE__*/ L("7,13 14,13"), /*#__PURE__*/ L("7,17 11,17"));
export const imageIcon = /*#__PURE__*/ def("image", /*#__PURE__*/ R(3, 5, 18, 14), /*#__PURE__*/ C(9, 10, 1.8), /*#__PURE__*/ L("3,17 9,12 13,15 16,12 21,16"));
export const filmIcon = /*#__PURE__*/ def("film", /*#__PURE__*/ R(3, 4, 18, 16), /*#__PURE__*/ L("8,4 8,20"), /*#__PURE__*/ L("16,4 16,20"), /*#__PURE__*/ L("3,9 8,9"), /*#__PURE__*/ L("3,15 8,15"), /*#__PURE__*/ L("16,9 21,9"), /*#__PURE__*/ L("16,15 21,15"));
export const musicIcon = /*#__PURE__*/ def("music", /*#__PURE__*/ L("9,18 9,5 20,3 20,16"), /*#__PURE__*/ C(6.5, 18, 2.5), /*#__PURE__*/ C(17.5, 16, 2.5));
export const paperclipIcon = /*#__PURE__*/ def("paperclip", /*#__PURE__*/ L("9,20 9,7"), /*#__PURE__*/ A(12, 7, 3, 180, 360), /*#__PURE__*/ L("15,7 15,17"), /*#__PURE__*/ A(12, 17, 3, 0, 180), /*#__PURE__*/ L("9,17 9,10"), /*#__PURE__*/ A(11, 10, 2, 180, 360), /*#__PURE__*/ L("13,10 13,15"));
export const linkIcon = /*#__PURE__*/ def("link", /*#__PURE__*/ A(8.5, 15.5, 4.5, 0, 270), /*#__PURE__*/ A(15.5, 8.5, 4.5, 180, 450), /*#__PURE__*/ L("10,14 14,10"));
export const codeIcon = /*#__PURE__*/ def("code", /*#__PURE__*/ L("8,7 3,12 8,17"), /*#__PURE__*/ L("16,7 21,12 16,17"), /*#__PURE__*/ L("13.5,4 10.5,20"));
export const terminalIcon = /*#__PURE__*/ def("terminal", /*#__PURE__*/ R(3, 4, 18, 16), /*#__PURE__*/ L("7,9 11,12 7,15"), /*#__PURE__*/ L("13,16 17,16"));
export const databaseIcon = /*#__PURE__*/ def("database", /*#__PURE__*/ E(12, 5.5, 7, 2.8, 0, 360), /*#__PURE__*/ L("5,5.5 5,18.5"), /*#__PURE__*/ L("19,5.5 19,18.5"), /*#__PURE__*/ E(12, 18.5, 7, 2.8, 0, 180), /*#__PURE__*/ E(12, 12, 7, 2.8, 0, 180));
export const serverIcon = /*#__PURE__*/ def("server", /*#__PURE__*/ R(3, 4, 18, 7), /*#__PURE__*/ R(3, 13, 18, 7), /*#__PURE__*/ L("6.5,7.5 6.51,7.5"), /*#__PURE__*/ L("6.5,16.5 6.51,16.5"));
export const hardDriveIcon = /*#__PURE__*/ def("hard-drive", /*#__PURE__*/ L("4,13 7,5 17,5 20,13 20,19 4,19 4,13"), /*#__PURE__*/ L("4,13 20,13"), /*#__PURE__*/ L("17,16 17.01,16"));

/* ---------------------------------- media -------------------------------- */
export const playIcon = /*#__PURE__*/ def("play", /*#__PURE__*/ P("7,4 20,12 7,20"));
export const pauseIcon = /*#__PURE__*/ def("pause", /*#__PURE__*/ L("8,5 8,19"), /*#__PURE__*/ L("16,5 16,19"));
export const skipBackIcon = /*#__PURE__*/ def("skip-back", /*#__PURE__*/ P("19,5 9,12 19,19"), /*#__PURE__*/ L("6,5 6,19"));
export const skipForwardIcon = /*#__PURE__*/ def("skip-forward", /*#__PURE__*/ P("5,5 15,12 5,19"), /*#__PURE__*/ L("18,5 18,19"));
export const volumeIcon = /*#__PURE__*/ def("volume", /*#__PURE__*/ P("4,10 8,10 14,5 14,19 8,14 4,14"), /*#__PURE__*/ A(15, 12, 4.5, -60, 60), /*#__PURE__*/ A(15, 12, 8, -55, 55));
export const volumeXIcon = /*#__PURE__*/ def("volume-x", /*#__PURE__*/ P("4,10 8,10 14,5 14,19 8,14 4,14"), /*#__PURE__*/ L("17,9 22,14"), /*#__PURE__*/ L("22,9 17,14"));
export const cameraIcon = /*#__PURE__*/ def("camera", /*#__PURE__*/ R(3, 7, 18, 13), /*#__PURE__*/ L("8,7 10,4 14,4 16,7"), /*#__PURE__*/ C(12, 13.5, 3.5));
export const apertureIcon = /*#__PURE__*/ def("aperture", /*#__PURE__*/ C(12, 12, 9), /*#__PURE__*/ L("12,3 15,10"), /*#__PURE__*/ L("20,8 13,12"), /*#__PURE__*/ L("19,17 12,14"), /*#__PURE__*/ L("12,21 9,14"), /*#__PURE__*/ L("4,16 11,12"), /*#__PURE__*/ L("5,7 12,10"));
export const zapIcon = /*#__PURE__*/ def("zap", /*#__PURE__*/ P("13,2 4,14 11,14 9,22 20,10 13,10"));
export const sunIcon = /*#__PURE__*/ def("sun", /*#__PURE__*/ C(12, 12, 4), /*#__PURE__*/ L("12,2 12,5"), /*#__PURE__*/ L("12,19 12,22"), /*#__PURE__*/ L("2,12 5,12"), /*#__PURE__*/ L("19,12 22,12"), /*#__PURE__*/ L("4.5,4.5 6.5,6.5"), /*#__PURE__*/ L("17.5,17.5 19.5,19.5"), /*#__PURE__*/ L("19.5,4.5 17.5,6.5"), /*#__PURE__*/ L("6.5,17.5 4.5,19.5"));
export const moonIcon = /*#__PURE__*/ def("moon", /*#__PURE__*/ A(12, 12, 9, 60, 300), /*#__PURE__*/ A(16, 12, 7, 110, 250));
export const eyeIcon = /*#__PURE__*/ def("eye", /*#__PURE__*/ E(12, 12, 10, 6, 180, 360), /*#__PURE__*/ E(12, 12, 10, 6, 0, 180), /*#__PURE__*/ C(12, 12, 3));
export const eyeOffIcon = /*#__PURE__*/ def("eye-off", /*#__PURE__*/ E(12, 12, 10, 6, 180, 330), /*#__PURE__*/ E(12, 12, 10, 6, 20, 180), /*#__PURE__*/ A(12, 12, 3, 0, 180), /*#__PURE__*/ L("4,4 20,20"));
export const rotateCwIcon = /*#__PURE__*/ def("rotate-cw", /*#__PURE__*/ A(12, 12, 8, -60, 300), /*#__PURE__*/ L("20,4 20,9 15,9"));
export const rotateCcwIcon = /*#__PURE__*/ def("rotate-ccw", /*#__PURE__*/ A(12, 12, 8, 240, -120), /*#__PURE__*/ L("4,4 4,9 9,9"));
export const repeatIcon = /*#__PURE__*/ def("repeat", /*#__PURE__*/ L("17,3 21,7 17,11"), /*#__PURE__*/ L("21,7 7,7 4,10"), /*#__PURE__*/ L("7,21 3,17 7,13"), /*#__PURE__*/ L("3,17 17,17 20,14"));
export const shuffleIcon = /*#__PURE__*/ def("shuffle", /*#__PURE__*/ L("3,7 8,7 16,17 21,17"), /*#__PURE__*/ L("18,14 21,17 18,20"), /*#__PURE__*/ L("3,17 8,17 11,14"), /*#__PURE__*/ L("13,10 16,7 21,7"), /*#__PURE__*/ L("18,4 21,7 18,10"));

/* -------------------------------- commerce ------------------------------- */
export const cartIcon = /*#__PURE__*/ def("cart", /*#__PURE__*/ L("2,3 5,3 7,16 19,16 21,7 6,7"), /*#__PURE__*/ C(9, 20, 1.6), /*#__PURE__*/ C(17, 20, 1.6));
export const bagIcon = /*#__PURE__*/ def("bag", /*#__PURE__*/ L("5,8 19,8 20,21 4,21 5,8"), /*#__PURE__*/ A(12, 8, 4, 180, 360));
export const creditCardIcon = /*#__PURE__*/ def("credit-card", /*#__PURE__*/ R(3, 5, 18, 14), /*#__PURE__*/ L("3,10 21,10"), /*#__PURE__*/ L("7,15 11,15"));
export const walletIcon = /*#__PURE__*/ def("wallet", /*#__PURE__*/ R(3, 6, 18, 13), /*#__PURE__*/ L("3,10 15,10"), /*#__PURE__*/ L("15,12 21,12 21,16 15,16"), /*#__PURE__*/ L("18,14 18.01,14"));
export const percentIcon = /*#__PURE__*/ def("percent", /*#__PURE__*/ C(7, 7, 3), /*#__PURE__*/ C(17, 17, 3), /*#__PURE__*/ L("19,5 5,19"));
export const tagIcon = /*#__PURE__*/ def("tag", /*#__PURE__*/ L("3,3 12,3 21,12 12,21 3,12 3,3"), /*#__PURE__*/ C(8, 8, 1.6));
export const giftIcon = /*#__PURE__*/ def("gift", /*#__PURE__*/ R(4, 10, 16, 11), /*#__PURE__*/ L("3,7 21,7 21,10 3,10"), /*#__PURE__*/ L("12,7 12,21"), /*#__PURE__*/ A(9, 5, 2.5, 90, 360), /*#__PURE__*/ A(15, 5, 2.5, 180, 450));
export const truckIcon = /*#__PURE__*/ def("truck", /*#__PURE__*/ R(2, 6, 12, 11), /*#__PURE__*/ L("14,10 19,10 22,14 22,17 14,17"), /*#__PURE__*/ C(7, 19, 2), /*#__PURE__*/ C(17, 19, 2), /*#__PURE__*/ L("9,19 15,19"));
export const packageIcon = /*#__PURE__*/ def("package", /*#__PURE__*/ P("12,3 21,7.5 21,16.5 12,21 3,16.5 3,7.5"), /*#__PURE__*/ L("3,7.5 12,12 21,7.5"), /*#__PURE__*/ L("12,12 12,21"));
export const storeIcon = /*#__PURE__*/ def("store", /*#__PURE__*/ L("4,10 5,4 19,4 20,10"), /*#__PURE__*/ A(7, 10, 3, 0, 180), /*#__PURE__*/ A(13, 10, 3, 0, 180), /*#__PURE__*/ A(19, 10, 1, 0, 180), /*#__PURE__*/ L("5,13 5,20 19,20 19,13"), /*#__PURE__*/ L("10,20 10,15 14,15 14,20"));
export const receiptIcon = /*#__PURE__*/ def("receipt", /*#__PURE__*/ L("6,3 18,3 18,21 15,19 12,21 9,19 6,21 6,3"), /*#__PURE__*/ L("9,8 15,8"), /*#__PURE__*/ L("9,12 15,12"));
export const calculatorIcon = /*#__PURE__*/ def("calculator", /*#__PURE__*/ R(6, 3, 12, 18), /*#__PURE__*/ L("9,7 15,7"), /*#__PURE__*/ L("9,12 9.01,12"), /*#__PURE__*/ L("12,12 12.01,12"), /*#__PURE__*/ L("15,12 15.01,12"), /*#__PURE__*/ L("9,16 9.01,16"), /*#__PURE__*/ L("12,16 12.01,16"), /*#__PURE__*/ L("15,16 15.01,16"));
export const piggyBankIcon = /*#__PURE__*/ def("piggy-bank", /*#__PURE__*/ A(11, 13, 7, -30, 320), /*#__PURE__*/ C(16, 11, 1), /*#__PURE__*/ L("18,10 21,11 20,14"), /*#__PURE__*/ L("8,19 8,21"), /*#__PURE__*/ L("14,19 14,21"), /*#__PURE__*/ L("10,6 12,8"));
export const banknoteIcon = /*#__PURE__*/ def("banknote", /*#__PURE__*/ R(2, 6, 20, 12), /*#__PURE__*/ C(12, 12, 3), /*#__PURE__*/ L("5.5,9.5 5.51,9.5"), /*#__PURE__*/ L("18.5,14.5 18.51,14.5"));
export const chartBarIcon = /*#__PURE__*/ def("chart-bar", /*#__PURE__*/ L("4,20 20,20"), /*#__PURE__*/ L("7,20 7,12"), /*#__PURE__*/ L("12,20 12,5"), /*#__PURE__*/ L("17,20 17,9"));
export const chartLineIcon = /*#__PURE__*/ def("chart-line", /*#__PURE__*/ L("4,4 4,20 20,20"), /*#__PURE__*/ L("7,15 11,10 14,13 19,7"));
export const chartPieIcon = /*#__PURE__*/ def("chart-pie", /*#__PURE__*/ A(12, 12, 9, -90, 270), /*#__PURE__*/ L("12,12 12,3"), /*#__PURE__*/ L("12,12 21,12"));

/* --------------------------------- status -------------------------------- */
export const infoIcon = /*#__PURE__*/ def("info", /*#__PURE__*/ C(12, 12, 9), /*#__PURE__*/ L("12,11 12,16"), /*#__PURE__*/ L("12,8 12.01,8"));
export const alertTriangleIcon = /*#__PURE__*/ def("alert-triangle", /*#__PURE__*/ P("12,4 22,20 2,20"), /*#__PURE__*/ L("12,10 12,14"), /*#__PURE__*/ L("12,17 12.01,17"));
export const alertCircleIcon = /*#__PURE__*/ def("alert-circle", /*#__PURE__*/ C(12, 12, 9), /*#__PURE__*/ L("12,8 12,13"), /*#__PURE__*/ L("12,16.5 12.01,16.5"));
export const checkCircleIcon = /*#__PURE__*/ def("check-circle", /*#__PURE__*/ C(12, 12, 9), /*#__PURE__*/ L("8.5,12.5 11,15 15.5,9.5"));
export const xCircleIcon = /*#__PURE__*/ def("x-circle", /*#__PURE__*/ C(12, 12, 9), /*#__PURE__*/ L("9,9 15,15"), /*#__PURE__*/ L("15,9 9,15"));
export const helpCircleIcon = /*#__PURE__*/ def("help-circle", /*#__PURE__*/ C(12, 12, 9), /*#__PURE__*/ A(12, 10, 3, 180, 400), /*#__PURE__*/ L("12,13 12,15"), /*#__PURE__*/ L("12,18 12.01,18"));
export const shieldIcon = /*#__PURE__*/ def("shield", /*#__PURE__*/ L("12,3 20,6 20,12"), /*#__PURE__*/ A(12, 12, 8, 0, 180), /*#__PURE__*/ L("4,12 4,6 12,3"));
export const shieldCheckIcon = /*#__PURE__*/ def("shield-check", /*#__PURE__*/ L("12,3 20,6 20,12"), /*#__PURE__*/ A(12, 12, 8, 0, 180), /*#__PURE__*/ L("4,12 4,6 12,3"), /*#__PURE__*/ L("9,12 11.5,14.5 15.5,9.5"));
export const lockIcon = /*#__PURE__*/ def("lock", /*#__PURE__*/ R(6, 11, 12, 10), /*#__PURE__*/ A(12, 11, 4.5, 180, 360), /*#__PURE__*/ L("12,15 12,17.5"));
export const unlockIcon = /*#__PURE__*/ def("unlock", /*#__PURE__*/ R(6, 11, 12, 10), /*#__PURE__*/ A(12, 11, 4.5, 180, 330), /*#__PURE__*/ L("12,15 12,17.5"));
export const keyIcon = /*#__PURE__*/ def("key", /*#__PURE__*/ C(8, 15, 4.5), /*#__PURE__*/ L("11.5,11.5 20,3"), /*#__PURE__*/ L("16,7 19,10"), /*#__PURE__*/ L("13.5,9.5 16,12"));
export const fingerprintIcon = /*#__PURE__*/ def("fingerprint", /*#__PURE__*/ A(12, 13, 8, 180, 360), /*#__PURE__*/ A(12, 13, 5.5, 180, 360), /*#__PURE__*/ A(12, 13, 3, 180, 360), /*#__PURE__*/ L("12,13 12,18"), /*#__PURE__*/ L("6.5,15 6.5,19"), /*#__PURE__*/ L("17.5,15 17.5,19"));
export const banIcon = /*#__PURE__*/ def("ban", /*#__PURE__*/ C(12, 12, 9), /*#__PURE__*/ L("5.5,5.5 18.5,18.5"));
export const clockIcon = /*#__PURE__*/ def("clock", /*#__PURE__*/ C(12, 12, 9), /*#__PURE__*/ L("12,7 12,12 15.5,14"));
export const timerIcon = /*#__PURE__*/ def("timer", /*#__PURE__*/ C(12, 13, 8), /*#__PURE__*/ L("12,9 12,13 15,15"), /*#__PURE__*/ L("9,2.5 15,2.5"), /*#__PURE__*/ L("12,2.5 12,5"));
export const hourglassIcon = /*#__PURE__*/ def("hourglass", /*#__PURE__*/ L("6,3 18,3"), /*#__PURE__*/ L("6,21 18,21"), /*#__PURE__*/ L("7,3 7,7 12,12 17,7 17,3"), /*#__PURE__*/ L("7,21 7,17 12,12 17,17 17,21"));
export const calendarIcon = /*#__PURE__*/ def("calendar", /*#__PURE__*/ R(4, 5, 16, 16), /*#__PURE__*/ L("4,10 20,10"), /*#__PURE__*/ L("8,3 8,7"), /*#__PURE__*/ L("16,3 16,7"));
export const calendarCheckIcon = /*#__PURE__*/ def("calendar-check", /*#__PURE__*/ R(4, 5, 16, 16), /*#__PURE__*/ L("4,10 20,10"), /*#__PURE__*/ L("8,3 8,7"), /*#__PURE__*/ L("16,3 16,7"), /*#__PURE__*/ L("9,15.5 11,17.5 15,13.5"));

/* --------------------------------- people -------------------------------- */
export const userIcon = /*#__PURE__*/ def("user", /*#__PURE__*/ C(12, 8, 4), /*#__PURE__*/ L("4,21 6,16 12,14 18,16 20,21"));
export const usersIcon = /*#__PURE__*/ def("users", /*#__PURE__*/ C(9, 8, 3.5), /*#__PURE__*/ L("2,20 4,15.5 9,14 14,15.5 16,20"), /*#__PURE__*/ A(17, 8, 3.5, -70, 90), /*#__PURE__*/ L("17,14 20,15.5 22,20"));
export const userPlusIcon = /*#__PURE__*/ def("user-plus", /*#__PURE__*/ C(10, 8, 4), /*#__PURE__*/ L("2,21 4,16 10,14 15,15.5"), /*#__PURE__*/ L("18,14 18,20"), /*#__PURE__*/ L("15,17 21,17"));
export const userCheckIcon = /*#__PURE__*/ def("user-check", /*#__PURE__*/ C(10, 8, 4), /*#__PURE__*/ L("2,21 4,16 10,14 15,15.5"), /*#__PURE__*/ L("15,18 17.5,20.5 22,15.5"));
export const userXIcon = /*#__PURE__*/ def("user-x", /*#__PURE__*/ C(10, 8, 4), /*#__PURE__*/ L("2,21 4,16 10,14 15,15.5"), /*#__PURE__*/ L("16,15 21,20"), /*#__PURE__*/ L("21,15 16,20"));
export const smileIcon = /*#__PURE__*/ def("smile", /*#__PURE__*/ C(12, 12, 9), /*#__PURE__*/ L("9,10 9.01,10"), /*#__PURE__*/ L("15,10 15.01,10"), /*#__PURE__*/ A(12, 13, 4.5, 20, 160));
export const frownIcon = /*#__PURE__*/ def("frown", /*#__PURE__*/ C(12, 12, 9), /*#__PURE__*/ L("9,10 9.01,10"), /*#__PURE__*/ L("15,10 15.01,10"), /*#__PURE__*/ A(12, 17, 4.5, 200, 340));
export const heartIcon = /*#__PURE__*/ def("heart", /*#__PURE__*/ A(8, 9, 4, 180, 360), /*#__PURE__*/ A(16, 9, 4, 180, 360), /*#__PURE__*/ L("4,9 12,20 20,9"));
export const starIcon = /*#__PURE__*/ def("star", /*#__PURE__*/ P("12,3 14.7,8.6 21,9.3 16.4,13.7 17.8,20 12,16.8 6.2,20 7.6,13.7 3,9.3 9.3,8.6"));
export const thumbsUpIcon = /*#__PURE__*/ def("thumbs-up", /*#__PURE__*/ R(3, 11, 4, 10), /*#__PURE__*/ L("7,21 7,11 12,11 14,4 17,4 16,9 21,9 20,21 7,21"));
export const thumbsDownIcon = /*#__PURE__*/ def("thumbs-down", /*#__PURE__*/ R(17, 3, 4, 10), /*#__PURE__*/ L("17,3 17,13 12,13 10,20 7,20 8,15 3,15 4,3 17,3"));
export const awardIcon = /*#__PURE__*/ def("award", /*#__PURE__*/ C(12, 9, 6), /*#__PURE__*/ L("8.5,14 7,21 12,18 17,21 15.5,14"));
export const crownIcon = /*#__PURE__*/ def("crown", /*#__PURE__*/ P("4,18 3,7 9,11 12,5 15,11 21,7 20,18"), /*#__PURE__*/ L("4,21 20,21"));
export const briefcaseIcon = /*#__PURE__*/ def("briefcase", /*#__PURE__*/ R(3, 8, 18, 12), /*#__PURE__*/ L("9,8 9,5 15,5 15,8"), /*#__PURE__*/ L("3,13 21,13"));
export const accessibilityIcon = /*#__PURE__*/ def("accessibility", /*#__PURE__*/ C(13, 4.5, 1.8), /*#__PURE__*/ L("6,8.5 20,8.5"), /*#__PURE__*/ L("13,8.5 13,14 17,14 18.5,19"), /*#__PURE__*/ A(12, 15, 6, -60, 200));

/* --------------------------------- devices ------------------------------- */
export const smartphoneIcon = /*#__PURE__*/ def("smartphone", /*#__PURE__*/ R(7, 2, 10, 20), /*#__PURE__*/ L("11,18.5 13,18.5"));
export const monitorIcon = /*#__PURE__*/ def("monitor", /*#__PURE__*/ R(3, 4, 18, 13), /*#__PURE__*/ L("12,17 12,21"), /*#__PURE__*/ L("8,21 16,21"));
export const laptopIcon = /*#__PURE__*/ def("laptop", /*#__PURE__*/ R(5, 5, 14, 11), /*#__PURE__*/ L("3,20 21,20 19,16 5,16 3,20"));
export const tvIcon = /*#__PURE__*/ def("tv", /*#__PURE__*/ R(3, 6, 18, 13), /*#__PURE__*/ L("8,3 12,6 16,3"));
export const watchIcon = /*#__PURE__*/ def("watch", /*#__PURE__*/ R(7, 7, 10, 10), /*#__PURE__*/ L("9,7 10,3 14,3 15,7"), /*#__PURE__*/ L("9,17 10,21 14,21 15,17"), /*#__PURE__*/ L("12,10 12,12 14,13"));
export const keyboardIcon = /*#__PURE__*/ def("keyboard", /*#__PURE__*/ R(2, 6, 20, 12), /*#__PURE__*/ L("6,10 6.01,10"), /*#__PURE__*/ L("10,10 10.01,10"), /*#__PURE__*/ L("14,10 14.01,10"), /*#__PURE__*/ L("18,10 18.01,10"), /*#__PURE__*/ L("6,13.5 6.01,13.5"), /*#__PURE__*/ L("18,13.5 18.01,13.5"), /*#__PURE__*/ L("8,16 16,16"));
export const mouseIcon = /*#__PURE__*/ def("mouse", /*#__PURE__*/ L("8,3 16,3"), /*#__PURE__*/ A(16, 7, 4, -90, 0), /*#__PURE__*/ L("20,7 20,17"), /*#__PURE__*/ A(16, 17, 4, 0, 90), /*#__PURE__*/ L("16,21 8,21"), /*#__PURE__*/ A(8, 17, 4, 90, 180), /*#__PURE__*/ L("4,17 4,7"), /*#__PURE__*/ A(8, 7, 4, 180, 270), /*#__PURE__*/ L("12,7 12,11"));
export const cpuIcon = /*#__PURE__*/ def("cpu", /*#__PURE__*/ R(6, 6, 12, 12), /*#__PURE__*/ R(10, 10, 4, 4), /*#__PURE__*/ L("9,6 9,3"), /*#__PURE__*/ L("15,6 15,3"), /*#__PURE__*/ L("9,21 9,18"), /*#__PURE__*/ L("15,21 15,18"), /*#__PURE__*/ L("6,9 3,9"), /*#__PURE__*/ L("6,15 3,15"), /*#__PURE__*/ L("21,9 18,9"), /*#__PURE__*/ L("21,15 18,15"));
export const wifiIcon = /*#__PURE__*/ def("wifi", /*#__PURE__*/ A(12, 18, 10, 220, 320), /*#__PURE__*/ A(12, 18, 6.5, 220, 320), /*#__PURE__*/ A(12, 18, 3, 220, 320), /*#__PURE__*/ L("12,19 12.01,19"));
export const wifiOffIcon = /*#__PURE__*/ def("wifi-off", /*#__PURE__*/ A(12, 18, 10, 220, 300), /*#__PURE__*/ A(12, 18, 6.5, 240, 320), /*#__PURE__*/ L("12,19 12.01,19"), /*#__PURE__*/ L("3,3 21,21"));
export const batteryIcon = /*#__PURE__*/ def("battery", /*#__PURE__*/ R(2, 8, 17, 9), /*#__PURE__*/ L("22,11 22,14"), /*#__PURE__*/ L("6,11.5 6,13.5"), /*#__PURE__*/ L("10,11.5 10,13.5"));
export const plugIcon = /*#__PURE__*/ def("plug", /*#__PURE__*/ L("9,3 9,8"), /*#__PURE__*/ L("15,3 15,8"), /*#__PURE__*/ L("6,8 18,8 18,13 6,13 6,8"), /*#__PURE__*/ L("12,13 12,21"));
export const gamepadIcon = /*#__PURE__*/ def("gamepad", /*#__PURE__*/ L("7,8 17,8 21,12 20,18 16,16 8,16 4,18 3,12 7,8"), /*#__PURE__*/ L("8,11 8,15"), /*#__PURE__*/ L("6,13 10,13"), /*#__PURE__*/ L("16,11 16.01,11"), /*#__PURE__*/ L("18,14 18.01,14"));

/* ------------------------------ nature & misc ---------------------------- */
export const cloudIcon = /*#__PURE__*/ def("cloud", /*#__PURE__*/ L("7,18 17,18"), /*#__PURE__*/ A(17, 14, 4, -90, 90), /*#__PURE__*/ A(12, 12, 5.5, 180, 360), /*#__PURE__*/ A(7, 14, 4, 90, 270));
export const cloudRainIcon = /*#__PURE__*/ def("cloud-rain", /*#__PURE__*/ L("7,15 17,15"), /*#__PURE__*/ A(17, 11, 4, -90, 90), /*#__PURE__*/ A(12, 9, 5.5, 180, 360), /*#__PURE__*/ A(7, 11, 4, 90, 270), /*#__PURE__*/ L("8,18 7,21"), /*#__PURE__*/ L("12,18 11,21"), /*#__PURE__*/ L("16,18 15,21"));
export const cloudSnowIcon = /*#__PURE__*/ def("cloud-snow", /*#__PURE__*/ L("7,15 17,15"), /*#__PURE__*/ A(17, 11, 4, -90, 90), /*#__PURE__*/ A(12, 9, 5.5, 180, 360), /*#__PURE__*/ A(7, 11, 4, 90, 270), /*#__PURE__*/ L("8,19 8.01,19"), /*#__PURE__*/ L("12,20 12.01,20"), /*#__PURE__*/ L("16,19 16.01,19"));
export const snowflakeIcon = /*#__PURE__*/ def("snowflake", /*#__PURE__*/ L("12,3 12,21"), /*#__PURE__*/ L("4.5,7.5 19.5,16.5"), /*#__PURE__*/ L("19.5,7.5 4.5,16.5"), /*#__PURE__*/ L("9,5 12,8 15,5"), /*#__PURE__*/ L("9,19 12,16 15,19"));
export const umbrellaIcon = /*#__PURE__*/ def("umbrella", /*#__PURE__*/ A(12, 12, 9, 180, 360), /*#__PURE__*/ L("3,12 21,12"), /*#__PURE__*/ L("12,3 12,18"), /*#__PURE__*/ A(14.5, 18, 2.5, 0, 180));
export const windIcon = /*#__PURE__*/ def("wind", /*#__PURE__*/ L("3,8 15,8"), /*#__PURE__*/ A(16.5, 6.5, 2.5, -90, 90), /*#__PURE__*/ L("3,13 18,13"), /*#__PURE__*/ A(19.5, 11.5, 2.5, -90, 90), /*#__PURE__*/ L("3,18 12,18"));
export const thermometerIcon = /*#__PURE__*/ def("thermometer", /*#__PURE__*/ L("10,4 14,4 14,14"), /*#__PURE__*/ A(12, 17, 4, -60, 240), /*#__PURE__*/ L("10,14 10,4"), /*#__PURE__*/ C(12, 17, 1.4));
export const dropletIcon = /*#__PURE__*/ def("droplet", /*#__PURE__*/ L("12,3 6,14.5"), /*#__PURE__*/ A(12, 14.5, 6, 180, 0), /*#__PURE__*/ L("18,14.5 12,3"));
export const flameIcon = /*#__PURE__*/ def("flame", /*#__PURE__*/ L("12,3 8.5,9 6.5,13"), /*#__PURE__*/ A(12, 15, 5.5, 180, 0), /*#__PURE__*/ L("17.5,13 15.5,8 13.5,11 12,3"), /*#__PURE__*/ A(12, 16, 2.5, 180, 0));
export const leafIcon = /*#__PURE__*/ def("leaf", /*#__PURE__*/ L("5,19 5,12 8,6 14,4 20,4 20,10 17,16 11,19 5,19"), /*#__PURE__*/ L("5,19 16,8"));
export const treeIcon = /*#__PURE__*/ def("tree", /*#__PURE__*/ P("12,3 18,11 15,11 20,17 4,17 9,11 6,11"), /*#__PURE__*/ L("12,17 12,21"));
export const mountainIcon = /*#__PURE__*/ def("mountain", /*#__PURE__*/ L("3,20 10,7 14,13 17,9 21,20 3,20"), /*#__PURE__*/ C(17.5, 5.5, 1.8));
export const carIcon = /*#__PURE__*/ def("car", /*#__PURE__*/ L("4,16 6,9 18,9 20,16"), /*#__PURE__*/ R(3, 16, 18, 4), /*#__PURE__*/ C(7.5, 20, 1.8), /*#__PURE__*/ C(16.5, 20, 1.8), /*#__PURE__*/ L("9,9 10,13 14,13 15,9"));
export const planeIcon = /*#__PURE__*/ def("plane", /*#__PURE__*/ P("21,3 10,21 7,14 3,10"), /*#__PURE__*/ L("21,3 7,14"));
export const coffeeIcon = /*#__PURE__*/ def("coffee", /*#__PURE__*/ L("4,9 18,9 17,20 5,20 4,9"), /*#__PURE__*/ A(18, 13, 3, -80, 80), /*#__PURE__*/ L("8,3 8,6"), /*#__PURE__*/ L("12,3 12,6"));
export const scissorsIcon = /*#__PURE__*/ def("scissors", /*#__PURE__*/ C(6, 6, 2.8), /*#__PURE__*/ C(6, 18, 2.8), /*#__PURE__*/ L("8.5,7.5 20,19"), /*#__PURE__*/ L("8.5,16.5 20,5"));
export const wrenchIcon = /*#__PURE__*/ def("wrench", /*#__PURE__*/ A(15, 9, 6, -40, 250), /*#__PURE__*/ L("20,4.5 15,9"), /*#__PURE__*/ L("21,10 15,9"), /*#__PURE__*/ L("11.5,13.5 5,20"), /*#__PURE__*/ L("5,20 8.5,20 12.5,16"));
export const lightbulbIcon = /*#__PURE__*/ def("lightbulb", /*#__PURE__*/ A(12, 10, 6, 140, 400), /*#__PURE__*/ L("8.4,13.9 9.5,19 14.5,19 15.6,13.9"), /*#__PURE__*/ L("10,22 14,22"));
export const rocketIcon = /*#__PURE__*/ def("rocket", /*#__PURE__*/ L("12,3 16,7 16,14 12,17 8,14 8,7 12,3"), /*#__PURE__*/ C(12, 9, 2), /*#__PURE__*/ L("8,13 4,17 8,17"), /*#__PURE__*/ L("16,13 20,17 16,17"), /*#__PURE__*/ L("10,20 12,22 14,20"));
export const targetIcon = /*#__PURE__*/ def("target", /*#__PURE__*/ C(12, 12, 9), /*#__PURE__*/ C(12, 12, 5.5), /*#__PURE__*/ C(12, 12, 2));

/* ------------------------- registry and configuration ------------------------ */
export const iconNames = [
  "home", "compass", "map", "map-pin", "navigation", "route",
  "globe", "flag", "bookmark", "layers", "grid", "list",
  "menu", "sidebar", "columns", "layout", "maximize", "minimize",
  "move", "arrow-up", "arrow-down", "arrow-left", "arrow-right", "arrow-up-right",
  "arrow-up-left", "arrow-down-right", "arrow-down-left", "chevron-up", "chevron-down", "chevron-left",
  "chevron-right", "chevrons-up", "chevrons-down", "chevrons-left", "chevrons-right", "corner-up-left",
  "corner-up-right", "trending-up", "trending-down", "plus", "minus", "x",
  "check", "pencil", "trash", "copy", "download", "upload",
  "share", "external-link", "refresh-cw", "undo", "redo", "save",
  "printer", "search", "filter", "sliders", "more-horizontal", "more-vertical",
  "settings", "mail", "message-square", "message-circle", "phone", "bell",
  "bell-off", "send", "inbox", "at-sign", "hash", "mic",
  "mic-off", "video", "video-off", "headphones", "rss", "megaphone",
  "reply", "forward", "phone-call", "file", "file-text", "folder",
  "folder-open", "archive", "clipboard", "book", "book-open", "newspaper",
  "image", "film", "music", "paperclip", "link", "code",
  "terminal", "database", "server", "hard-drive", "play", "pause",
  "skip-back", "skip-forward", "volume", "volume-x", "camera", "aperture",
  "zap", "sun", "moon", "eye", "eye-off", "rotate-cw",
  "rotate-ccw", "repeat", "shuffle", "cart", "bag", "credit-card",
  "wallet", "percent", "tag", "gift", "truck", "package",
  "store", "receipt", "calculator", "piggy-bank", "banknote", "chart-bar",
  "chart-line", "chart-pie", "info", "alert-triangle", "alert-circle", "check-circle",
  "x-circle", "help-circle", "shield", "shield-check", "lock", "unlock",
  "key", "fingerprint", "ban", "clock", "timer", "hourglass",
  "calendar", "calendar-check", "user", "users", "user-plus", "user-check",
  "user-x", "smile", "frown", "heart", "star", "thumbs-up",
  "thumbs-down", "award", "crown", "briefcase", "accessibility", "smartphone",
  "monitor", "laptop", "tv", "watch", "keyboard", "mouse",
  "cpu", "wifi", "wifi-off", "battery", "plug", "gamepad",
  "cloud", "cloud-rain", "cloud-snow", "snowflake", "umbrella", "wind",
  "thermometer", "droplet", "flame", "leaf", "tree", "mountain",
  "car", "plane", "coffee", "scissors", "wrench", "lightbulb",
  "rocket", "target",
] as const;
export type IconName = (typeof iconNames)[number];

export const iconDefinitions: Record<IconName, IconDefinition> = {
  home: homeIcon,
  compass: compassIcon,
  map: mapIcon,
  "map-pin": mapPinIcon,
  navigation: navigationIcon,
  route: routeIcon,
  globe: globeIcon,
  flag: flagIcon,
  bookmark: bookmarkIcon,
  layers: layersIcon,
  grid: gridIcon,
  list: listIcon,
  menu: menuIcon,
  sidebar: sidebarIcon,
  columns: columnsIcon,
  layout: layoutIcon,
  maximize: maximizeIcon,
  minimize: minimizeIcon,
  move: moveIcon,
  "arrow-up": arrowUpIcon,
  "arrow-down": arrowDownIcon,
  "arrow-left": arrowLeftIcon,
  "arrow-right": arrowRightIcon,
  "arrow-up-right": arrowUpRightIcon,
  "arrow-up-left": arrowUpLeftIcon,
  "arrow-down-right": arrowDownRightIcon,
  "arrow-down-left": arrowDownLeftIcon,
  "chevron-up": chevronUpIcon,
  "chevron-down": chevronDownIcon,
  "chevron-left": chevronLeftIcon,
  "chevron-right": chevronRightIcon,
  "chevrons-up": chevronsUpIcon,
  "chevrons-down": chevronsDownIcon,
  "chevrons-left": chevronsLeftIcon,
  "chevrons-right": chevronsRightIcon,
  "corner-up-left": cornerUpLeftIcon,
  "corner-up-right": cornerUpRightIcon,
  "trending-up": trendingUpIcon,
  "trending-down": trendingDownIcon,
  plus: plusIcon,
  minus: minusIcon,
  x: xIcon,
  check: checkIcon,
  pencil: pencilIcon,
  trash: trashIcon,
  copy: copyIcon,
  download: downloadIcon,
  upload: uploadIcon,
  share: shareIcon,
  "external-link": externalLinkIcon,
  "refresh-cw": refreshCwIcon,
  undo: undoIcon,
  redo: redoIcon,
  save: saveIcon,
  printer: printerIcon,
  search: searchIcon,
  filter: filterIcon,
  sliders: slidersIcon,
  "more-horizontal": moreHorizontalIcon,
  "more-vertical": moreVerticalIcon,
  settings: settingsIcon,
  mail: mailIcon,
  "message-square": messageSquareIcon,
  "message-circle": messageCircleIcon,
  phone: phoneIcon,
  bell: bellIcon,
  "bell-off": bellOffIcon,
  send: sendIcon,
  inbox: inboxIcon,
  "at-sign": atSignIcon,
  hash: hashIcon,
  mic: micIcon,
  "mic-off": micOffIcon,
  video: videoIcon,
  "video-off": videoOffIcon,
  headphones: headphonesIcon,
  rss: rssIcon,
  megaphone: megaphoneIcon,
  reply: replyIcon,
  forward: forwardIcon,
  "phone-call": phoneCallIcon,
  file: fileIcon,
  "file-text": fileTextIcon,
  folder: folderIcon,
  "folder-open": folderOpenIcon,
  archive: archiveIcon,
  clipboard: clipboardIcon,
  book: bookIcon,
  "book-open": bookOpenIcon,
  newspaper: newspaperIcon,
  image: imageIcon,
  film: filmIcon,
  music: musicIcon,
  paperclip: paperclipIcon,
  link: linkIcon,
  code: codeIcon,
  terminal: terminalIcon,
  database: databaseIcon,
  server: serverIcon,
  "hard-drive": hardDriveIcon,
  play: playIcon,
  pause: pauseIcon,
  "skip-back": skipBackIcon,
  "skip-forward": skipForwardIcon,
  volume: volumeIcon,
  "volume-x": volumeXIcon,
  camera: cameraIcon,
  aperture: apertureIcon,
  zap: zapIcon,
  sun: sunIcon,
  moon: moonIcon,
  eye: eyeIcon,
  "eye-off": eyeOffIcon,
  "rotate-cw": rotateCwIcon,
  "rotate-ccw": rotateCcwIcon,
  repeat: repeatIcon,
  shuffle: shuffleIcon,
  cart: cartIcon,
  bag: bagIcon,
  "credit-card": creditCardIcon,
  wallet: walletIcon,
  percent: percentIcon,
  tag: tagIcon,
  gift: giftIcon,
  truck: truckIcon,
  package: packageIcon,
  store: storeIcon,
  receipt: receiptIcon,
  calculator: calculatorIcon,
  "piggy-bank": piggyBankIcon,
  banknote: banknoteIcon,
  "chart-bar": chartBarIcon,
  "chart-line": chartLineIcon,
  "chart-pie": chartPieIcon,
  info: infoIcon,
  "alert-triangle": alertTriangleIcon,
  "alert-circle": alertCircleIcon,
  "check-circle": checkCircleIcon,
  "x-circle": xCircleIcon,
  "help-circle": helpCircleIcon,
  shield: shieldIcon,
  "shield-check": shieldCheckIcon,
  lock: lockIcon,
  unlock: unlockIcon,
  key: keyIcon,
  fingerprint: fingerprintIcon,
  ban: banIcon,
  clock: clockIcon,
  timer: timerIcon,
  hourglass: hourglassIcon,
  calendar: calendarIcon,
  "calendar-check": calendarCheckIcon,
  user: userIcon,
  users: usersIcon,
  "user-plus": userPlusIcon,
  "user-check": userCheckIcon,
  "user-x": userXIcon,
  smile: smileIcon,
  frown: frownIcon,
  heart: heartIcon,
  star: starIcon,
  "thumbs-up": thumbsUpIcon,
  "thumbs-down": thumbsDownIcon,
  award: awardIcon,
  crown: crownIcon,
  briefcase: briefcaseIcon,
  accessibility: accessibilityIcon,
  smartphone: smartphoneIcon,
  monitor: monitorIcon,
  laptop: laptopIcon,
  tv: tvIcon,
  watch: watchIcon,
  keyboard: keyboardIcon,
  mouse: mouseIcon,
  cpu: cpuIcon,
  wifi: wifiIcon,
  "wifi-off": wifiOffIcon,
  battery: batteryIcon,
  plug: plugIcon,
  gamepad: gamepadIcon,
  cloud: cloudIcon,
  "cloud-rain": cloudRainIcon,
  "cloud-snow": cloudSnowIcon,
  snowflake: snowflakeIcon,
  umbrella: umbrellaIcon,
  wind: windIcon,
  thermometer: thermometerIcon,
  droplet: dropletIcon,
  flame: flameIcon,
  leaf: leafIcon,
  tree: treeIcon,
  mountain: mountainIcon,
  car: carIcon,
  plane: planeIcon,
  coffee: coffeeIcon,
  scissors: scissorsIcon,
  wrench: wrenchIcon,
  lightbulb: lightbulbIcon,
  rocket: rocketIcon,
  target: targetIcon,
};

export function isIconName(value: string): value is IconName {
  return (iconNames as readonly string[]).includes(value);
}

export const iconSizes = ["sm", "md", "lg"] as const;
export type IconSize = (typeof iconSizes)[number];
export const iconSizePx: Record<IconSize, number> = { sm: 16, md: 20, lg: 24 };

export interface IconConfig {
  name?: IconName;
  /** Custom stroke paths (SVG path data on the viewBox grid); overrides name. */
  paths?: readonly string[];
  /** Custom segments; overrides paths and name. */
  segments?: readonly IconSegment[];
  definition?: IconDefinition;
  size?: IconSize | number;
  strokeWidth?: number;
  color?: string;
  label?: string;
  decorative?: boolean;
  rotate?: number;
  flipHorizontal?: boolean;
  flipVertical?: boolean;
  viewBox?: string;
}

export function sanitizeIconSize(size: IconSize | number | undefined): number {
  if (typeof size === "number") return Number.isFinite(size) ? Math.min(96, Math.max(8, size)) : 20;
  return iconSizePx[size ?? "md"];
}
export function sanitizeStrokeWidth(width: number | undefined): number {
  if (width === undefined || !Number.isFinite(width)) return 2;
  return Math.min(4, Math.max(0.5, width));
}

/**
 * Flatten SVG path data to stroke segments so every adapter renders the
 * same geometry. Supports M/L/H/V/Z, C/Q curves (sampled) and A arcs
 * (sampled); unknown commands are ignored rather than throwing in render.
 */
export function parseIconPath(d: string): IconSegment[] {
  const tokens = d.match(/[MmLlHhVvCcQqAaZz]|-?\d*\.?\d+(?:e[-+]?\d+)?/g) ?? [];
  const out: IconSegment[] = [];
  let i = 0;
  let cmd = "";
  let x = 0; let y = 0; let startX = 0; let startY = 0;
  const num = () => {
    const value = Number(tokens[i++]);
    if (!Number.isFinite(value)) throw new Error("invalid icon path");
    return value;
  };
  const line = (nx: number, ny: number) => { out.push([round2(x), round2(y), round2(nx), round2(ny)]); x = nx; y = ny; };
  const curve = (pts: [number, number][]) => { for (const [px, py] of pts) line(px, py); };
  try {
  while (i < tokens.length) {
    if (/^[A-Za-z]$/.test(tokens[i])) cmd = tokens[i++];
    if (!cmd) break;
    const rel = cmd === cmd.toLowerCase();
    const op = cmd.toUpperCase();
    if (op === "Z") { line(startX, startY); cmd = ""; continue; }
    if (i >= tokens.length) break;
    if (op === "M" || op === "L") {
      const nx = num() + (rel ? x : 0); const ny = num() + (rel ? y : 0);
      if (op === "M") { x = nx; y = ny; startX = nx; startY = ny; cmd = rel ? "l" : "L"; }
      else line(nx, ny);
    } else if (op === "H") {
      line(num() + (rel ? x : 0), y);
    } else if (op === "V") {
      line(x, num() + (rel ? y : 0));
    } else if (op === "C" || op === "Q") {
      const x0 = x; const y0 = y;
      const c1x = num() + (rel ? x0 : 0); const c1y = num() + (rel ? y0 : 0);
      const c2x = op === "C" ? num() + (rel ? x0 : 0) : c1x;
      const c2y = op === "C" ? num() + (rel ? y0 : 0) : c1y;
      const ex = num() + (rel ? x0 : 0); const ey = num() + (rel ? y0 : 0);
      const pts: [number, number][] = [];
      for (let s = 1; s <= 12; s += 1) {
        const t = s / 12; const u = 1 - t;
        pts.push([
          u ** 3 * x0 + 3 * u * u * t * c1x + 3 * u * t * t * c2x + t ** 3 * ex,
          u ** 3 * y0 + 3 * u * u * t * c1y + 3 * u * t * t * c2y + t ** 3 * ey,
        ]);
      }
      curve(pts);
    } else if (op === "A") {
      const rx = Math.abs(num()); const ry = Math.abs(num());
      num(); const large = num() !== 0; const sweep = num() !== 0;
      const ex = num() + (rel ? x : 0); const ey = num() + (rel ? y : 0);
      if (rx === 0 || ry === 0) { line(ex, ey); continue; }
      // Endpoint-to-centre arc conversion (rotation fixed at 0).
      const dx = (x - ex) / 2; const dy = (y - ey) / 2;
      const scale = Math.sqrt((dx * dx) / (rx * rx) + (dy * dy) / (ry * ry));
      const rX = scale > 1 ? rx * scale : rx; const rY = scale > 1 ? ry * scale : ry;
      const numA = rX * rX * rY * rY - rX * rX * dy * dy - rY * rY * dx * dx;
      const denA = rX * rX * dy * dy + rY * rY * dx * dx;
      const co = (large === sweep ? -1 : 1) * Math.sqrt(Math.max(0, numA / denA));
      const cx = co * ((rX * dy) / rY) + (x + ex) / 2;
      const cy = co * ((-rY * dx) / rX) + (y + ey) / 2;
      const ang = (px: number, py: number) => Math.atan2((py - cy) / rY, (px - cx) / rX);
      const a0 = ang(x, y); const a1 = ang(ex, ey);
      let delta = a1 - a0;
      if (sweep && delta < 0) delta += Math.PI * 2;
      if (!sweep && delta > 0) delta -= Math.PI * 2;
      const pts: [number, number][] = [];
      for (let s = 1; s <= 16; s += 1) {
        const a = a0 + (delta * s) / 16;
        pts.push([cx + rX * Math.cos(a), cy + rY * Math.sin(a)]);
      }
      curve(pts);
    } else {
      break;
    }
  }
  } catch {
    return out.filter((segment) => segment.every(Number.isFinite));
  }
  return out;
}

export function resolveIconSegments(config: IconConfig): readonly IconSegment[] {
  if (config.segments?.length) return config.segments;
  if (config.paths?.length) return config.paths.flatMap(parseIconPath);
  if (config.definition) return config.definition.segments;
  // Name lookup lives in the adapters' dynamic Icon, not here: referencing
  // the registry from this helper would pull all 200 definitions into
  // every individual-icon bundle (scripts/check-icon-bundle.mjs).
  return [];
}

export function parseIconViewBox(viewBox: string | undefined): [number, number, number, number] {
  const parts = (viewBox ?? "0 0 24 24").trim().split(/[\s,]+/).map(Number);
  if (parts.length === 4 && parts.every(Number.isFinite) && parts[2] > 0 && parts[3] > 0) {
    return [parts[0], parts[1], parts[2], parts[3]];
  }
  return [0, 0, 24, 24];
}

/** Apply rotate/flip around the viewBox centre (React Native + tests). */
export function transformIconSegments(
  segments: readonly IconSegment[],
  config: Pick<IconConfig, "rotate" | "flipHorizontal" | "flipVertical" | "viewBox">,
): IconSegment[] {
  const [minX, minY, w, h] = parseIconViewBox(config.viewBox);
  const cx = minX + w / 2; const cy = minY + h / 2;
  const rad = ((config.rotate ?? 0) * Math.PI) / 180;
  const cos = Math.cos(rad); const sin = Math.sin(rad);
  const point = (px: number, py: number): [number, number] => {
    let dx = px - cx; let dy = py - cy;
    if (config.flipHorizontal) dx = -dx;
    if (config.flipVertical) dy = -dy;
    return [round2(cx + dx * cos - dy * sin), round2(cy + dx * sin + dy * cos)];
  };
  return segments.map(([x1, y1, x2, y2]) => {
    const [ax, ay] = point(x1, y1); const [bx, by] = point(x2, y2);
    return [ax, ay, bx, by] as IconSegment;
  });
}

export function iconTransformCss(
  config: Pick<IconConfig, "rotate" | "flipHorizontal" | "flipVertical">,
): string | undefined {
  const parts: string[] = [];
  if (config.rotate) parts.push(`rotate(${config.rotate}deg)`);
  if (config.flipHorizontal || config.flipVertical) {
    parts.push(`scale(${config.flipHorizontal ? -1 : 1}, ${config.flipVertical ? -1 : 1})`);
  }
  return parts.length ? parts.join(" ") : undefined;
}

export const iconSpec: ComponentSpec = {
  name: "icon",
  states: ["decorative", "labelled"],
  aria: {
    decorative: "decorative by default (aria-hidden / hidden from assistive tech): the surrounding control or text carries the name",
    labelled: "with label (and decorative not set) the icon is role=img with that accessible name; never label an icon inside a labelled control twice",
    interactive: "Icon is never a button or link; wrap it in a real control with its own accessible name",
  },
  keyboard: ["Icon is not focusable and has no keyboard behaviour; the control around it owns focus"],
  agentRules: [
    'Import from the framework package root: import { Icon, HomeIcon } from "@steadyblocks/react" (or "@steadyblocks/vue", "@steadyblocks/react-native"). Prefer individual exports (HomeIcon) so bundlers tree-shake the other 199; Icon with a string name pulls the full set by design.',
    "200 curated stroke icons on a 24 grid: name, or custom paths/segments/definition; size sm/md/lg or px, strokeWidth, color (default currentColor on web, theme text on React Native), rotate, flipHorizontal/flipVertical, viewBox, class/style/data attributes pass through.",
    "Decorative by default; pass label only when the icon alone conveys meaning and no surrounding text names it. Never use emoji as icons.",
    "Sidebar items accept icon: an IconName or an imported definition (homeIcon) — definition form keeps the bundle tree-shaken; collapsed rail shows the icon, expanded shows icon + label, accessible name always the full label.",
    "React Native: segments render as rotated Views (no SVG dependency); accessibilityLabel from label, hidden from assistive tech when decorative.",
    "Style only through semantic tokens or currentColor; never hard-code brand colours into icon geometry.",
  ],
};

export function iconClassName(size: IconSize | number = "md", extra?: string): string {
  return ["sb-icon", typeof size === "string" ? `sb-icon--${size}` : undefined, extra]
    .filter(Boolean).join(" ");
}
