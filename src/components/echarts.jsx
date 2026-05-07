import React, { useMemo, useEffect, useRef } from 'react';
import ReactECharts from 'echarts-for-react';
import useRenderTime from '../hooks/useRenderTime';

// Enhanced ECharts implementation with performance measurement
const EChartsCharts = ({ lineData, pieData, barData, scatterData, COLORS, onRender }) => {
  // Use the render time hook to measure performance
  const { renderTime } = useRenderTime(onRender);
  
  // Refs to ECharts instances
  const scatterChartRef = useRef(null);
  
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

  // Manually force scatter chart refresh when data changes
  useEffect(() => {
    if (scatterChartRef.current && scatterChartRef.current.getEchartsInstance) {
      const scatterInstance = scatterChartRef.current.getEchartsInstance();
      
      // Use a small timeout to ensure the component has fully updated
      setTimeout(() => {
        scatterInstance.clear();
        scatterInstance.setOption(scatterChartOption, true);
      }, 50);
    }
  }, [sampledScatterData, isLargeScatterData]);

  // ECharts Line Chart Option
  const lineChartOption = useMemo(() => ({
    animation: !isLargeLineData,
    title: {
      text: 'Monthly Values',
      textStyle: {
        fontSize: 14
      }
    },
    tooltip: {
      trigger: 'axis'
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: sampledLineData.map(item => item.name),
      axisLabel: {
        rotate: isLargeLineData ? 45 : 0,
        fontSize: 10,
        interval: isLargeLineData ? 'auto' : 0
      }
    },
    yAxis: {
      type: 'value',
      axisLabel: {
        fontSize: 10
      }
    },
    series: [
      {
        name: 'Value',
        data: sampledLineData.map(item => item.value),
        type: 'line',
        smooth: true,
        symbolSize: isLargeLineData ? 4 : 8,
        sampling: isLargeLineData ? 'lttb' : undefined,
        lineStyle: {
          width: isLargeLineData ? 2 : 3
        },
        itemStyle: {
          color: '#8884d8'
        }
      }
    ]
  }), [sampledLineData, isLargeLineData]);

  // ECharts Pie Chart Option
  const pieChartOption = useMemo(() => ({
    animation: !isLargePieData,
    title: {
      text: 'Data Distribution',
      left: 'center',
      textStyle: {
        fontSize: 14
      }
    },
    tooltip: {
      trigger: 'item',
      formatter: '{a} <br/>{b}: {c} ({d}%)'
    },
    legend: {
      orient: 'horizontal',
      bottom: 'bottom',
      data: sampledPieData.map(item => item.name),
      show: !isLargePieData || sampledPieData.length <= 10,
      textStyle: {
        fontSize: 10
      },
      pageButtonItemGap: 5,
      pageButtonGap: 5,
      pageIconSize: 12,
      pageTextStyle: {
        fontSize: 10
      },
      type: isLargePieData ? 'scroll' : 'plain'
    },
    series: [
      {
        name: 'Data',
        type: 'pie',
        radius: ['40%', '70%'],
        avoidLabelOverlap: true,
        itemStyle: {
          borderRadius: isLargePieData ? 2 : 10, // Simpler borders for large datasets
          borderColor: '#fff',
          borderWidth: isLargePieData ? 1 : 2
        },
        label: {
          show: !isLargePieData,
          position: 'outside',
          fontSize: 10
        },
        emphasis: {
          label: {
            show: true,
            fontSize: isLargePieData ? 12 : 18,
            fontWeight: 'bold'
          },
          itemStyle: {
            shadowBlur: 10,
            shadowOffsetX: 0,
            shadowColor: 'rgba(0, 0, 0, 0.5)'
          }
        },
        labelLine: {
          show: !isLargePieData
        },
        data: sampledPieData.map((item, index) => ({
          value: item.value,
          name: item.name,
          itemStyle: {
            color: COLORS[index % COLORS.length]
          }
        }))
      }
    ]
  }), [sampledPieData, COLORS, isLargePieData]);

  // ECharts Bar Chart Option
  const barChartOption = useMemo(() => ({
    animation: !isLargeBarData,
    title: {
      text: 'Product Values',
      textStyle: {
        fontSize: 14
      }
    },
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      }
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: sampledBarData.map(item => item.name),
      axisLabel: {
        rotate: isLargeBarData ? 45 : 0,
        fontSize: 10,
        interval: isLargeBarData ? 'auto' : 0
      }
    },
    yAxis: {
      type: 'value',
      axisLabel: {
        fontSize: 10
      }
    },
    series: [
      {
        name: 'Value',
        data: sampledBarData.map(item => item.value),
        type: 'bar',
        showBackground: !isLargeBarData,
        backgroundStyle: {
          color: 'rgba(180, 180, 180, 0.2)'
        },
        barWidth: isLargeBarData ? 
          `${Math.max(40, 100 - sampledBarData.length)}%` : '60%',
        itemStyle: {
          color: '#82ca9d'
        }
      }
    ]
  }), [sampledBarData, isLargeBarData]);

  // ECharts Scatter Chart Option
  const scatterChartOption = useMemo(() => ({
    animation: false, // Disable animations completely
    title: {
      text: 'Scatter Distribution',
      textStyle: {
        fontSize: 14
      }
    },
    tooltip: {
      show: true,
      trigger: 'item',
      formatter: function(params) {
        return `X: ${params.data[0]}<br/>Y: ${params.data[1]}<br/>Size: ${params.data[2]}`;
      }
    },
    grid: {
      left: '5%',
      right: '5%',
      bottom: '5%',
      top: '15%',
      containLabel: true
    },
    xAxis: {
      type: 'value',
      min: 80,
      max: 200,
      axisLabel: {
        fontSize: 10
      },
      splitLine: {
        show: true,
        lineStyle: {
          type: 'dashed',
          color: '#ddd'
        }
      }
    },
    yAxis: {
      type: 'value',
      min: 0,
      max: 500,
      axisLabel: {
        fontSize: 10
      },
      splitLine: {
        show: true,
        lineStyle: {
          type: 'dashed',
          color: '#ddd'
        }
      }
    },
    series: [
      {
        name: 'Data Points',
        type: 'scatter',
        symbol: 'circle',
        symbolSize: function (data) {
          return Math.max(10, data[2] / 20);
        },
        // Format data directly rather than using complex mappings
        data: sampledScatterData.map(item => [item.x, item.y, item.z]),
        itemStyle: {
          color: '#8884d8', // Match the original color
          opacity: 1, // Full opacity
          borderColor: '#fff',
          borderWidth: 1
        },
        emphasis: {
          itemStyle: {
            borderColor: '#FFF',
            borderWidth: 2,
            shadowBlur: 5,
            shadowColor: 'rgba(0,0,0,0.3)'
          }
        },
        progressive: 0,
        large: false,
        largeThreshold: 5000
      }
    ]
  }), [sampledScatterData]);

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
              <ReactECharts 
                option={lineChartOption} 
                style={{ height: '100%', width: '100%' }} 
                notMerge={true}
                lazyUpdate={false}
                opts={{ renderer: 'canvas' }}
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
              <ReactECharts 
                option={pieChartOption} 
                style={{ height: '100%', width: '100%' }} 
                notMerge={true}
                lazyUpdate={false}
                opts={{ renderer: 'canvas' }}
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
              <ReactECharts 
                option={barChartOption} 
                style={{ height: '100%', width: '100%' }} 
                notMerge={true}
                lazyUpdate={false}
                opts={{ renderer: 'canvas' }}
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
              <ReactECharts 
                ref={scatterChartRef}
                option={scatterChartOption} 
                style={{ height: '100%', width: '100%' }} 
                notMerge={true}
                lazyUpdate={false}
                opts={{ renderer: 'canvas' }}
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

export default EChartsCharts;