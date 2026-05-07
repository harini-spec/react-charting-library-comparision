import React, { useMemo } from 'react';
import Plot from 'react-plotly.js';
import useRenderTime from '../hooks/useRenderTime';

// Enhanced Plotly charts implementation with performance measurement
const PlotlyCharts = ({ lineData, pieData, barData, scatterData, COLORS, onRender }) => {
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

  // Line chart configuration for Plotly
  const lineChartData = useMemo(() => [
    {
      x: sampledLineData.map(item => item.name),
      y: sampledLineData.map(item => item.value),
      type: 'scatter',
      mode: 'lines+markers',
      marker: { 
        color: '#8884d8',
        size: isLargeLineData ? 6 : 10  // Smaller markers for large datasets
      },
      line: {
        width: isLargeLineData ? 2 : 3  // Thinner lines for large datasets
      },
      name: 'Values'
    }
  ], [sampledLineData, isLargeLineData]);

  const lineChartLayout = useMemo(() => ({
    title: {
      text: 'Monthly Values',
      font: { size: 16 }
    },
    autosize: true,
    height: 280,
    margin: { l: 50, r: 30, t: 40, b: 40 },
    xaxis: {
      title: 'Month',
      tickangle: isLargeLineData ? -45 : 0,
      nticks: isLargeLineData ? Math.min(20, sampledLineData.length) : null
    },
    yaxis: {
      title: 'Value'
    },
    hovermode: 'closest',
    // Disable animations for large datasets
    transition: {
      duration: isLargeLineData ? 0 : 500,
      easing: 'cubic-in-out'
    }
  }), [sampledLineData, isLargeLineData]);

  // Pie Chart configuration for Plotly
  const pieChartData = useMemo(() => [
    {
      values: sampledPieData.map(item => item.value),
      labels: sampledPieData.map(item => item.name),
      type: 'pie',
      hole: 0.4,
      marker: {
        colors: COLORS.slice(0, sampledPieData.length)
      },
      textinfo: isLargePieData ? 'none' : 'label+percent',
      textposition: 'outside',
      automargin: true,
      hoverinfo: 'label+percent+value'
    }
  ], [sampledPieData, COLORS, isLargePieData]);

  const pieChartLayout = useMemo(() => ({
    title: {
      text: 'Data Distribution',
      font: { size: 16 }
    },
    autosize: true,
    height: 280,
    margin: { l: 30, r: 30, t: 40, b: 30 },
    showlegend: !isLargePieData || sampledPieData.length <= 10,
    legend: {
      orientation: 'h',
      y: -0.1,
      font: { size: 10 }
    },
    // Disable animations for large datasets
    transition: {
      duration: isLargePieData ? 0 : 500,
      easing: 'cubic-in-out'
    }
  }), [sampledPieData, isLargePieData]);

  // Bar Chart configuration for Plotly
  const barChartData = useMemo(() => [
    {
      x: sampledBarData.map(item => item.name),
      y: sampledBarData.map(item => item.value),
      type: 'bar',
      marker: {
        color: '#82ca9d',
        line: {
          width: isLargeBarData ? 0.5 : 1,  // Thinner borders for large datasets
          color: '#65a583'
        }
      },
      name: 'Product Values',
      width: isLargeBarData ? 
        Math.max(0.5, 0.8 - (sampledBarData.length / 100)) : 0.8  // Adjust bar width for large datasets
    }
  ], [sampledBarData, isLargeBarData]);

  const barChartLayout = useMemo(() => ({
    title: {
      text: 'Product Values',
      font: { size: 16 }
    },
    autosize: true,
    height: 280,
    margin: { l: 50, r: 30, t: 40, b: 40 },
    xaxis: {
      title: 'Product',
      tickangle: isLargeBarData ? -45 : 0,
      nticks: isLargeBarData ? Math.min(20, sampledBarData.length) : null
    },
    yaxis: {
      title: 'Value'
    },
    // Disable animations for large datasets
    transition: {
      duration: isLargeBarData ? 0 : 500,
      easing: 'cubic-in-out'
    }
  }), [sampledBarData, isLargeBarData]);

  // Scatter Chart configuration for Plotly
  const scatterChartData = useMemo(() => [
    {
      x: sampledScatterData.map(item => item.x),
      y: sampledScatterData.map(item => item.y),
      mode: 'markers',
      type: 'scatter',
      marker: {
        size: sampledScatterData.map(item => 
          isLargeScatterData ? 
            Math.min(item.z / 20, 6) :  // Smaller markers for large datasets
            item.z / 10
        ),
        color: sampledScatterData.map(item => item.z),
        colorscale: 'Viridis',
        showscale: !isLargeScatterData,  // Hide color scale for large datasets to save space
        opacity: isLargeScatterData ? 0.7 : 1,  // Reduce opacity for large datasets
        line: {
          color: 'rgba(0, 0, 0, 0.5)',
          width: isLargeScatterData ? 0 : 1  // Remove border for large datasets
        }
      },
      name: 'Data Points'
    }
  ], [sampledScatterData, isLargeScatterData]);

  const scatterChartLayout = useMemo(() => ({
    title: {
      text: 'Scatter Distribution',
      font: { size: 16 }
    },
    autosize: true,
    height: 280,
    margin: { l: 50, r: 50, t: 40, b: 40 },
    xaxis: {
      title: 'X Value',
      range: [80, 200]
    },
    yaxis: {
      title: 'Y Value',
      range: [0, 500]
    },
    hovermode: 'closest',
    // Disable animations for large datasets
    transition: {
      duration: isLargeScatterData ? 0 : 500,
      easing: 'cubic-in-out'
    }
  }), [isLargeScatterData]);

  // Common configuration for all charts
  const config = {
    responsive: true,
    displayModeBar: false,
    staticPlot: isLargeLineData || isLargeBarData || isLargeScatterData || isLargePieData
    // staticPlot improves performance by disabling interactivity for large datasets
  };

  return (
    <div style={{ width: '100%' }}>
      <div style={{ display: 'flex', marginBottom: '20px', width: '100%' }}>
        <div style={{ flex: '1', marginRight: '10px', width: '50%' }}>
          <div className="border rounded-lg p-4 shadow-md bg-white">
            <h3 className="text-lg font-semibold mb-3 text-gray-800">
              Line Chart {isLargeLineData && 
                <small>({lineData.length} points, showing {sampledLineData.length})</small>
              }
            </h3>
            <div style={{ height: 400 }}>
              <Plot
                data={lineChartData}
                layout={lineChartLayout}
                config={config}
                style={{ width: "100%", height: "100%" }}
              />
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
            <div style={{ height: 400 }}>
              <Plot
                data={pieChartData}
                layout={pieChartLayout}
                config={config}
                style={{ width: "100%", height: "100%" }}
              />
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
            <div style={{ height: 400 }}>
              <Plot
                data={barChartData}
                layout={barChartLayout}
                config={config}
                style={{ width: "100%", height: "100%" }}
              />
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
            <div style={{ height: 400 }}>
              <Plot
                data={scatterChartData}
                layout={scatterChartLayout}
                config={config}
                style={{ width: "100%", height: "100%" }}
              />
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

export default PlotlyCharts;