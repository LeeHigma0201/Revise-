# Wire Sizing & Cost Optimizer

A professional, production-ready web application for electrical contractors to calculate optimal wire gauge sizing based on NEC standards with real-time cost estimates.

## Features

### Core Functionality
- **NEC-Compliant Wire Sizing**: Calculates optimal wire gauge using National Electrical Code standards
  - Branch circuits: ≤3% voltage drop
  - Feeder circuits: ≤5% voltage drop
- **Comprehensive Calculations**:
  - Voltage drop calculation
  - Ampacity verification
  - Wire gauge recommendations (12 AWG through 500 MCM)
- **Real-Time Copper Pricing**: Integrates with metals pricing APIs for accurate material costs
- **Complete Cost Breakdown**:
  - Wire material costs based on copper weight and current market prices
  - Labor cost estimates ($2.50/ft industry average)
  - Total project cost calculation

### Technical Features
- **Next.js 14**: Built with the latest Next.js App Router and TypeScript
- **Responsive Design**: Optimized for mobile phones and tablets
- **Instant Calculations**: Real-time results without page reloads
- **API Caching**: 1-hour cache for copper pricing to avoid rate limits
- **Input Validation**: Comprehensive validation for all user inputs
- **Error Handling**: Graceful fallbacks for API failures

### Professional Tools
- **PDF Export**: Generate professional calculation summaries for client presentations
- **Clean Interface**: Contractor-friendly UI with large touch-friendly buttons
- **Dark Mode Support**: Automatic dark/light theme based on system preferences

## Installation

### Prerequisites
- Node.js 18.x or higher
- npm or yarn package manager

### Setup Instructions

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd Revise-
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables** (optional)
   ```bash
   cp .env.example .env
   ```

   Edit `.env` and add your Metals API key if you have one:
   ```
   METALS_API_KEY=your_api_key_here
   ```

   **Note**: The API key is optional. The app will use a reasonable fallback copper price if no API key is provided.

4. **Run the development server**
   ```bash
   npm run dev
   ```

5. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## Deployment to Vercel

### Quick Deploy

1. **Push to GitHub**
   ```bash
   git add .
   git commit -m "Initial commit"
   git push origin main
   ```

2. **Deploy to Vercel**
   - Visit [vercel.com](https://vercel.com)
   - Click "New Project"
   - Import your GitHub repository
   - Vercel will automatically detect Next.js settings
   - Add environment variables in Vercel dashboard (optional):
     - `METALS_API_KEY`: Your Metals API key

3. **Deploy**
   - Click "Deploy"
   - Your app will be live in minutes!

### Environment Variables in Vercel

To add environment variables in Vercel:
1. Go to your project settings
2. Navigate to "Environment Variables"
3. Add `METALS_API_KEY` with your API key value
4. Redeploy the application

## Usage Guide

### Input Fields

1. **Load Current (Amps)**: Enter the electrical load in amperes
   - Range: 0.1 - 500 A
   - Example: 30 A for a typical circuit

2. **Distance (Feet)**: Enter the one-way distance from power source to load
   - Range: 1 - 10,000 ft
   - Example: 150 ft

3. **Voltage**: Select the system voltage
   - Options: 120V, 240V, 480V
   - Default: 120V

4. **Circuit Type**: Choose the circuit type
   - Branch Circuit: 3% max voltage drop (NEC standard)
   - Feeder Circuit: 5% max voltage drop (NEC standard)

5. **Number of Conductors**: Enter the number of current-carrying conductors
   - Minimum: 1
   - Default: 2 (typical for single-phase)
   - Example: 3 for three-phase

### Reading Results

The calculator provides:
- **Recommended Wire Gauge**: Smallest wire that meets both ampacity and voltage drop requirements
- **Ampacity Rating**: Maximum current capacity of the recommended wire
- **Voltage Drop**: Actual voltage drop in volts
- **Voltage Drop Percentage**: Percentage of total voltage
- **NEC Compliance**: Clear indication if the installation meets NEC standards
- **Cost Breakdown**:
  - Wire material cost (based on copper weight and current prices)
  - Labor cost estimate
  - Total project cost

### Saving Calculations

Click "Download PDF Summary" to generate a professional PDF report including:
- All input parameters
- Calculation results
- Cost breakdown
- Timestamp and NEC compliance status

## Technical Details

### Wire Database

The application includes a comprehensive wire specification database (`data/wireSpecs.json`) with:
- Wire gauges from 12 AWG to 500 MCM
- NEC ampacity ratings
- Resistance values per 1000 feet
- Copper weight per foot for cost calculations

### Calculation Methods

**Voltage Drop Formula**:
```
VD = (2 × I × L × R) / 1000

Where:
VD = Voltage Drop (volts)
I = Current (amps)
L = One-way distance (feet)
R = Wire resistance per 1000 feet (ohms)
```

**Cost Calculation**:
```
Wire Cost = Wire Weight × Distance × Number of Conductors × Copper Price
Labor Cost = Distance × $2.50/ft
Total Cost = Wire Cost + Labor Cost
```

### API Endpoints

**GET /api/copper-price**
- Returns current copper price per pound
- Includes caching information
- Falls back to default price if external API unavailable

Response format:
```json
{
  "success": true,
  "price": 4.15,
  "unit": "USD/lb",
  "cached": true,
  "timestamp": "2024-01-01T12:00:00.000Z"
}
```

## Testing Examples

### Example 1: Residential Branch Circuit
- Load: 20 A
- Distance: 100 ft
- Voltage: 120V
- Circuit Type: Branch
- Conductors: 2

**Expected Result**: 12 AWG wire, approximately 2.1% voltage drop

### Example 2: Commercial Feeder
- Load: 100 A
- Distance: 200 ft
- Voltage: 240V
- Circuit Type: Feeder
- Conductors: 3

**Expected Result**: 2/0 AWG or larger wire

### Example 3: Long Run Circuit
- Load: 30 A
- Distance: 300 ft
- Voltage: 240V
- Circuit Type: Branch
- Conductors: 2

**Expected Result**: Larger wire (6 AWG or 4 AWG) due to voltage drop limitations

## Troubleshooting

### Common Issues

**Build Errors**
- Ensure Node.js version is 18.x or higher
- Delete `node_modules` and `.next` folders, then run `npm install` again

**API Rate Limiting**
- The app caches copper prices for 1 hour
- If you need to refresh more frequently, click the "Refresh" button
- Consider getting a free Metals API key for higher rate limits

**PDF Export Not Working**
- Ensure your browser allows downloads
- Check browser console for errors
- Try a different browser if issues persist

**Calculation Errors**
- Verify all inputs are positive numbers
- Check that load current is within reasonable limits (0.1-500 A)
- Ensure distance is reasonable (1-10,000 ft)

## Browser Support

- Chrome/Edge: Full support
- Firefox: Full support
- Safari: Full support
- Mobile browsers: Optimized for touch interfaces

## Contributing

This is a production-ready application. For bug reports or feature requests, please create an issue in the repository.

## License

This project is available for use by electrical contractors and professionals.

## Disclaimer

This calculator is based on NEC standards and typical industry practices. Always:
- Verify calculations with local electrical codes
- Consult with licensed electricians for complex installations
- Consider environmental factors (temperature, conduit fill, etc.)
- Follow all applicable building codes and regulations

The cost estimates are approximations based on current copper prices and average labor rates. Actual costs may vary based on location, market conditions, and specific project requirements.

## Support

For technical support or questions:
- Check the README for common issues
- Review the code comments for implementation details
- Test with the provided examples to verify calculations

---

**Built with Next.js 14, TypeScript, and Tailwind CSS**

Professional electrical calculation tool for contractors and electricians.
