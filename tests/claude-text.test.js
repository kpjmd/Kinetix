const { extractText } = require('../utils/claude-text');

describe('extractText', () => {
  let warnSpy;
  beforeEach(() => { warnSpy = jest.spyOn(console, 'warn').mockImplementation(() => {}); });
  afterEach(() => warnSpy.mockRestore());

  test('skips a leading thinking block (Sonnet 5.5 adaptive thinking)', () => {
    const response = {
      stop_reason: 'end_turn',
      content: [
        { type: 'thinking', thinking: '', signature: 'sig' },
        { type: 'text', text: 'hello' }
      ]
    };
    expect(extractText(response)).toBe('hello');
    expect(warnSpy).not.toHaveBeenCalled();
  });

  test('joins multiple text blocks around tool_use', () => {
    const response = {
      content: [
        { type: 'text', text: 'one ' },
        { type: 'tool_use', id: 't1', name: 'x', input: {} },
        { type: 'text', text: 'two' }
      ]
    };
    expect(extractText(response)).toBe('one two');
  });

  test('returns empty string and logs on a refusal with no content', () => {
    const response = {
      stop_reason: 'refusal',
      stop_details: { type: 'refusal', category: 'general_harms' },
      content: []
    };
    expect(extractText(response, 'Test')).toBe('');
    expect(warnSpy).toHaveBeenCalledWith(expect.stringContaining('general_harms'));
  });

  test('returns empty string when thinking used the whole budget', () => {
    const response = {
      stop_reason: 'max_tokens',
      content: [{ type: 'thinking', thinking: '', signature: 'sig' }]
    };
    expect(extractText(response)).toBe('');
  });

  test('tolerates a missing or malformed response', () => {
    expect(extractText(undefined)).toBe('');
    expect(extractText({})).toBe('');
  });
});
