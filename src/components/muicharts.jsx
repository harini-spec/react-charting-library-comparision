import React, { useMemo } from 'react';
import { 
  LineChart, BarChart, PieChart, ScatterChart,
} from '@mui/x-charts';
import useRenderTime from '../hooks/useRenderTime';

// MUI X Charts component with performance measurement
const MuiCharts = ({ lineData, pieData, barData, scatterData, COLORS, onRender }) => {
  // Use the render time hook to measure performance
  const { renderTime } = useRenderTime(onRender);

  // For large datasets, we need to sample the data to maintain performance
  const getSampledData = (data, maxPoints = 200) => {
    if (data.length <= maxPoints) return data;
    
    const samplingRate = Math.ceil(data.length / maxPoints);
    return data.filter((_, index) => index % samplingRate === 0);
  };

  // Prepare sampled data for different chart types
  const sampledLineData = useMemo(() => 
    lineData.length > 1000 ? getSampledData(lineData) : lineData
  , [lineData]);
  
  const sampledBarData = useMemo(() => 
    barData.length > 50 ? getSampledData(barData, 50) : barData
  , [barData]);
  
  const sampledPieData = useMemo(() => 
    pieData.length > 10 ? getSampledData(pieData, 10) : pieData
  , [pieData]);

  // Transform and sample scatter data
  const formattedScatterData = useMemo(() => {
    const dataToFormat = scatterData.length > 1000 
      ? getSampledData(scatterData, 200) 
      : scatterData;
      
    return dataToFormat.map(item => ({
      x: item.x,
      y: item.y,
      id: `point-${item.x}-${item.y}`,
      size: item.z / 10,
    }));
  }, [scatterData]);

  return (
    <div style={{ width: '100%' }}>
      <div style={{ display: 'flex', marginBottom: '20px', width: '100%' }}>
        <div style={{ flex: '1', marginRight: '10px', width: '50%' }}>
          <div className="border rounded-lg p-4 shadow-md bg-white">
            <h3 className="text-lg font-semibold mb-3 text-gray-800">
              Line Chart {lineData.length > 1000 && <small>({lineData.length} points, showing {sampledLineData.length})</small>}
            </h3>
            <div style={{ height: 400 }}>
              <LineChart
                series={[
                  {
                    data: sampledLineData.map(item => item.value),
                    label: 'Values',
                    color: '#8884d8',
                    showMark: sampledLineData.length < 50 // Only show markers for small datasets
                  }
                ]}
                xAxis={[
                  {
                    data: sampledLineData.map(item => item.name),
                    scaleType: 'point'
                  }
                ]}
                height={400}
                margin={{ top: 20, bottom: 30, left: 40, right: 20 }}
                skipAnimation={lineData.length > 100} // Skip animations for large datasets
              />
            </div>
          </div>
        </div>
        <div style={{ flex: '1', marginLeft: '10px', width: '50%' }}>
          <div className="border rounded-lg p-4 shadow-md bg-white">
            <h3 className="text-lg font-semibold mb-3 text-gray-800">
              Pie Chart {pieData.length > 10 && <small>({pieData.length} segments, showing {sampledPieData.length})</small>}
            </h3>
            <div style={{ height: 400 }}>
              <PieChart
                series={[
                  {
                    data: sampledPieData.map((item, index) => ({
                      id: item.name,
                      value: item.value,
                      label: item.name,
                      color: COLORS[index % COLORS.length]
                    })),
                    innerRadius: 30,
                    outerRadius: 100,
                    paddingAngle: 2,
                    cornerRadius: 5,
                    startAngle: -90,
                    endAngle: 270,
                    cx: 150,
                    cy: 150
                  }
                ]}
                height={400}
                margin={{ top: 20, bottom: 30, left: 40, right: 20 }}
                skipAnimation={pieData.length > 10} // Skip animations for large datasets
              />
            </div>
          </div>
        </div>
      </div>
      
      <div style={{ display: 'flex', width: '100%' }}>
        <div style={{ flex: '1', marginRight: '10px', width: '50%' }}>
          <div className="border rounded-lg p-4 shadow-md bg-white">
            <h3 className="text-lg font-semibold mb-3 text-gray-800">
              Bar Chart {barData.length > 50 && <small>({barData.length} bars, showing {sampledBarData.length})</small>}
            </h3>
            <div style={{ height: 400 }}>
              <BarChart
                series={[
                  {
                    data: sampledBarData.map(item => item.value),
                    label: 'Values',
                    color: '#82ca9d'
                  }
                ]}
                xAxis={[
                  {
                    data: sampledBarData.map(item => item.name),
                    scaleType: 'band'
                  }
                ]}
                height={400}
                margin={{ top: 20, bottom: 30, left: 40, right: 20 }}
                skipAnimation={barData.length > 20} // Skip animations for large datasets
              />
            </div>
          </div>
        </div>
        <div style={{ flex: '1', marginLeft: '10px', width: '50%' }}>
          <div className="border rounded-lg p-4 shadow-md bg-white">
            <h3 className="text-lg font-semibold mb-3 text-gray-800">
              Scatter Chart {scatterData.length > 1000 && 
                <small>({scatterData.length} points, showing {formattedScatterData.length})</small>
              }
            </h3>
            <div style={{ height: 400 }}>
              <ScatterChart
                series={[
                  {
                    data: formattedScatterData,
                    label: 'Values',
                    valueFormatter: (point) => `(${point.x}, ${point.y})`,
                    color: '#8884d8'
                  }
                ]}
                xAxis={[
                  {
                    min: 80,
                    max: 200
                  }
                ]}
                yAxis={[
                  {
                    min: 0,
                    max: 500
                  }
                ]}
                height={400}
                margin={{ top: 20, bottom: 30, left: 40, right: 20 }}
                disableVoronoi={scatterData.length > 500} 
                skipAnimation={scatterData.length > 100} 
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

export default MuiCharts;