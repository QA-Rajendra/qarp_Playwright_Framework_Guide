function escapeHtml(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function codeBlock(code) {
  return `<pre><code>${escapeHtml(code.trim())}</code></pre>`;
}

function tipBox(title, bodyHtml) {
  return `<div class="tip"><b>${escapeHtml(title)}:</b> ${bodyHtml}</div>`;
}

function mapNotes(notes) {
  return notes.map(([title, text]) => ({ title, text }));
}

function mapScenes(scenes) {
  return scenes.map((scene) => ({
    title: scene.t,
    marathiSubtitle: scene.m,
    description: scene.d,
    lines: scene.L.map(([type, text]) => ({ type, text })),
    treeStep: scene.T,
  }));
}

function mapTree(tree) {
  return tree.map(([step, label, depth, note]) => ({
    step,
    label,
    depth,
    note,
  }));
}

function buildStep(raw, index) {
  return {
    id: raw.id,
    order: index + 1,
    tab: raw.tab,
    title: raw.h,
    subtitle: raw.sub,
    notes: mapNotes(raw.notes),
    scenes: mapScenes(raw.S),
    details: raw.DX,
    tree: mapTree(raw.TR),
  };
}

module.exports = {
  escapeHtml,
  codeBlock,
  tipBox,
  buildStep,
};
