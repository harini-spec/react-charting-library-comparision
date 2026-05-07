import React, { useMemo } from 'react';
import { Line, Pie, Bar, Scatter } from '@ant-design/charts';
import useRenderTime from '../hooks/useRenderTime';

const AntdCharts = ({ lineData, pieData, barData, scatterData, COLORS, onRender }) => {
  // Use the render time hook to measure performance
  const { renderTime } = useRenderTime(onRender);
  
  // Memoize chart configurations to prevent unnecessary recalculations
  // Line Chart Configuration
  const lineConfig = useMemo(() => ({
    data: lineData,
    xField: 'name',
    yField: 'value',
    point: {
      size: lineData.length > 100 ? 0 : 5, // Remove points for large datasets
      shape: 'circle',
    },
    label: {
      style: {
        fill: '#aaa',
      },
      // Disable labels for large datasets
      formatter: lineData.length > 100 ? null : undefined,
    },
    smooth: true,
    color: '#8884d8',
    animation: lineData.length > 200 ? false : true, // Disable animations for large datasets
    tooltip: {
      showMarkers: lineData.length < 100,
    },
  }), [lineData]);
  
  // Pie Chart Configuration
  const pieConfig = useMemo(() => ({
    data: pieData,
    angleField: 'value',
    colorField: 'name',
    radius: 0.8,
    innerRadius: 0.5,
    label: {
      type: 'inner',
      offset: '-30%',
      content: ({ percent }) => `${(percent * 100).toFixed(0)}%`,
      style: {
        fontSize: 14,
        textAlign: 'center',
      },
      // Disable labels for large datasets
      formatter: pieData.length > 20 ? null : undefined,
    },
    interactions: [{ type: 'element-active' }],
    colors: COLORS,
    animation: pieData.length > 20 ? false : true, // Disable animations for large datasets
  }), [pieData, COLORS]);
  
  // Bar Chart Configuration
  const barConfig = useMemo(() => ({
    data: barData,
    xField: 'name',
    yField: 'value',
    color: '#82ca9d',
    label: {
      position: 'middle',
      style: {
        fill: '#fff',
        opacity: 0.6,
      },
      // Disable labels for large datasets
      formatter: barData.length > 30 ? null : undefined,
    },
    meta: {
      name: {
        alias: 'Product',
      },
      value: {
        alias: 'Value',
      },
    },
    animation: barData.length > 50 ? false : true, // Disable animations for large datasets
  }), [barData]);
  
  // Scatter Chart Configuration
  const scatterConfig = useMemo(() => ({
    data: scatterData,
    xField: 'x',
    yField: 'y',
    colorField: 'z',
    size: Math.max(2, 5 - Math.log10(scatterData.length)), // Adjust size based on data volume
    shape: 'circle',
    pointStyle: {
      fillOpacity: scatterData.length > 500 ? 0.5 : 0.8, // Reduce opacity for large datasets
      stroke: '#bbb',
    },
    meta: {
      x: {
        alias: 'X',
        min: 80,
        max: 200,
      },
      y: {
        alias: 'Y',
        min: 0,
        max: 500,
      },
      z: {
        alias: 'Size',
      },
    },
    color: '#8884d8',
    animation: scatterData.length > 300 ? false : true, // Disable animations for large datasets
  }), [scatterData]);

  // Function to sample data for large datasets
  const getSampledData = (data, maxPoints = 200) => {
    if (data.length <= maxPoints) return data;
    
    const samplingRate = Math.ceil(data.length / maxPoints);
    return data.filter((_, index) => index % samplingRate === 0);
  };

  // Prepare sampled data for different chart types when needed
  const sampledLineData = useMemo(() => 
    lineData.length > 1000 ? getSampledData(lineData) : lineData
  , [lineData]);
  
  const sampledScatterData = useMemo(() => 
    scatterData.length > 1000 ? getSampledData(scatterData, 500) : scatterData
  , [scatterData]);

  return (
    <div style={{ width: '100%' }}>
      <div style={{ display: 'flex', marginBottom: '20px', width: '100%' }}>
        <div style={{ flex: '1', marginRight: '10px', width: '50%' }}>
          <div className="border rounded-lg p-4 shadow-md bg-white">
            <h3 className="text-lg font-semibold mb-3 text-gray-800">
              Line Chart {lineData.length > 1000 && <small>({lineData.length} points, showing {sampledLineData.length})</small>}
            </h3>
            <div style={{ height: 400 }}>
              <Line 
                {...lineConfig} 
                data={sampledLineData}
              />
            </div>
          </div>
        </div>
        <div style={{ flex: '1', marginLeft: '10px', width: '50%' }}>
          <div className="border rounded-lg p-4 shadow-md bg-white">
            <h3 className="text-lg font-semibold mb-3 text-gray-800">Pie Chart</h3>
            <div style={{ height: 400 }}>
              <Pie {...pieConfig} />
            </div>
          </div>
        </div>
      </div>
      
      <div style={{ display: 'flex', width: '100%' }}>
        <div style={{ flex: '1', marginRight: '10px', width: '50%' }}>
          <div className="border rounded-lg p-4 shadow-md bg-white">
            <h3 className="text-lg font-semibold mb-3 text-gray-800">Bar Chart</h3>
            <div style={{ height: 400 }}>
              <Bar {...barConfig} />
            </div>
          </div>
        </div>
        <div style={{ flex: '1', marginLeft: '10px', width: '50%' }}>
          <div className="border rounded-lg p-4 shadow-md bg-white">
            <h3 className="text-lg font-semibold mb-3 text-gray-800">
              Scatter Chart {scatterData.length > 1000 && <small>({scatterData.length} points, showing {sampledScatterData.length})</small>}
            </h3>
            <div style={{ height: 400 }}>
              <Scatter 
                {...scatterConfig} 
                data={sampledScatterData}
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

export default AntdCharts;