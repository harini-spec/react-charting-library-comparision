import React, { useMemo } from 'react';
import { Chart as ChartJS, ArcElement, CategoryScale, LinearScale, PointElement, LineElement, BarElement, Title, Tooltip as ChartJSTooltip, Legend as ChartJSLegend } from 'chart.js';
import { Line as ChartJSLine, Pie as ChartJSPie, Bar as ChartJSBar, Scatter as ChartJSScatter } from 'react-chartjs-2';
import useRenderTime from '../hooks/useRenderTime';

// For Chart.js, register necessary components
ChartJS.register(
  ArcElement, 
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  ChartJSTooltip,
  ChartJSLegend
);

// Enhanced Chart.js component with performance measurement
const ChartJSCharts = ({ lineData, pieData, barData, scatterData, COLORS, onRender }) => {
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

  // Chart.js data objects with sampled data
  const chartJSLineData = useMemo(() => ({
    labels: sampledLineData.map(item => item.name),
    datasets: [
      {
        label: 'Value',
        data: sampledLineData.map(item => item.value),
        borderColor: '#8884d8',
        backgroundColor: 'rgba(136, 132, 216, 0.5)',
        tension: 0.3,
      },
    ],
  }), [sampledLineData]);

  const chartJSPieData = useMemo(() => ({
    labels: sampledPieData.map(item => item.name),
    datasets: [
      {
        data: sampledPieData.map(item => item.value),
        backgroundColor: COLORS.slice(0, sampledPieData.length),
        borderWidth: 1,
      },
    ],
  }), [sampledPieData, COLORS]);

  const chartJSBarData = useMemo(() => ({
    labels: sampledBarData.map(item => item.name),
    datasets: [
      {
        label: 'Value',
        data: sampledBarData.map(item => item.value),
        backgroundColor: '#82ca9d',
      },
    ],
  }), [sampledBarData]);

  const chartJSScatterData = useMemo(() => ({
    datasets: [
      {
        label: 'Scatter Dataset',
        data: sampledScatterData.map(item => ({ 
          x: item.x, 
          y: item.y,
          r: isLargeScatterData ? Math.min(item.z / 50, 3) : item.z / 20, // Adjust point size based on dataset size
        })),
        backgroundColor: 'rgba(136, 132, 216, 0.7)',
        pointRadius: (context) => {
          const dataPoint = context.dataset.data[context.dataIndex];
          return dataPoint.r;
        },
      },
    ],
  }), [sampledScatterData, isLargeScatterData]);

  // Base chart options
  const baseOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
        labels: {
          font: {
            size: 11
          }
        }
      },
      tooltip: {
        enabled: true
      }
    },
    animation: {
      duration: (context) => {
        // Disable animations for large datasets
        if (context.chart.id === 'lineChart' && isLargeLineData) return 0;
        if (context.chart.id === 'pieChart' && isLargePieData) return 0;
        if (context.chart.id === 'barChart' && isLargeBarData) return 0;
        if (context.chart.id === 'scatterChart' && isLargeScatterData) return 0;
        return 1000; // Default animation duration
      }
    },
  };

  // Chart specific options
  const lineOptions = useMemo(() => ({
    ...baseOptions,
    scales: {
      x: {
        ticks: {
          font: {
            size: 10
          },
          maxRotation: isLargeLineData ? 45 : 0,
          autoSkip: isLargeLineData,
          maxTicksLimit: isLargeLineData ? 10 : undefined
        }
      },
      y: {
        ticks: {
          font: {
            size: 10
          }
        }
      }
    }
  }), [baseOptions, isLargeLineData]);

  const pieOptions = useMemo(() => ({
    ...baseOptions,
    plugins: {
      ...baseOptions.plugins,
      legend: {
        ...baseOptions.plugins.legend,
        display: !isLargePieData || sampledPieData.length <= 10
      }
    }
  }), [baseOptions, isLargePieData, sampledPieData]);

  const barOptions = useMemo(() => ({
    ...baseOptions,
    scales: {
      x: {
        ticks: {
          font: {
            size: 10
          },
          maxRotation: isLargeBarData ? 45 : 0,
          autoSkip: isLargeBarData,
          maxTicksLimit: isLargeBarData ? 15 : undefined
        }
      },
      y: {
        ticks: {
          font: {
            size: 10
          }
        }
      }
    }
  }), [baseOptions, isLargeBarData]);

  const scatterOptions = useMemo(() => ({
    ...baseOptions,
    scales: {
      x: {
        min: 80,
        max: 200,
        ticks: {
          font: {
            size: 10
          }
        }
      },
      y: {
        min: 0,
        max: 500,
        ticks: {
          font: {
            size: 10
          }
        }
      }
    }
  }), [baseOptions]);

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
              <ChartJSLine 
                data={chartJSLineData} 
                options={lineOptions} 
                id="lineChart"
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
              <ChartJSPie 
                data={chartJSPieData} 
                options={pieOptions} 
                id="pieChart"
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
              <ChartJSBar 
                data={chartJSBarData} 
                options={barOptions} 
                id="barChart"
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
              <ChartJSScatter 
                data={chartJSScatterData} 
                options={scatterOptions} 
                id="scatterChart"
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

export default ChartJSCharts;