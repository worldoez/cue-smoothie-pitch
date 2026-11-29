// =====================================================================
//  ERAS AND CAMERAS — CUE ad (read by kit/morph.js). Hard cuts: BRIDGES = [].
//  A scene file may define a camera function named cam_<shotkey>(t) returning push(...)/camOf(...) or null.
// =====================================================================
const ERA_BG = SHOT_LIST.map(([, k]) => (k === 'black' ? '#1d1a17' : rgbHex(inkRGB({ yellow: 0.35, pink: 0.1 }))));
function pieceCam(era, t) {
  const k = SHOT_LIST[era][1], f = { zoom: typeof cam_zoom === 'function' && cam_zoom, desk: typeof cam_desk === 'function' && cam_desk,
    split: typeof cam_split === 'function' && cam_split, split2: typeof cam_split2 === 'function' && cam_split2, reply: typeof cam_reply === 'function' && cam_reply,
    sip: typeof cam_sip === 'function' && cam_sip, logo: typeof cam_logo === 'function' && cam_logo }[k];
  return f ? f(t) : null;
}
const BRIDGES = [];
