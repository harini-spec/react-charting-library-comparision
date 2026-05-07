import React, { useState, useEffect, useCallback } from 'react';
import { Select, Button, Space, Slider, Typography, Card, Spin, InputNumber, Switch, Row, Col } from 'antd';
import { ReloadOutlined } from '@ant-design/icons';

import "./App.css";

// Import the chart components
import RechartsCharts from './components/recharts';
import ChartJSCharts from './components/chartjs';
import NivoCanvasCharts from './components/nivocanvas';
import MuiCharts from './components/muicharts';
import AntdCharts from './components/antdcharts';
import VictoryCharts from './components/victory';
import EChartsCharts from './components/echarts';
import PlotlyCharts from './components/plotly';

const { Title, Text } = Typography;
const { Option } = Select;

const ChartPerformanceTester = () => {
  // State for test configuration
  const [dataSize, setDataSize] = useState(100);
  const [updateInterval, setUpdateInterval] = useState(1000); // ms
  const [isRealTimeUpdating, setIsRealTimeUpdating] = useState(false);
  const [selectedLibrary, setSelectedLibrary] = useState('nivocanvas');
  const [performanceResults, setPerformanceResults] = useState({});
  const [isLoading, setIsLoading] = useState(false);

  // State for chart data
  const [lineData, setLineData] = useState([]);
  const [barData, setBarData] = useState([]);
  const [pieData, setPieData] = useState([]);
  const [scatterData, setScatterData] = useState([]);
  const [COLORS] = useState(['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d']);

  // Function to generate random data
  const generateData = useCallback(() => {
    setIsLoading(true);
    
    // Measure generation time
    const startTime = performance.now();
    
    // Generate line data - time series
    const newLineData = [];
    for (let i = 0; i < dataSize; i++) {
      newLineData.push({
        name: `Point ${i}`,
        value: Math.random() * 1000
      });
    }
    setLineData(newLineData);
    
    // Generate bar data - categories
    const newBarData = [];
    // For bar charts, we'll limit to 50 bars max to keep it reasonable
    const barLimit = Math.min(dataSize, 50);
    for (let i = 0; i < barLimit; i++) {
      newBarData.push({
        name: `Category ${i}`,
        value: Math.random() * 1000
      });
    }
    setBarData(newBarData);
    
    // Generate pie data - keep pie data small to be meaningful
    const newPieData = [];
    // For pie, we'll limit to 10 slices max
    const pieLimit = Math.min(dataSize, 10);
    for (let i = 0; i < pieLimit; i++) {
      newPieData.push({
        name: `Segment ${i}`,
        value: Math.random() * 100 + 20
      });
    }
    setPieData(newPieData);
    
    // Generate scatter data
    const newScatterData = [];
    for (let i = 0; i < dataSize; i++) {
      newScatterData.push({
        x: 80 + Math.random() * 120,
        y: Math.random() * 500,
        z: Math.random() * 500
      });
    }
    setScatterData(newScatterData);

    const endTime = performance.now();

    // Update performance metrics
    setPerformanceResults(prev => ({
      ...prev,
      generationTime: endTime - startTime
    }));

    setIsLoading(false);
  }, [dataSize]);

  // Function to update a portion of the data randomly (simulate real-time updates)
  const updateData = useCallback(() => {
    if (!isRealTimeUpdating) return;
    
    const startTime = performance.now();
    
    // Update 10% of the data randomly
    const updateCount = Math.max(1, Math.floor(dataSize * 0.5));
    
    // Update line data
    setLineData(prevData => {
      const newData = [...prevData];
      for (let i = 0; i < updateCount; i++) {
        const idx = Math.floor(Math.random() * newData.length);
        newData[idx] = {
          ...newData[idx],
          value: Math.random() * 1000
        };
      }
      return newData;
    });
    
    // Update bar data
    setBarData(prevData => {
      const newData = [...prevData];
      for (let i = 0; i < Math.min(updateCount, newData.length); i++) {
        const idx = Math.floor(Math.random() * newData.length);
        newData[idx] = {
          ...newData[idx],
          value: Math.random() * 1000
        };
      }
      return newData;
    });
    
    // Update pie data
    setPieData(prevData => {
      const newData = [...prevData];
      for (let i = 0; i < Math.min(updateCount, newData.length); i++) {
        const idx = Math.floor(Math.random() * newData.length);
        newData[idx] = {
          ...newData[idx],
          value: Math.random() * 100 + 20
        };
      }
      return newData;
    });
    
    // Update scatter data
    setScatterData(prevData => {
      const newData = [...prevData];
      for (let i = 0; i < updateCount; i++) {
        const idx = Math.floor(Math.random() * newData.length);
        newData[idx] = {
          x: 80 + Math.random() * 120,
          y: Math.random() * 500,
          z: Math.random() * 500
        };
      }
      return newData;
    });
    
    const endTime = performance.now();
    
    // Update performance metrics
    setPerformanceResults(prev => ({
      ...prev,
      lastUpdateTime: endTime - startTime,
      updatesPerSecond: 1000 / updateInterval,
      totalUpdates: (prev.totalUpdates || 0) + 1
    }));
  }, [isRealTimeUpdating, dataSize, updateInterval]);

  // Initialize data on mount and when configuration changes
  useEffect(() => {
    generateData();
  }, [dataSize, generateData]);

  // Setup interval for real-time updates
  useEffect(() => {
    let interval;
    
    if (isRealTimeUpdating) {
      interval = setInterval(updateData, updateInterval);
    }
    
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isRealTimeUpdating, updateInterval, updateData]);

  // Measure render time
  const onChartRender = (libraryName, renderTime) => {
    setPerformanceResults(prev => ({
      ...prev,
      [libraryName + 'RenderTime']: renderTime
    }));
  };

  // Render the selected chart library
  const renderSelectedChart = () => {
    const props = {
      lineData,
      barData,
      pieData,
      scatterData,
      COLORS,
      onRender: (renderTime) => onChartRender(selectedLibrary, renderTime)
    };

    switch (selectedLibrary) {
      case 'nivocanvas':
        return <NivoCanvasCharts {...props} />;
      case 'mui':
        return <MuiCharts {...props} />;
      case 'antd':
        return <AntdCharts {...props} />;
      case 'victory':
        return <VictoryCharts {...props} />;
      case 'recharts':
        return <RechartsCharts {...props} />;
      case 'chartjs':
        return <ChartJSCharts {...props} />;
      case 'plotly':
        return <PlotlyCharts {...props} />;
      case 'echarts':
        return <EChartsCharts {...props} />;
      default:
        return <div>Select a chart library</div>;
    }
  };

  return (
    <div className="chart-performance-tester" style={{ padding: '20px' }}>
      <Title level={2}>Chart Library Performance Test</Title>
      <Text>Test how different chart libraries handle large datasets and real-time updates</Text>

      <Card style={{ marginTop: 20 }}>
        <Row gutter={24}>
          <Col span={12}>
            <Title level={4}>Configuration</Title>
            <Space direction="vertical" style={{ width: '100%' }}>
              <div style={{ marginBottom: 16 }}>
                <Text strong>Chart Library: </Text>
                <Select
                  value={selectedLibrary}
                  onChange={setSelectedLibrary}
                  style={{ width: 160 }}
                >
                  <Option value="nivocanvas">Nivo Canvas</Option>
                  <Option value="mui">MUI X</Option>
                  <Option value="antd">Ant Design</Option>
                  <Option value="victory">Victory</Option>
                  <Option value="recharts">Recharts</Option>
                  <Option value="chartjs">Chart.js</Option>
                  <Option value="plotly">Plotly</Option>
                  <Option value="echarts">ECharts</Option>
                </Select>
              </div>

                <>
                  <div style={{ marginBottom: 16 }}>
                    <Text strong>Data Size: </Text>
                    <InputNumber
                      min={10}
                      max={10000}
                      value={dataSize}
                      onChange={setDataSize}
                      disabled={isRealTimeUpdating}
                    />
                    <Text style={{ marginLeft: 10 }}>points</Text>
                  </div>

                  <div className='data-interval'>
                    <Text strong>Update Interval: </Text>
                    <Slider
                      min={100}
                      max={5000}
                      step={100}
                      value={updateInterval}
                      onChange={setUpdateInterval}
                      style={{ width: 200 }}
                      disabled={!isRealTimeUpdating}
                    />
                    <Text>{updateInterval}ms</Text>
                  </div>

                  <div style={{ marginBottom: 16 }}>
                    <Text strong>Real-Time Updates: </Text>
                    <Switch
                      checked={isRealTimeUpdating}
                      onChange={setIsRealTimeUpdating}
                    />
                  </div>

                  <Button
                    type="primary"
                    icon={<ReloadOutlined />}
                    onClick={generateData}
                    disabled={isRealTimeUpdating}
                  >
                    Regenerate Data
                  </Button>
                </>
            </Space>
          </Col>

          {/* Right Column - Performance Metrics */}
            <Col span={12}>
              <Title level={4}>Performance Metrics</Title>
              <Space direction="vertical" style={{ width: '100%' }}>
                <div style={{ marginBottom: 16 }}>
                  <Text strong>Data Generation Time: </Text>
                  <Text>{performanceResults.generationTime?.toFixed(2) || '-'} ms</Text>
                </div>

                <div style={{ marginBottom: 16 }}>
                  <Text strong>Chart Render Time: </Text>
                  <Text>{performanceResults[selectedLibrary + 'RenderTime']?.toFixed(2) || '-'} ms</Text>
                </div>

                {isRealTimeUpdating && (
                  <>
                    <div style={{ marginBottom: 16 }}>
                      <Text strong>Last Update Processing Time: </Text>
                      <Text>{performanceResults.lastUpdateTime?.toFixed(2) || '-'} ms</Text>
                    </div>

                    <div style={{ marginBottom: 16 }}>
                      <Text strong>Updates Per Second: </Text>
                      <Text>{performanceResults.updatesPerSecond?.toFixed(2) || '-'}</Text>
                    </div>

                    <div style={{ marginBottom: 16 }}>
                      <Text strong>Total Updates: </Text>
                      <Text>{performanceResults.totalUpdates || 0}</Text>
                    </div>
                  </>
                )}
              </Space>
            </Col>
        </Row>
      </Card>

      <Card style={{ marginTop: 20, height: 1000 }}>
        {isLoading ? (
          <div style={{ height: 760, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
            <Spin size="large" tip="Generating data..." />
          </div>
        ) : (
          <div style={{ height: 1000, overflow: 'hidden' }}>
            {renderSelectedChart()}
          </div>
        )}
      </Card>
    </div>
  );
};

export default ChartPerformanceTester;