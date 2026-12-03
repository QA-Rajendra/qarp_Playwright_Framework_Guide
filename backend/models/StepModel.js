/**
 * Plain data model helper describing a framework walkthrough step.
 */
class StepModel {
  constructor({ id, order, tab, title, subtitle = '', notes = [], scenes = [], details = [], tree = [] }) {
    this.id = id;
    this.order = order;
    this.tab = tab;
    this.title = title;
    this.subtitle = subtitle;
    this.notes = notes;
    this.scenes = scenes;
    this.details = details;
    this.tree = tree;
  }
}

module.exports = StepModel;
