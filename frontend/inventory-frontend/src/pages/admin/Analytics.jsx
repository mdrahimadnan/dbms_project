import React, { useState } from "react";
import Card from "../../components/common/Card";
import Button from "../../components/common/Button";
import { Download, FileSpreadsheet, FileJson, Sparkles } from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  ComposedChart,
  Legend,
} from "recharts";
import { toast } from "react-hot-toast";

const Analytics = () => {
  const [downloading, setDownloading] = useState(false);
  const [downloadFormat, setDownloadFormat] = useState("");

  // Simulated Analytics Datasets
  const revenueData = [
    { name: "Jan", revenue: 4000, costs: 2400 },
    { name: "Feb", revenue: 3000, costs: 1398 },
    { name: "Mar", revenue: 9800, costs: 2000 },
    { name: "Apr", revenue: 2780, costs: 3908 },
    { name: "May", revenue: 1890, costs: 4800 },
    { name: "Jun", revenue: 2390, costs: 3800 },
    { name: "Jul", revenue: 3490, costs: 4300 },
  ];

  const ordersData = [
    { name: "Week 1", orders: 24 },
    { name: "Week 2", orders: 38 },
    { name: "Week 3", orders: 15 },
    { name: "Week 4", orders: 49 },
  ];

  const categoryData = [
    { name: "Processors", value: 400, color: "#a855f7" },
    { name: "Wearables", value: 300, color: "#06b6d4" },
    { name: "Robotics", value: 200, color: "#ec4899" },
    { name: "Input Devices", value: 278, color: "#10b981" },
    { name: "Tablets", value: 189, color: "#f59e0b" },
  ];

  const stockVelocityData = [
    { name: "Day 1", stock: 100, sales: 5 },
    { name: "Day 5", stock: 85, sales: 15 },
    { name: "Day 10", stock: 60, sales: 25 },
    { name: "Day 15", stock: 45, sales: 15 },
    { name: "Day 20", stock: 12, sales: 33 },
    { name: "Day 25", stock: 35, sales: 8 }, // Restocked
  ];

  const handleDownload = (format) => {
    setDownloading(true);
    setDownloadFormat(format);
    
    // Simulate compilation of files
    setTimeout(() => {
      setDownloading(false);
      setDownloadFormat("");
      toast.success(`Encrypted Ledger Report compile-completed in .${format.toUpperCase()}!`, {
        style: {
          background: "#180f33",
          color: "#10b981",
          border: "1px solid rgba(16, 185, 129, 0.2)",
        }
      });
    }, 2000);
  };

  return (
    <div className="space-y-6">
      {/* Header section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-display font-black text-2xl md:text-3xl text-white tracking-widest uppercase">
            Data Vis & Analytics
          </h1>
          <p className="text-xs text-gray-400">
            Audit computational resource utilization, revenue accumulation vectors, and stock depletion rates.
          </p>
        </div>
      </div>

      {/* Reports compile section */}
      <Card title="Compile PDF & CSV Reports" glowColor="cyan">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <p className="text-xs text-gray-400 max-w-xl leading-relaxed">
            Download high-fidelity spreadsheet registers containing complete product nodes, transaction history sheets, and stock velocity indexes.
          </p>
          
          <div className="flex items-center space-x-3 shrink-0">
            <Button
              variant="glass"
              size="sm"
              loading={downloading && downloadFormat === "csv"}
              onClick={() => handleDownload("csv")}
              icon={FileSpreadsheet}
            >
              CSV Sheet
            </Button>
            
            <Button
              variant="cyan"
              size="sm"
              loading={downloading && downloadFormat === "json"}
              onClick={() => handleDownload("json")}
              icon={FileJson}
            >
              JSON Buffer
            </Button>
          </div>
        </div>
      </Card>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Revenue Area Chart */}
        <Card title="Revenue Stream & Operational Expenditures" glowColor="purple">
          <div className="h-72 w-full mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={revenueData}>
                <defs>
                  <linearGradient id="purpleGlow" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#a855f7" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#a855f7" stopOpacity={0.0} />
                  </linearGradient>
                  <linearGradient id="cyanGlow" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#06b6d4" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="name" stroke="#6b7280" fontSize={10} tickLine={false} />
                <YAxis stroke="#6b7280" fontSize={10} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    background: "rgba(10, 6, 30, 0.9)",
                    border: "1px solid rgba(123, 97, 255, 0.2)",
                    borderRadius: "8px",
                  }}
                />
                <Legend verticalAlign="top" height={36} iconType="circle" />
                <Area
                  type="monotone"
                  name="Invoiced Revenue"
                  dataKey="revenue"
                  stroke="#a855f7"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#purpleGlow)"
                />
                <Area
                  type="monotone"
                  name="Operating Cost"
                  dataKey="costs"
                  stroke="#06b6d4"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#cyanGlow)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Monthly Orders Bar Chart */}
        <Card title="Weekly Transaction Frequency" glowColor="cyan">
          <div className="h-72 w-full mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={ordersData}>
                <XAxis dataKey="name" stroke="#6b7280" fontSize={10} tickLine={false} />
                <YAxis stroke="#6b7280" fontSize={10} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    background: "rgba(10, 6, 30, 0.9)",
                    border: "1px solid rgba(6, 182, 212, 0.2)",
                    borderRadius: "8px",
                  }}
                />
                <Bar dataKey="orders" name="Orders Executed" fill="#06b6d4" radius={[4, 4, 0, 0]}>
                  {ordersData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={index % 2 === 0 ? "#06b6d4" : "#7b61ff"} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Category Distribution Pie Chart */}
        <Card title="Inventory Valuation Shares by Sector" glowColor="green">
          <div className="h-72 w-full mt-4 flex flex-col md:flex-row items-center justify-around gap-4">
            <div className="h-full w-full md:w-1/2">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Tooltip
                    contentStyle={{
                      background: "rgba(10, 6, 30, 0.9)",
                      border: "1px solid rgba(16, 185, 129, 0.2)",
                      borderRadius: "8px",
                    }}
                  />
                  <Pie
                    data={categoryData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {categoryData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            </div>
            
            {/* Custom Legends list */}
            <div className="space-y-2 text-xs w-full md:w-1/2">
              {categoryData.map((cat) => (
                <div key={cat.name} className="flex items-center justify-between p-2 rounded-lg border border-white/5 bg-white/5">
                  <div className="flex items-center space-x-2">
                    <span className="w-3 h-3 rounded-full" style={{ backgroundColor: cat.color }} />
                    <span className="text-gray-300 font-semibold">{cat.name}</span>
                  </div>
                  <span className="font-mono text-white font-bold">{cat.value} Units</span>
                </div>
              ))}
            </div>
          </div>
        </Card>

        {/* Stock Depletion Composed Chart */}
        <Card title="Depletion Velocity vs. Refills" glowColor="purple">
          <div className="h-72 w-full mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={stockVelocityData}>
                <XAxis dataKey="name" stroke="#6b7280" fontSize={10} />
                <YAxis stroke="#6b7280" fontSize={10} />
                <Tooltip
                  contentStyle={{
                    background: "rgba(10, 6, 30, 0.9)",
                    border: "1px solid rgba(123, 97, 255, 0.2)",
                    borderRadius: "8px",
                  }}
                />
                <Legend />
                <Bar dataKey="sales" name="Sales Triggers" fill="#ec4899" radius={[4, 4, 0, 0]} />
                <Line type="monotone" name="Stock Remaining" dataKey="stock" stroke="#a855f7" strokeWidth={3} dot={{ stroke: "#a855f7", strokeWidth: 2, r: 4 }} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default Analytics;
