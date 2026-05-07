import React, { useMemo } from 'react';
import { LineChart, Line, BarChart, Bar, PieChart, Pie, ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell } from 'recharts';
import useRenderTime from '../hooks/useRenderTime';

// Enhanced Recharts component with performance measurement
const RechartsCharts = ({ lineData, pieData, barData, scatterData, COLORS, onRender }) => {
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
            <ResponsiveContainer width="100%" height={400}>
              <LineChart data={sampledLineData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis 
                  dataKey="name" 
                  tick={{ fontSize: 10 }}
                  tickCount={isLargeLineData ? 5 : undefined} // Limit ticks for large datasets
                />
                <YAxis tick={{ fontSize: 10 }} />
                <Tooltip />
                <Legend />
                <Line 
                  type="monotone" 
                  dataKey="value" 
                  stroke="#8884d8" 
                  strokeWidth={2} 
                  isAnimationActive={!isLargeLineData}
                  animationDuration={2000}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div style={{ flex: '1', marginLeft: '10px', width: '50%' }}>
          <div className="border rounded-lg p-4 shadow-md bg-white">
            <h3 className="text-lg font-semibold mb-3 text-gray-800">
              Pie Chart {isLargePieData && 
                <small>({pieData.length} segments, showing {sampledPieData.length})</small>
              }
            </h3>
            <ResponsiveContainer width="100%" height={400}>
              <PieChart>
                <Pie
                  data={sampledPieData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={100}
                  innerRadius={70}
                  fill="#8884d8"
                  label={!isLargePieData}
                  isAnimationActive={!isLargePieData}
                  animationDuration={2000}
                >
                  {sampledPieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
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
            <ResponsiveContainer width="100%" height={400}>
              <BarChart data={sampledBarData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis 
                  dataKey="name" 
                  tick={{ 
                    fontSize: 10,
                    angle: isLargeBarData ? -45 : 0,
                    textAnchor: isLargeBarData ? "end" : "middle"
                  }}
                />
                <YAxis tick={{ fontSize: 10 }} />
                <Tooltip />
                <Legend />
                <Bar 
                  dataKey="value" 
                  fill="#82ca9d"
                  isAnimationActive={!isLargeBarData}
                  animationDuration={2000}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div style={{ flex: '1', marginLeft: '10px', width: '50%' }}>
          <div className="border rounded-lg p-4 shadow-md bg-white">
            <h3 className="text-lg font-semibold mb-3 text-gray-800">
              Scatter Chart {isLargeScatterData && 
                <small>({scatterData.length} points, showing {sampledScatterData.length})</small>
              }
            </h3>
            <ResponsiveContainer width="100%" height={400}>
              <ScatterChart>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis 
                  dataKey="x" 
                  type="number" 
                  name="x" 
                  domain={[80, 200]}
                  tick={{ fontSize: 10 }}
                />
                <YAxis 
                  dataKey="y" 
                  type="number" 
                  name="y" 
                  domain={[0, 500]}
                  tick={{ fontSize: 10 }}
                />
                <Tooltip cursor={{ strokeDasharray: '3 3' }} />
                <Legend />
                <Scatter 
                  name="Values" 
                  data={sampledScatterData} 
                  fill="#8884d8"
                  opacity={isLargeScatterData ? 0.5 : 0.7}
                  isAnimationActive={!isLargeScatterData}
                  animationDuration={2000}
                >
                  {sampledScatterData.map((entry, index) => (
                    <Cell 
                      key={`cell-${index}`} 
                      r={isLargeScatterData ? Math.min(entry.z / 20, 3) : entry.z / 20}
                    />
                  ))}
                </Scatter>
              </ScatterChart>
            </ResponsiveContainer>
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

export default RechartsCharts;