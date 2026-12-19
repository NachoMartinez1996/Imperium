// crypto.getRandomValues con rechazo para evitar sesgo en cartas y rendiciones.
exports.randomInt = function randomInt(max) {
  if (!Number.isSafeInteger(max) || max < 1 || max > 4294967296) throw RangeError('randomInt')
  const buf = new Uint32Array(1),
    ceiling = 4294967296 - (4294967296 % max)
  do {
    crypto.getRandomValues(buf)
  } while (buf[0] >= ceiling)
  return buf[0] % max
}
