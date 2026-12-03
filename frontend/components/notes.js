/**
 * Renders the key takeaway cards below the step detail section.
 * @param {HTMLElement} container
 * @param {Array<{title: string, text: string}>} notes
 */
export function renderNotes(container, notes) {
  container.innerHTML = '';

  (notes || []).forEach((note) => {
    const card = document.createElement('div');
    const heading = document.createElement('b');
    heading.textContent = note.title;

    const body = document.createTextNode(note.text);
    card.appendChild(heading);
    card.appendChild(body);
    container.appendChild(card);
  });
}
