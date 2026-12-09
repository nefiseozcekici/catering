/* Satis analizi (BI dashboard) verisi - yalnizca yonetici */
const router = require('express').Router();
const { bad, wrap } = require('../errors');
const V = require('../services/analizVeri');

router.get('/veri', wrap(async (req, res) => {
  const kaynak = String(req.query.kaynak || 'otomatik');
  if (!['otomatik', 'demo', 'gercek'].includes(kaynak)) throw bad('Geçersiz veri kaynağı');
  res.json(await V.veri(kaynak));
}));

module.exports = router;
