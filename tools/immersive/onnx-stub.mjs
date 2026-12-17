// The site only uses precomputed depth maps (src-depth). Live estimation is
// deliberately unavailable: any attempt to load a model fails fast, and the
// element falls back to the plain image instead of downloading ONNX Runtime.
throw new Error('[immersive] live depth estimation is disabled on this site; provide src-depth.')
