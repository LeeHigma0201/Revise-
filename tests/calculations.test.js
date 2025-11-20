// Test file for wire sizing calculations
// Run with: node tests/calculations.test.js

const wireData = require('../data/wireSpecs.json');

// Mock calculation functions (simplified versions for testing)
function calculateVoltageDrop(current, distance, resistance) {
  return (2 * current * distance * resistance) / 1000;
}

function calculateVoltageDropPercentage(voltageDrop, voltage) {
  return (voltageDrop / voltage) * 100;
}

function findOptimalWire(loadAmps, distance, voltage, circuitType) {
  const necLimit = circuitType === 'branch' ? 3 : 5;
  const wires = wireData.wires;

  const adequateAmpacityWires = wires.filter(
    (wire) => wire.ampacity >= loadAmps
  );

  if (adequateAmpacityWires.length === 0) {
    return null;
  }

  for (const wire of adequateAmpacityWires) {
    const vd = calculateVoltageDrop(loadAmps, distance, wire.resistancePerKft);
    const vdPercentage = calculateVoltageDropPercentage(vd, voltage);

    if (vdPercentage <= necLimit) {
      return wire;
    }
  }

  return adequateAmpacityWires[adequateAmpacityWires.length - 1];
}

// Test cases
console.log('=== Wire Sizing Calculator Tests ===\n');

// Test 1: Residential Branch Circuit
console.log('Test 1: Residential Branch Circuit (20A, 100ft, 120V)');
const test1 = findOptimalWire(20, 100, 120, 'branch');
const vd1 = calculateVoltageDrop(20, 100, test1.resistancePerKft);
const vdp1 = calculateVoltageDropPercentage(vd1, 120);
console.log(`  Recommended Wire: ${test1.gauge}`);
console.log(`  Voltage Drop: ${vd1.toFixed(2)}V (${vdp1.toFixed(2)}%)`);
console.log(`  Ampacity: ${test1.ampacity}A`);
console.log(`  ✓ Pass: ${vdp1 <= 3 ? 'Yes' : 'No'}\n`);

// Test 2: Commercial Feeder
console.log('Test 2: Commercial Feeder (100A, 200ft, 240V)');
const test2 = findOptimalWire(100, 200, 240, 'feeder');
const vd2 = calculateVoltageDrop(100, 200, test2.resistancePerKft);
const vdp2 = calculateVoltageDropPercentage(vd2, 240);
console.log(`  Recommended Wire: ${test2.gauge}`);
console.log(`  Voltage Drop: ${vd2.toFixed(2)}V (${vdp2.toFixed(2)}%)`);
console.log(`  Ampacity: ${test2.ampacity}A`);
console.log(`  ✓ Pass: ${vdp2 <= 5 ? 'Yes' : 'No'}\n`);

// Test 3: Long Run Circuit
console.log('Test 3: Long Run Circuit (30A, 300ft, 240V)');
const test3 = findOptimalWire(30, 300, 240, 'branch');
const vd3 = calculateVoltageDrop(30, 300, test3.resistancePerKft);
const vdp3 = calculateVoltageDropPercentage(vd3, 240);
console.log(`  Recommended Wire: ${test3.gauge}`);
console.log(`  Voltage Drop: ${vd3.toFixed(2)}V (${vdp3.toFixed(2)}%)`);
console.log(`  Ampacity: ${test3.ampacity}A`);
console.log(`  ✓ Pass: ${vdp3 <= 3 ? 'Yes' : 'No'}\n`);

// Test 4: High Current Circuit
console.log('Test 4: High Current Circuit (200A, 150ft, 480V)');
const test4 = findOptimalWire(200, 150, 480, 'feeder');
const vd4 = calculateVoltageDrop(200, 150, test4.resistancePerKft);
const vdp4 = calculateVoltageDropPercentage(vd4, 480);
console.log(`  Recommended Wire: ${test4.gauge}`);
console.log(`  Voltage Drop: ${vd4.toFixed(2)}V (${vdp4.toFixed(2)}%)`);
console.log(`  Ampacity: ${test4.ampacity}A`);
console.log(`  ✓ Pass: ${vdp4 <= 5 ? 'Yes' : 'No'}\n`);

// Test 5: Cost Calculation
console.log('Test 5: Cost Calculation (30A, 100ft, 240V, Copper @ $4.15/lb)');
const test5 = findOptimalWire(30, 100, 240, 'branch');
const copperPrice = 4.15;
const numberOfConductors = 2;
const wireCost = test5.copperWeightPerFt * 100 * numberOfConductors * copperPrice;
const laborCost = 100 * 2.50;
const totalCost = wireCost + laborCost;
console.log(`  Recommended Wire: ${test5.gauge}`);
console.log(`  Wire Material Cost: $${wireCost.toFixed(2)}`);
console.log(`  Labor Cost: $${laborCost.toFixed(2)}`);
console.log(`  Total Cost: $${totalCost.toFixed(2)}\n`);

console.log('=== All Tests Complete ===');
