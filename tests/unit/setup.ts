// The drawing modules build their shapes when they load; the rules tested here need no real canvas.
class Shape { ellipse() {} addPath() {} moveTo() {} lineTo() {} closePath() {} }
(globalThis as any).Path2D = Shape;
