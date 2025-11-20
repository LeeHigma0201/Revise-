import wireData from '@/data/wireSpecs.json';

export interface WireSpec {
  gauge: string;
  ampacity: number;
  resistancePerKft: number;
  copperWeightPerFt: number;
  size: number;
}

export interface CalculationResult {
  recommendedWire: WireSpec;
  voltageDrop: number;
  voltageDropPercentage: number;
  ampacity: number;
  meetsNEC: boolean;
  wireCost: number;
  laborCost: number;
  totalCost: number;
  copperPricePerLb: number;
  numberOfConductors: number;
}

export interface CalculationInputs {
  loadAmps: number;
  distance: number;
  voltage: number;
  circuitType: 'branch' | 'feeder';
  copperPricePerLb: number;
  numberOfConductors?: number;
}

const LABOR_COST_PER_FOOT = 2.50;

/**
 * Calculate voltage drop using the formula:
 * VD = 2 × K × I × L / CM
 * Where:
 * VD = Voltage Drop
 * K = Resistance constant (12.9 for copper)
 * I = Current in amps
 * L = One-way length in feet
 * CM = Circular Mils (related to wire resistance)
 */
export function calculateVoltageDrop(
  current: number,
  distance: number,
  resistance: number
): number {
  // Voltage drop = 2 × Current × Distance × Resistance / 1000
  // The factor of 2 accounts for the round trip (hot and neutral)
  return (2 * current * distance * resistance) / 1000;
}

/**
 * Calculate voltage drop percentage
 */
export function calculateVoltageDropPercentage(
  voltageDrop: number,
  voltage: number
): number {
  return (voltageDrop / voltage) * 100;
}

/**
 * Get NEC voltage drop limit based on circuit type
 */
export function getNECLimit(circuitType: 'branch' | 'feeder'): number {
  return circuitType === 'branch' ? 3 : 5;
}

/**
 * Find the optimal wire gauge that meets both ampacity and voltage drop requirements
 */
export function findOptimalWire(
  loadAmps: number,
  distance: number,
  voltage: number,
  circuitType: 'branch' | 'feeder'
): WireSpec | null {
  const necLimit = getNECLimit(circuitType);
  const wires = wireData.wires as WireSpec[];

  // Find wires that meet ampacity requirement
  const adequateAmpacityWires = wires.filter(
    (wire) => wire.ampacity >= loadAmps
  );

  if (adequateAmpacityWires.length === 0) {
    return null; // No wire can handle the current
  }

  // Find the smallest wire that also meets voltage drop requirement
  for (const wire of adequateAmpacityWires) {
    const vd = calculateVoltageDrop(loadAmps, distance, wire.resistancePerKft);
    const vdPercentage = calculateVoltageDropPercentage(vd, voltage);

    if (vdPercentage <= necLimit) {
      return wire;
    }
  }

  // If no wire meets voltage drop, return the largest wire available
  return adequateAmpacityWires[adequateAmpacityWires.length - 1];
}

/**
 * Calculate wire cost based on copper weight and market price
 */
export function calculateWireCost(
  wire: WireSpec,
  distance: number,
  copperPricePerLb: number,
  numberOfConductors: number = 2
): number {
  const totalWeight = wire.copperWeightPerFt * distance * numberOfConductors;
  return totalWeight * copperPricePerLb;
}

/**
 * Calculate labor cost
 */
export function calculateLaborCost(distance: number): number {
  return distance * LABOR_COST_PER_FOOT;
}

/**
 * Perform complete wire sizing calculation
 */
export function performCalculation(
  inputs: CalculationInputs
): CalculationResult | null {
  const {
    loadAmps,
    distance,
    voltage,
    circuitType,
    copperPricePerLb,
    numberOfConductors = 2,
  } = inputs;

  // Validate inputs
  if (loadAmps <= 0 || distance <= 0 || voltage <= 0 || copperPricePerLb < 0) {
    return null;
  }

  const recommendedWire = findOptimalWire(loadAmps, distance, voltage, circuitType);

  if (!recommendedWire) {
    return null;
  }

  const voltageDrop = calculateVoltageDrop(
    loadAmps,
    distance,
    recommendedWire.resistancePerKft
  );

  const voltageDropPercentage = calculateVoltageDropPercentage(
    voltageDrop,
    voltage
  );

  const necLimit = getNECLimit(circuitType);
  const meetsNEC = voltageDropPercentage <= necLimit;

  const wireCost = calculateWireCost(
    recommendedWire,
    distance,
    copperPricePerLb,
    numberOfConductors
  );

  const laborCost = calculateLaborCost(distance);
  const totalCost = wireCost + laborCost;

  return {
    recommendedWire,
    voltageDrop,
    voltageDropPercentage,
    ampacity: recommendedWire.ampacity,
    meetsNEC,
    wireCost,
    laborCost,
    totalCost,
    copperPricePerLb,
    numberOfConductors,
  };
}
