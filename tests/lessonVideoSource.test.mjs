import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const code = await readFile(new URL('../src/utils/lessonVideoSource.js', import.meta.url), 'utf8');
const { lessonVideoSource } = await import(`data:text/javascript;base64,${Buffer.from(code).toString('base64')}`);

test('Drive downloads are video sources, never navigated pages', () => {
  const source = lessonVideoSource('https://drive.usercontent.google.com/download?id=video&export=download&confirm=t');
  assert.equal(source.uri, undefined);
  assert.match(source.html, /<video[^>]+src="https:\/\/drive.usercontent.google.com\/download\?id=video&amp;export=download&amp;confirm=t"/);
  assert.match(source.html, /controls autoplay playsinline/);
  assert.match(source.html, /preload="metadata"/);
  assert.doesNotMatch(source.html, /crossorigin=/);
});
test('hosted MP4 uses the same integrated player', () => {
  assert.match(lessonVideoSource('https://elite.tfs237.com/video.mp4').html, /src="https:\/\/elite.tfs237.com\/video.mp4"/);
});
test('YouTube embeds remain compatible', () => {
  const uri = 'https://www.youtube.com/embed/abc';
  assert.deepEqual(lessonVideoSource(uri), { uri });
});
test('URL cannot inject HTML attributes or script', () => {
  const { html } = lessonVideoSource('https://example.com/video.mp4?q="><script>alert(1)</script>');
  assert.ok(!html.includes('<script>alert(1)</script>'));
  assert.ok(html.includes('&quot;&gt;&lt;script&gt;'));
});
