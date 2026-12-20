// The Python detection engine is built in Phases 4-6. Until a trained model is connected,
// this service reports it as unavailable and never fabricates predictions or scores.
function status() {
  return { available: false, message: 'AI detection model unavailable' };
}
async function predict(/* buffer */) {
  return null;
}
module.exports = { status, predict };
