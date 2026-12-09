class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}
const bad = (m) => new HttpError(400, m);
const notFound = (m = 'Kayit bulunamadi') => new HttpError(404, m);
const conflict = (m) => new HttpError(409, m);

/** async route'lardaki hatalari Express hata yakalayicisina iletir */
const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

module.exports = { HttpError, bad, notFound, conflict, wrap };
