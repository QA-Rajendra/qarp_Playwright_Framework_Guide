const TAGS = Object.freeze({
  BVT: '@bvt',
  SMOKE: '@smoke',
  SANITY: '@sanity',
  REGRESSION: '@regression',
  E2E: '@e2e',
});

function buildTagTitle(title, ...tags) {
  const uniqueTags = [...new Set(tags.filter(Boolean))];
  return uniqueTags.length ? `${uniqueTags.join(' ')} ${title}` : title;
}

module.exports = {
  TAGS,
  tagUtils: TAGS,
  buildTagTitle,
};
