const { inspect } = require('../services/imageService');
const model = require('../services/modelService');

exports.modelStatus = model.status;

exports.analyzeImage = async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No image received. Upload one image using the "image" field.' });
    const forensics = await inspect(req.file.buffer);
    const prediction = await model.predict(req.file.buffer);
    res.json({
      analyzedAt: new Date().toISOString(),
      forensics,
      prediction: prediction || { available: false, message: 'AI detection model unavailable' },
      indicators: [],
      limitations: [
        'A matching hash only shows the file is unchanged, not that it is authentic.',
        'Metadata can be edited or removed and does not establish authenticity.',
        'Model predictions, once available, are probabilistic and are not proof of manipulation.'
      ]
    });
  } catch (err) { next(err); }
};
