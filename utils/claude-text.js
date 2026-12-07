// Pull the reply text out of a Claude Messages API response.
//
// On Claude Sonnet 5.5 adaptive thinking is on by default, so a response can
// begin with a `thinking` block — reading `response.content[0].text` returns
// undefined there. A refusal (HTTP 200, stop_reason "refusal") or a generation
// cut off by max_tokens can also come back with no text block at all. Find the
// text blocks by type, never by position, and return '' when there are none.

/**
 * @param {Object} response - A Messages API response
 * @param {string} [label] - Caller name for the log line
 * @returns {string} Concatenated text blocks, or '' if there are none
 */
function extractText(response, label = 'Claude') {
  const blocks = (response && Array.isArray(response.content)) ? response.content : [];
  const text = blocks
    .filter(b => b && b.type === 'text' && typeof b.text === 'string')
    .map(b => b.text)
    .join('');

  if (!text) {
    const reason = response && response.stop_reason;
    const category = response && response.stop_details && response.stop_details.category;
    console.warn(
      `[${label}] Response had no text (stop_reason: ${reason}` +
      (category ? `, refusal category: ${category}` : '') + ')'
    );
  }
  return text;
}

module.exports = { extractText };
