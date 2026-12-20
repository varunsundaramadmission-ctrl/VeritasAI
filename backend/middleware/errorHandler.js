module.exports = (err, req, res, next) => {
  if (err.code === 'LIMIT_FILE_SIZE') return res.status(413).json({ error: 'File is too large. Maximum size is ' + (process.env.MAX_UPLOAD_MB || 10) + ' MB.' });
  if (err.code && String(err.code).startsWith('LIMIT_')) return res.status(400).json({ error: 'Upload one image using the "image" field.' });
  if (err.type === 'entity.parse.failed') return res.status(400).json({ error: 'Request body is not valid JSON.' });
  const status = err.status || 500;
  if (status === 500) console.error(err);
  res.status(status).json({ error: status === 500 ? 'Something went wrong on the server.' : err.message });
};
