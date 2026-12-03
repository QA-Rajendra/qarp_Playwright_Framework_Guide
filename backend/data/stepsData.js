const { buildStep } = require('./stepHelpers');
const part1 = require('./stepsPart1');
const part2 = require('./stepsPart2');
const part3 = require('./stepsPart3');

const RAW_STEPS = [...part1, ...part2, ...part3];

const stepsData = RAW_STEPS.map(buildStep);

module.exports = stepsData;
