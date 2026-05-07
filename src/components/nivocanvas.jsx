import React, { useMemo } from 'react';
import { ResponsiveLineCanvas } from '@nivo/line';
import { ResponsiveBarCanvas } from '@nivo/bar';
import { ResponsivePieCanvas } from '@nivo/pie';
import { ResponsiveScatterPlotCanvas } from '@nivo/scatterplot';
import useRenderTime from '../hooks/useRenderTime';

// Enhanced Nivo charts component with canvas rendering and performance optimizations
const NivoCanvasCharts = ({ lineData, pieData, barData, scatterData, COLORS, onRender }) => {
  // Use the render time hook to measure performance
  const { renderTime } = useRenderTime(onRender);
  
  // Function to sample data for large datasets
  const getSampledData = (data, maxPoints = 200) => {
    if (data.length <= maxPoints) return data;
    
    const samplingRate = Math.ceil(data.length / maxPoints);
    return data.filter((_, index) => index % samplingRate === 0);
  };
  
  // Determine if datasets are large
  const isLargeLineData = lineData.length > 500;
  const isLargeScatterData = scatterData.length > 500;
  const isLargeBarData = barData.length > 50;
  const isLargePieData = pieData.length > 15;
  
  // Prepare sampled data for different chart types
  const sampledLineData = useMemo(() => 
    isLargeLineData ? getSampledData(lineData, 200) : lineData
  , [lineData, isLargeLineData]);
  
  const sampledScatterData = useMemo(() => 
    isLargeScatterData ? getSampledData(scatterData, 200) : scatterData
  , [scatterData, isLargeScatterData]);
  
  const sampledBarData = useMemo(() => 
    isLargeBarData ? getSampledData(barData, 50) : barData
  , [barData, isLargeBarData]);
  
  const sampledPieData = useMemo(() => 
    isLargePieData ? getSampledData(pieData, 10) : pieData
  , [pieData, isLargePieData]);

  // Memoize the data transformations to prevent unnecessary recalculations
  const formattedLineData = useMemo(() => [
    {
      id: "Values",
      data: sampledLineData.map(d => ({ x: d.name, y: d.value }))
    }
  ], [sampledLineData]);

  const formattedPieData = useMemo(() => 
    sampledPieData.map((d, index) => ({ 
      id: d.name, 
      value: d.value,
      color: COLORS[index % COLORS.length]
    }))
  , [sampledPieData, COLORS]);

  const formattedScatterData = useMemo(() => [
    {
      id: 'Values',
      data: sampledScatterData.map(d => ({ 
        x: d.x, 
        y: d.y, 
        size: isLargeScatterData ? Math.min(d.z / 20, 6) : d.z / 10 
      }))
    }
  ], [sampledScatterData, isLargeScatterData]);

  // Line chart configuration
  const lineChartConfig = useMemo(() => ({
    data: formattedLineData,
    margin: { top: 20, right: 40, bottom: 50, left: 50 },
    xScale: { type: 'point' },
    yScale: { type: 'linear', min: 'auto', max: 'auto', stacked: false, reverse: false },
    axisTop: null,
    axisRight: null,
    axisBottom: {
      tickSize: 5,
      tickPadding: 5,
      tickRotation: isLargeLineData ? -45 : 0,
      legend: 'Month',
      legendOffset: 36,
      legendPosition: 'middle',
      // Limit ticks for large datasets
      tickValues: isLargeLineData ? 
        sampledLineData.filter((_, i) => i % Math.ceil(sampledLineData.length / 10) === 0).map(d => d.name) 
        : undefined
    },
    axisLeft: {
      tickSize: 5,
      tickPadding: 5,
      tickRotation: 0,
      legend: 'Value',
      legendOffset: -40,
      legendPosition: 'middle'
    },
    colors: { scheme: 'category10' },
    pointSize: isLargeLineData ? 4 : 10,
    pointColor: { theme: 'background' },
    pointBorderWidth: isLargeLineData ? 1 : 2,
    pointBorderColor: { from: 'serieColor' },
    enableGridX: !isLargeLineData,
    enableGridY: true,
    enableArea: false,
    areaOpacity: 0.1,
    useMesh: true,
    enableSlices: false,
    crosshairType: 'bottom',
    // Performance optimizations
    animate: !isLargeLineData,
    renderTooltipPerDatum: false,
    pixelRatio: window.devicePixelRatio || 1
  }), [formattedLineData, sampledLineData, isLargeLineData]);

  // Pie chart configuration
  const pieChartConfig = useMemo(() => ({
    data: formattedPieData,
    margin: { top: 40, right: 40, bottom: 40, left: 40 },
    innerRadius: 0.5,
    padAngle: 0.7,
    cornerRadius: 3,
    activeOuterRadiusOffset: 8,
    colors: { scheme: 'nivo' },
    borderWidth: isLargePieData ? 0 : 1,
    borderColor: { from: 'color', modifiers: [['darker', 0.2]] },
    arcLabelsSkipAngle: isLargePieData ? 20 : 10,
    arcLabelsTextColor: { from: 'color', modifiers: [['darker', 2]] },
    // Hide labels for large datasets
    enableArcLabels: !isLargePieData,
    arcLabel: 'id',
    arcLinkLabelsSkipAngle: isLargePieData ? 20 : 10,
    arcLinkLabelsTextColor: { from: 'color', modifiers: [['darker', 2]] },
    arcLinkLabelsDiagonalLength: 16,
    arcLinkLabelsStraightLength: 24,
    arcLinkLabelsThickness: 2,
    // Performance optimizations
    animate: !isLargePieData,
    pixelRatio: window.devicePixelRatio || 1
  }), [formattedPieData, isLargePieData]);

  // Bar chart configuration
  const barChartConfig = useMemo(() => ({
    data: sampledBarData,
    keys: ['value'],
    indexBy: 'name',
    margin: { top: 20, right: 20, bottom: isLargeBarData ? 70 : 50, left: 60 },
    padding: isLargeBarData ? 0.1 : 0.3,
    valueScale: { type: 'linear' },
    indexScale: { type: 'band', round: true },
    colors: { scheme: 'nivo' },
    borderColor: { from: 'color', modifiers: [['darker', 1.6]] },
    axisTop: null,
    axisRight: null,
    axisBottom: {
      tickSize: 5,
      tickPadding: 5,
      tickRotation: isLargeBarData ? -45 : 0,
      // Limit ticks for large datasets
      tickValues: isLargeBarData ? 
        sampledBarData.filter((_, i) => i % Math.ceil(sampledBarData.length / 10) === 0).map(d => d.name) 
        : undefined
    },
    axisLeft: {
      tickSize: 5,
      tickPadding: 5,
      tickRotation: 0,
      legend: 'Value',
      legendPosition: 'middle',
      legendOffset: -50
    },
    // Hide labels for large datasets
    enableLabel: !isLargeBarData,
    labelSkipWidth: 12,
    labelSkipHeight: 12,
    // Performance optimizations
    animate: !isLargeBarData,
    pixelRatio: window.devicePixelRatio || 1
  }), [sampledBarData, isLargeBarData]);

  // Scatter chart configuration
  const scatterChartConfig = useMemo(() => ({
    data: formattedScatterData,
    margin: { top: 20, right: 20, bottom: 60, left: 60 },
    xScale: { type: 'linear', min: 80, max: 200 },
    yScale: { type: 'linear', min: 0, max: 500 },
    colors: { scheme: 'category10' },
    blendMode: isLargeScatterData ? 'normal' : 'multiply',
    axisTop: null,
    axisRight: null,
    axisBottom: {
      tickSize: 5,
      tickPadding: 5,
      tickRotation: 0,
      legend: 'X Value',
      legendPosition: 'middle',
      legendOffset: 46
    },
    axisLeft: {
      tickSize: 5,
      tickPadding: 5,
      tickRotation: 0,
      legend: 'Y Value',
      legendPosition: 'middle',
      legendOffset: -50
    },
    // Performance optimizations
    nodeSize: 6,
    animate: !isLargeScatterData,
    pixelRatio: window.devicePixelRatio || 1
  }), [formattedScatterData, isLargeScatterData]);

  return (
    <div className="nivo-charts-container" style={{ width: '100%', overflow: 'hidden' }}>
      <div style={{ display: 'flex', marginBottom: '20px', width: '100%' }}>
        <div style={{ flex: '1', marginRight: '10px', width: '50%' }}>
          <div className="border rounded-lg p-4 shadow-md bg-white">
            <h3 className="text-lg font-semibold mb-3 text-gray-800">
              Line Chart {isLargeLineData && 
                <small>({lineData.length} points, showing {sampledLineData.length})</small>
              }
            </h3>
            <div style={{ height: 300 }}>
              <ResponsiveLineCanvas {...lineChartConfig} />
            </div>
          </div>
        </div>
        <div style={{ flex: '1', marginLeft: '10px', width: '50%' }}>
          <div className="border rounded-lg p-4 shadow-md bg-white">
            <h3 className="text-lg font-semibold mb-3 text-gray-800">
              Pie Chart {isLargePieData && 
                <small>({pieData.length} segments, showing {sampledPieData.length})</small>
              }
            </h3>
            <div style={{ height: 300 }}>
              <ResponsivePieCanvas {...pieChartConfig} />
            </div>
          </div>
        </div>
      </div>
      
      <div style={{ display: 'flex', width: '100%' }}>
        <div style={{ flex: '1', marginRight: '10px', width: '50%' }}>
          <div className="border rounded-lg p-4 shadow-md bg-white">
            <h3 className="text-lg font-semibold mb-3 text-gray-800">
              Bar Chart {isLargeBarData && 
                <small>({barData.length} bars, showing {sampledBarData.length})</small>
              }
            </h3>
            <div style={{ height: 300 }}>
              <ResponsiveBarCanvas {...barChartConfig} />
            </div>
          </div>
        </div>
        <div style={{ flex: '1', marginLeft: '10px', width: '50%' }}>
          <div className="border rounded-lg p-4 shadow-md bg-white">
            <h3 className="text-lg font-semibold mb-3 text-gray-800">
              Scatter Chart {isLargeScatterData && 
                <small>({scatterData.length} points, showing {sampledScatterData.length})</small>
              }
            </h3>
            <div style={{ height: 300 }}>
              <ResponsiveScatterPlotCanvas {...scatterChartConfig} />
            </div>
          </div>
        </div>
      </div>
      
      {/* Render time indicator for debugging */}
      <div style={{ position: 'absolute', bottom: 5, right: 5, fontSize: '10px', color: '#999' }}>
        Render time: {renderTime.toFixed(2)}ms
      </div>
    </div>
  );
};

export default NivoCanvasCharts;