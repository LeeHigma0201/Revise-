'use client';

import { useState, useEffect } from 'react';
import { performCalculation, CalculationResult } from '@/lib/wireCalculations';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

export default function Home() {
  const [loadAmps, setLoadAmps] = useState<string>('');
  const [distance, setDistance] = useState<string>('');
  const [voltage, setVoltage] = useState<string>('120');
  const [circuitType, setCircuitType] = useState<'branch' | 'feeder'>('branch');
  const [numberOfConductors, setNumberOfConductors] = useState<string>('2');
  const [copperPrice, setCopperPrice] = useState<number>(4.15);
  const [result, setResult] = useState<CalculationResult | null>(null);
  const [error, setError] = useState<string>('');
  const [loadingPrice, setLoadingPrice] = useState<boolean>(true);

  // Fetch copper price on component mount
  useEffect(() => {
    fetchCopperPrice();
  }, []);

  const fetchCopperPrice = async () => {
    setLoadingPrice(true);
    try {
      const response = await fetch('/api/copper-price');
      const data = await response.json();
      if (data.success && data.price) {
        setCopperPrice(data.price);
      }
    } catch (err) {
      console.error('Failed to fetch copper price:', err);
    } finally {
      setLoadingPrice(false);
    }
  };

  const handleCalculate = () => {
    setError('');
    setResult(null);

    const load = parseFloat(loadAmps);
    const dist = parseFloat(distance);
    const volt = parseFloat(voltage);
    const conductors = parseInt(numberOfConductors);

    // Validation
    if (isNaN(load) || load <= 0) {
      setError('Please enter a valid load current (greater than 0)');
      return;
    }

    if (isNaN(dist) || dist <= 0) {
      setError('Please enter a valid distance (greater than 0)');
      return;
    }

    if (isNaN(volt) || volt <= 0) {
      setError('Please enter a valid voltage (greater than 0)');
      return;
    }

    if (isNaN(conductors) || conductors < 1) {
      setError('Please enter a valid number of conductors (at least 1)');
      return;
    }

    if (load > 500) {
      setError('Load current exceeds maximum safe limits (500A)');
      return;
    }

    if (dist > 10000) {
      setError('Distance exceeds reasonable limits (10,000 ft)');
      return;
    }

    const calculationResult = performCalculation({
      loadAmps: load,
      distance: dist,
      voltage: volt,
      circuitType,
      copperPricePerLb: copperPrice,
      numberOfConductors: conductors,
    });

    if (!calculationResult) {
      setError('No suitable wire found for these parameters. The load may exceed available wire ratings.');
      return;
    }

    setResult(calculationResult);
  };

  const generatePDF = () => {
    if (!result) return;

    const doc = new jsPDF();

    // Title
    doc.setFontSize(20);
    doc.text('Wire Sizing & Cost Report', 14, 22);

    // Date
    doc.setFontSize(10);
    doc.text(`Generated: ${new Date().toLocaleString()}`, 14, 30);

    // Input Parameters
    doc.setFontSize(14);
    doc.text('Input Parameters', 14, 42);

    autoTable(doc, {
      startY: 46,
      head: [['Parameter', 'Value']],
      body: [
        ['Load Current', `${loadAmps} A`],
        ['Distance', `${distance} ft`],
        ['Voltage', `${voltage} V`],
        ['Circuit Type', circuitType.charAt(0).toUpperCase() + circuitType.slice(1)],
        ['Number of Conductors', numberOfConductors],
      ],
      theme: 'grid',
      headStyles: { fillColor: [41, 128, 185] },
    });

    // Results
    const finalY = (doc as any).lastAutoTable.finalY || 46;
    doc.setFontSize(14);
    doc.text('Calculation Results', 14, finalY + 10);

    autoTable(doc, {
      startY: finalY + 14,
      head: [['Item', 'Value']],
      body: [
        ['Recommended Wire', result.recommendedWire.gauge],
        ['Wire Ampacity', `${result.ampacity} A`],
        ['Voltage Drop', `${result.voltageDrop.toFixed(2)} V`],
        ['Voltage Drop %', `${result.voltageDropPercentage.toFixed(2)}%`],
        ['NEC Compliant', result.meetsNEC ? 'Yes' : 'No'],
      ],
      theme: 'grid',
      headStyles: { fillColor: [41, 128, 185] },
    });

    // Cost Breakdown
    const finalY2 = (doc as any).lastAutoTable.finalY || 46;
    doc.setFontSize(14);
    doc.text('Cost Breakdown', 14, finalY2 + 10);

    autoTable(doc, {
      startY: finalY2 + 14,
      head: [['Item', 'Cost']],
      body: [
        ['Copper Price', `$${result.copperPricePerLb.toFixed(2)}/lb`],
        ['Wire Material Cost', `$${result.wireCost.toFixed(2)}`],
        ['Labor Cost', `$${result.laborCost.toFixed(2)}`],
        ['Total Project Cost', `$${result.totalCost.toFixed(2)}`],
      ],
      theme: 'grid',
      headStyles: { fillColor: [52, 152, 219] },
      footStyles: { fillColor: [41, 128, 185], fontStyle: 'bold' },
    });

    // Footer
    const finalY3 = (doc as any).lastAutoTable.finalY || 46;
    doc.setFontSize(8);
    doc.setTextColor(128);
    doc.text(
      'This calculation is based on NEC standards. Always verify with local codes.',
      14,
      finalY3 + 15
    );

    // Save PDF
    doc.save(`wire-sizing-report-${new Date().getTime()}.pdf`);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
            Wire Sizing & Cost Optimizer
          </h1>
          <p className="text-lg text-gray-600 dark:text-gray-300">
            Professional NEC-compliant wire sizing calculator for electrical contractors
          </p>
        </div>

        {/* Main Card */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-6 sm:p-8 mb-6">
          {/* Copper Price Display */}
          <div className="mb-6 p-4 bg-blue-50 dark:bg-blue-900 rounded-lg">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-gray-700 dark:text-gray-200">
                Current Copper Price:
              </span>
              <div className="flex items-center gap-2">
                {loadingPrice ? (
                  <span className="text-sm text-gray-500">Loading...</span>
                ) : (
                  <>
                    <span className="text-lg font-bold text-blue-600 dark:text-blue-400">
                      ${copperPrice.toFixed(2)}/lb
                    </span>
                    <button
                      onClick={fetchCopperPrice}
                      className="text-xs text-blue-600 dark:text-blue-400 hover:underline"
                    >
                      Refresh
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Input Form */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            {/* Load Current */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Load Current (Amps)
              </label>
              <input
                type="number"
                value={loadAmps}
                onChange={(e) => setLoadAmps(e.target.value)}
                className="w-full px-4 py-3 text-lg border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                placeholder="Enter load in amps"
                min="0"
                step="0.1"
              />
            </div>

            {/* Distance */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Distance (Feet)
              </label>
              <input
                type="number"
                value={distance}
                onChange={(e) => setDistance(e.target.value)}
                className="w-full px-4 py-3 text-lg border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                placeholder="Enter distance in feet"
                min="0"
                step="1"
              />
            </div>

            {/* Voltage */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Voltage
              </label>
              <select
                value={voltage}
                onChange={(e) => setVoltage(e.target.value)}
                className="w-full px-4 py-3 text-lg border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:border-gray-600 dark:text-white"
              >
                <option value="120">120V</option>
                <option value="240">240V</option>
                <option value="480">480V</option>
              </select>
            </div>

            {/* Circuit Type */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Circuit Type
              </label>
              <select
                value={circuitType}
                onChange={(e) => setCircuitType(e.target.value as 'branch' | 'feeder')}
                className="w-full px-4 py-3 text-lg border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:border-gray-600 dark:text-white"
              >
                <option value="branch">Branch Circuit (3% max drop)</option>
                <option value="feeder">Feeder Circuit (5% max drop)</option>
              </select>
            </div>

            {/* Number of Conductors */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Number of Conductors
              </label>
              <input
                type="number"
                value={numberOfConductors}
                onChange={(e) => setNumberOfConductors(e.target.value)}
                className="w-full px-4 py-3 text-lg border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                placeholder="Enter number of conductors"
                min="1"
                step="1"
              />
            </div>
          </div>

          {/* Calculate Button */}
          <button
            onClick={handleCalculate}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 px-6 rounded-lg text-lg transition duration-200 shadow-lg hover:shadow-xl"
          >
            Calculate Wire Size & Cost
          </button>

          {/* Error Display */}
          {error && (
            <div className="mt-6 p-4 bg-red-50 dark:bg-red-900 border border-red-200 dark:border-red-700 rounded-lg">
              <p className="text-red-800 dark:text-red-200 font-medium">{error}</p>
            </div>
          )}

          {/* Results Display */}
          {result && (
            <div className="mt-8 space-y-6">
              <div className="border-t border-gray-200 dark:border-gray-700 pt-6">
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
                  Calculation Results
                </h2>

                {/* NEC Compliance Badge */}
                <div className="mb-4">
                  {result.meetsNEC ? (
                    <span className="inline-flex items-center px-4 py-2 rounded-full text-sm font-semibold bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
                      ✓ NEC Compliant
                    </span>
                  ) : (
                    <span className="inline-flex items-center px-4 py-2 rounded-full text-sm font-semibold bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200">
                      ⚠ Exceeds NEC Voltage Drop Limit
                    </span>
                  )}
                </div>

                {/* Wire Specifications */}
                <div className="bg-gray-50 dark:bg-gray-900 rounded-lg p-6 mb-6">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                    Wire Specifications
                  </h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-gray-600 dark:text-gray-400">Recommended Wire</p>
                      <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                        {result.recommendedWire.gauge}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600 dark:text-gray-400">Ampacity</p>
                      <p className="text-2xl font-bold text-gray-900 dark:text-white">
                        {result.ampacity} A
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600 dark:text-gray-400">Voltage Drop</p>
                      <p className="text-xl font-bold text-gray-900 dark:text-white">
                        {result.voltageDrop.toFixed(2)} V
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600 dark:text-gray-400">Voltage Drop %</p>
                      <p className={`text-xl font-bold ${
                        result.meetsNEC ? 'text-green-600 dark:text-green-400' : 'text-yellow-600 dark:text-yellow-400'
                      }`}>
                        {result.voltageDropPercentage.toFixed(2)}%
                      </p>
                    </div>
                  </div>
                </div>

                {/* Cost Breakdown */}
                <div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900 dark:to-indigo-900 rounded-lg p-6">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                    Cost Breakdown
                  </h3>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center pb-2 border-b border-gray-200 dark:border-gray-700">
                      <span className="text-gray-700 dark:text-gray-300">Wire Material Cost</span>
                      <span className="font-semibold text-gray-900 dark:text-white">
                        ${result.wireCost.toFixed(2)}
                      </span>
                    </div>
                    <div className="flex justify-between items-center pb-2 border-b border-gray-200 dark:border-gray-700">
                      <span className="text-gray-700 dark:text-gray-300">
                        Labor Cost ({distance} ft × $2.50/ft)
                      </span>
                      <span className="font-semibold text-gray-900 dark:text-white">
                        ${result.laborCost.toFixed(2)}
                      </span>
                    </div>
                    <div className="flex justify-between items-center pt-2">
                      <span className="text-xl font-bold text-gray-900 dark:text-white">
                        Total Project Cost
                      </span>
                      <span className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                        ${result.totalCost.toFixed(2)}
                      </span>
                    </div>
                  </div>
                </div>

                {/* PDF Export Button */}
                <button
                  onClick={generatePDF}
                  className="mt-6 w-full bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-6 rounded-lg transition duration-200 shadow-lg hover:shadow-xl flex items-center justify-center gap-2"
                >
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                    />
                  </svg>
                  Download PDF Summary
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="text-center text-sm text-gray-600 dark:text-gray-400">
          <p>
            Calculations based on NEC standards. Always verify with local electrical codes and
            regulations.
          </p>
          <p className="mt-2">
            Professional tool for electrical contractors • Real-time copper pricing
          </p>
        </div>
      </div>
    </div>
  );
}
