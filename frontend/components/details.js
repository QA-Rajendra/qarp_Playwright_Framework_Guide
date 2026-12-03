export async function copyText(text) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    await navigator.clipboard.writeText(text);
    return;
  }

  const area = document.createElement('textarea');
  area.value = text;
  area.setAttribute('readonly', '');
  area.style.position = 'fixed';
  area.style.opacity = '0';
  document.body.appendChild(area);
  area.select();
  document.execCommand('copy');
  document.body.removeChild(area);
}

function detectBlockMeta(raw) {
  const firstLine = (raw.split('\n')[0] || '').trim();
  const fileMatch = firstLine.match(/^\/\/\s*([^\s(]+)/);
  if (fileMatch) {
    const filePath = fileMatch[1];
    return { badge: 'JS', badgeClass: 'ico-js', title: filePath, isCode: true };
  }
  if (/^\s*\{[\s\S]*"name"\s*:/.test(raw)) {
    return { badge: '{}', badgeClass: 'ico-json', title: 'package.json', isCode: true };
  }
  if (/^(DEV_|BASE_URL=|TEST_ENV=|# =+)/.test(raw)) {
    return { badge: '⚙', badgeClass: 'ico-cfg', title: '.env', isCode: false };
  }
  if (/^(cd |mkdir |npx |npm |node |\$env:|Remove-Item|New-Item|# 1\.|# Step )/.test(firstLine)) {
    return { badge: 'PS', badgeClass: 'ico-ps', title: 'PowerShell', isCode: false };
  }
  if (/├──|└──|──▶/.test(raw)) {
    return { badge: '▾', badgeClass: 'ico-dir', title: 'Structure', isCode: false };
  }
  if (/\b(import|export|const|let|class|async|function|module\.exports)\b/.test(raw)) {
    return { badge: 'JS', badgeClass: 'ico-js', title: 'JavaScript', isCode: true };
  }
  return { badge: '≡', badgeClass: 'ico-txt', title: 'Snippet', isCode: false };
}

const TOKEN_RE = /(\/\/.*$)|('(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*"|`(?:\\.|[^`\\])*`)|\b(import|export|from|default|const|let|var|class|extends|super|async|await|function|return|if|else|for|of|try|catch|throw|new|require|module|true|false|null|undefined)\b|\b(\d[\d_]*)\b/g;

function appendHighlightedLine(target, line, enableJsHighlight) {
  if (!line) {
    target.appendChild(document.createTextNode(' '));
    return;
  }

  if (!enableJsHighlight) {
    if (/^\s*#/.test(line)) {
      const span = document.createElement('span');
      span.className = 'tok-cmt';
      span.textContent = line;
      target.appendChild(span);
    } else {
      target.appendChild(document.createTextNode(line));
    }
    return;
  }

  let lastIndex = 0;
  TOKEN_RE.lastIndex = 0;
  let match = TOKEN_RE.exec(line);

  while (match) {
    if (match.index > lastIndex) {
      target.appendChild(document.createTextNode(line.slice(lastIndex, match.index)));
    }

    const span = document.createElement('span');
    if (match[1]) {
      span.className = 'tok-cmt';
    } else if (match[2]) {
      span.className = 'tok-str';
    } else if (match[3]) {
      span.className = 'tok-kw';
    } else if (match[4]) {
      span.className = 'tok-num';
    }
    span.textContent = match[0];
    target.appendChild(span);

    lastIndex = TOKEN_RE.lastIndex;
    match = TOKEN_RE.exec(line);
  }

  if (lastIndex < line.length) {
    target.appendChild(document.createTextNode(line.slice(lastIndex)));
  }
}

function buildVsCodeView(rawCode, isCode) {
  const lines = rawCode.split('\n');
  const grid = document.createElement('div');
  grid.className = 'vscode-lines';

  lines.forEach((line, idx) => {
    const row = document.createElement('div');
    row.className = 'vscode-row';

    const num = document.createElement('span');
    num.className = 'vscode-ln';
    num.textContent = String(idx + 1);

    const content = document.createElement('span');
    content.className = 'vscode-lc';
    appendHighlightedLine(content, line, isCode);

    row.appendChild(num);
    row.appendChild(content);
    grid.appendChild(row);
  });

  return grid;
}

export function enhanceCodeBlocks(container) {
  const preBlocks = container.querySelectorAll('pre');

  preBlocks.forEach((pre) => {
    const codeNode = pre.querySelector('code');
    const rawCode = (codeNode ? codeNode.textContent : pre.textContent) || '';
    const meta = detectBlockMeta(rawCode);

    const frame = document.createElement('div');
    frame.className = 'vscode-block';

    const bar = document.createElement('div');
    bar.className = 'vscode-bar';

    const tab = document.createElement('span');
    tab.className = 'vscode-tab';

    const badge = document.createElement('span');
    badge.className = `tree-ico ${meta.badgeClass}`;
    badge.textContent = meta.badge;
    badge.setAttribute('aria-hidden', 'true');

    const title = document.createElement('span');
    title.textContent = meta.title;

    tab.appendChild(badge);
    tab.appendChild(title);

    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'copy-btn';
    button.textContent = 'Copy';
    button.setAttribute('aria-label', 'Copy code snippet');

    button.addEventListener('click', async () => {
      try {
        await copyText(rawCode);
        button.textContent = 'Copied!';
        button.classList.add('copied');
      } catch {
        button.textContent = 'Failed';
      }

      window.setTimeout(() => {
        button.textContent = 'Copy';
        button.classList.remove('copied');
      }, 1500);
    });

    bar.appendChild(tab);
    bar.appendChild(button);

    pre.classList.add('vscode-pre');
    pre.innerHTML = '';
    pre.appendChild(buildVsCodeView(rawCode, meta.isCode));

    pre.parentNode.insertBefore(frame, pre);
    frame.appendChild(bar);
    frame.appendChild(pre);
  });
}

/**
 * Renders the step-by-step HTML explanation for the active scene with VS Code styling.
 * @param {HTMLElement} container
 * @param {string} detailHtml
 */
export function renderDetails(container, detailHtml) {
  container.innerHTML = detailHtml || '';
  enhanceCodeBlocks(container);
}
