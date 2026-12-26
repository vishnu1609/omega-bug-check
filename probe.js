/* Runs in the background, so the page never waits for it: is there a real graphics chip? Answers 'yes', 'no', or 'unsure' where this cannot be told here. */
let answer = 'unsure';
try {
  const gl = new OffscreenCanvas(1, 1).getContext('webgl2');
  if (gl) {
    const chip = gl.getExtension('WEBGL_debug_renderer_info'), name = gl.getParameter(chip ? chip.UNMASKED_RENDERER_WEBGL : gl.RENDERER);
    answer = /swiftshader|llvmpipe|softpipe|basic render|software/i.test(name) ? 'no' : 'yes';
  }
} catch { /* an older browser: the page finds out for itself */ }
postMessage(answer);
