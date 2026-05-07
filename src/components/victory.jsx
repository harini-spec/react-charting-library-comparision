import React, { useMemo } from 'react';
import {
  VictoryChart,
  VictoryLine,
  VictoryPie,
  VictoryBar,
  VictoryScatter,
  VictoryAxis,
  VictoryTheme,
  VictoryTooltip,
  VictoryVoronoiContainer,
  VictoryContainer
} from 'victory';
import useRenderTime from '../hooks/useRenderTime';

// Victory Charts component with performance measurement
const VictoryCharts = ({ lineData, pieData, barData, scatterData, COLORS, onRender }) => {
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
  
  // Format data for Victory components
  const formattedLineData = useMemo(() => 
    sampledLineData.map(item => ({
      x: item.name,
      y: item.value,
    }))
  , [sampledLineData]);
  
  const formattedPieData = useMemo(() => 
    sampledPieData.map(item => ({
      x: item.name,
      y: item.value,
    }))
  , [sampledPieData]);
  
  const formattedBarData = useMemo(() => 
    sampledBarData.map(item => ({
      x: item.name,
      y: item.value,
    }))
  , [sampledBarData]);
  
  const formattedScatterData = useMemo(() => 
    sampledScatterData.map(item => ({
      x: item.x,
      y: item.y,
      size: item.z / 20,
    }))
  , [sampledScatterData]);

  // Animation configuration based on data size
  const getAnimationConfig = (isLargeData) => {
    if (isLargeData) {
      // Disable animations for large datasets
      return undefined;
    }
    
    return {
      duration: 2000,
      onLoad: { duration: 1000 }
    };
  };

  return (
    <div style={{ width: '100%' }}>
      <div style={{ display: 'flex', marginBottom: '20px', width: '100%' }}>
        <div style={{ flex: '1', marginRight: '10px', width: '50%' }}>
          <div className="border rounded-lg p-4 shadow-md bg-white">
            <h3 className="text-lg font-semibold mb-3 text-gray-800">
              Line Chart {isLargeLineData && 
                <small>({lineData.length} points, showing {formattedLineData.length})</small>
              }
            </h3>
            <div style={{ height: 400 }}>
              <VictoryChart
                theme={VictoryTheme.material}
                domainPadding={20}
                height={400}
                width={400}
                containerComponent={
                  isLargeLineData 
                    ? <VictoryContainer /> // Use basic container for large datasets
                    : <VictoryVoronoiContainer
                        labels={({ datum }) => `${datum.x}: ${datum.y}`}
                        labelComponent={<VictoryTooltip cornerRadius={5} flyoutStyle={{ fill: 'white' }} />}
                      />
                }
                scale={{ x: "linear" }}
              >
                <VictoryAxis 
                  tickFormat={(t) => t}
                  style={{
                    tickLabels: { fontSize: 10, padding: 5 }
                  }}
                  tickCount={isLargeLineData ? 5 : undefined} // Limit ticks for large datasets
                />
                <VictoryAxis 
                  dependentAxis
                  style={{
                    tickLabels: { fontSize: 10, padding: 5 }
                  }}
                />
                <VictoryLine
                  data={formattedLineData}
                  style={{
                    data: { stroke: "#8884d8", strokeWidth: 3 },
                  }}
                  animate={getAnimationConfig(isLargeLineData)}
                />
              </VictoryChart>
            </div>
          </div>
        </div>
        <div style={{ flex: '1', marginLeft: '10px', width: '50%' }}>
          <div className="border rounded-lg p-4 shadow-md bg-white">
            <h3 className="text-lg font-semibold mb-3 text-gray-800">
              Pie Chart {isLargePieData && 
                <small>({pieData.length} segments, showing {formattedPieData.length})</small>
              }
            </h3>
            <div style={{ height: 400 }}>
              <VictoryPie
                data={formattedPieData}
                colorScale={COLORS}
                width={400}
                height={400}
                padding={50}
                innerRadius={70}
                labelRadius={90}
                style={{
                  labels: { 
                    fontSize: 12, 
                    fill: "black",
                    // Hide labels for large datasets
                    display: isLargePieData ? "none" : "auto" 
                  }
                }}
                animate={getAnimationConfig(isLargePieData)}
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
                <small>({barData.length} bars, showing {formattedBarData.length})</small>
              }
            </h3>
            <div style={{ height: 400 }}>
              <VictoryChart
                theme={VictoryTheme.material}
                domainPadding={20}
                height={400}
                width={400}
              >
                <VictoryAxis 
                  tickFormat={(t) => t}
                  style={{
                    tickLabels: { 
                      fontSize: 10, 
                      padding: 5,
                      // Rotate labels for large datasets to avoid overlap
                      angle: isLargeBarData ? -45 : 0,
                      textAnchor: isLargeBarData ? "end" : "middle"
                    }
                  }}
                />
                <VictoryAxis 
                  dependentAxis
                  style={{
                    tickLabels: { fontSize: 10, padding: 5 }
                  }}
                />
                <VictoryBar
                  data={formattedBarData}
                  style={{
                    data: { fill: "#82ca9d" }
                  }}
                  barWidth={isLargeBarData ? 
                    Math.max(5, 25 - formattedBarData.length / 5) : 25}
                  labels={isLargeBarData ? undefined : ({ datum }) => datum.y}
                  labelComponent={<VictoryTooltip flyoutStyle={{ fill: "white" }} />}
                  animate={getAnimationConfig(isLargeBarData)}
                />
              </VictoryChart>
            </div>
          </div>
        </div>
        <div style={{ flex: '1', marginLeft: '10px', width: '50%' }}>
          <div className="border rounded-lg p-4 shadow-md bg-white">
            <h3 className="text-lg font-semibold mb-3 text-gray-800">
              Scatter Chart {isLargeScatterData && 
                <small>({scatterData.length} points, showing {formattedScatterData.length})</small>
              }
            </h3>
            <div style={{ height: 400 }}>
              <VictoryChart
                theme={VictoryTheme.material}
                domain={{ x: [80, 200], y: [0, 500] }}
                height={400}
                width={400}
              >
                <VictoryAxis />
                <VictoryAxis dependentAxis />
                <VictoryScatter
                  data={formattedScatterData}
                  style={{
                    data: {
                      fill: "#8884d8",
                      opacity: isLargeScatterData ? 0.5 : 0.7 // Reduce opacity for large datasets
                    }
                  }}
                  size={({ datum }) => 
                    isLargeScatterData ? 
                      Math.min(datum.size, 3) : // Smaller points for large datasets
                      datum.size
                  }
                  labels={isLargeScatterData ? undefined : ({ datum }) => `(${datum.x}, ${datum.y})`}
                  labelComponent={<VictoryTooltip />}
                  animate={getAnimationConfig(isLargeScatterData)}
                />
              </VictoryChart>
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

export default VictoryCharts;