import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  Package,
  ShoppingCart,
  Users,
  DollarSign,
  AlertTriangle,
  Clock,
  ArrowUpRight,
  TrendingUp,
  Activity,
  FileText,
} from "lucide-react";
import { analyticsService } from "../../services/api";
import Card from "../../components/common/Card";
import Button from "../../components/common/Button";
import { LoadingSpinner } from "../../components/common/Loading";
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { toast } from "react-hot-toast";

// Animated counter component
const AnimatedCounter = ({ value, prefix = "", duration = 1 }) => {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let start = 0;
    const end = parseFloat(value);
    if (isNaN(end)) return;
    if (end === 0) return;

    const totalMiliseconds = duration * 1000;
    const incrementTime = 30;
    const steps = totalMiliseconds / incrementTime;
    const stepValue = end / steps;

    const timer = setInterval(() => {
      start += stepValue;
      if (start >= end) {
        setCount(end);
        clearInterval(timer);
      } else {
        setCount(Math.floor(start));
      }
    }, incrementTime);

    return () => clearInterval(timer);
  }, [value, duration]);

  // Handle floats vs integers formatting
  const formattedCount = value % 1 === 0 ? count : count.toFixed(2);

  return (
    <span className="font-display font-black text-2xl md:text-3xl text-white tracking-wider">
      {prefix}
      {formattedCount.toLocaleString()}
    </span>
  );
};

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  // Mock revenue stream for quick summary chart
  const revenueChartData = [
    { name: "00:00", revenue: 400 },
    { name: "04:00", revenue: 800 },
    { name: "08:00", revenue: 1600 },
    { name: "12:00", revenue: 1400 },
    { name: "16:00", revenue: 2400 },
    { name: "20:00", revenue: 2900 },
    { name: "24:00", revenue: 3400 },
  ];

  useEffect(() => {
    const fetchDashboardStats = async () => {
      try {
        const data = await analyticsService.getStats();
        setStats(data);
      } catch (err) {
        toast.error("Failed to load metrics: " + err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboardStats();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[70vh]">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  const statCards = [
    {
      title: "Active Products",
      value: stats?.totalProducts || 0,
      icon: Package,
      glow: "purple",
      desc: "Items in system ledger",
      prefix: "",
    },
    {
      title: "Invoiced Revenue",
      value: stats?.revenue || 0,
      icon: DollarSign,
      glow: "cyan",
      desc: "+14.2% since yesterday",
      prefix: "$",
    },
    {
      title: "Completed Orders",
      value: stats?.totalOrders || 0,
      icon: ShoppingCart,
      glow: "green",
      desc: "Transactions handled",
      prefix: "",
    },
    {
      title: "Deploys / Users",
      value: stats?.totalUsers || 0,
      icon: Users,
      glow: "purple",
      desc: "Registered operatives",
      prefix: "",
    },
    {
      title: "Low Stock Triggers",
      value: stats?.lowStockProducts || 0,
      icon: AlertTriangle,
      glow: "rose",
      desc: "Require immediate refill",
      prefix: "",
      alert: (stats?.lowStockProducts || 0) > 0,
    },
    {
      title: "Pending Orders",
      value: stats?.pendingOrders || 0,
      icon: Clock,
      glow: "cyan",
      desc: "Awaiting auth clearance",
      prefix: "",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-display font-black text-2xl md:text-3xl text-white tracking-widest uppercase">
            AUDZ AI Dashboard
          </h1>
          <p className="text-xs text-gray-400">
            System uptime optimal. Mainframe synchronizing with Spring Boot backend network.
          </p>
        </div>
        <div className="flex items-center space-x-3">
          <Button variant="glass" size="sm" icon={FileText}>
            Export Log
          </Button>
          <Button variant="cyan" size="sm" icon={Activity}>
            Run Diagnostics
          </Button>
        </div>
      </div>

      {/* Stats Cards grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {statCards.map((card, i) => (
          <motion.div
            key={card.title}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
          >
            <Card
              title={card.title}
              glowColor={card.glow}
              interactive
              className={card.alert ? "border-rose-500/30" : ""}
            >
              <div className="flex items-center justify-between mt-2">
                <div className="flex flex-col">
                  <AnimatedCounter value={card.value} prefix={card.prefix} />
                  <span className="text-[10px] text-gray-400 mt-1 font-medium tracking-wide">
                    {card.desc}
                  </span>
                </div>
                <div className={`p-3.5 rounded-xl ${
                  card.glow === "cyan" ? "bg-cyan-500/10 text-cyan-400 shadow-neon-cyan" :
                  card.glow === "green" ? "bg-emerald-500/10 text-emerald-400 shadow-neon-green" :
                  card.glow === "rose" ? "bg-rose-500/10 text-rose-400 shadow-neon-pink" :
                  "bg-purple-500/10 text-purple-400 shadow-neon-purple"
                }`}>
                  <card.icon className="w-6 h-6" />
                </div>
              </div>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Dashboard Analytics & Activities Split grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Real-time Graph Card */}
        <div className="lg:col-span-2">
          <Card title="Signal Velocity (Revenue Stream)" glowColor="cyan" className="h-full flex flex-col">
            <div className="flex items-center space-x-2 text-xs text-cyan-400 mb-4 bg-cyan-500/5 px-2.5 py-1 rounded-md self-start font-semibold">
              <TrendingUp className="w-3.5 h-3.5" />
              <span>Network transactions flowing at 2.4 packets/sec</span>
            </div>
            
            <div className="flex-1 h-64 min-h-[250px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={revenueChartData}>
                  <defs>
                    <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#06b6d4" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="name" stroke="#6b7280" fontSize={10} tickLine={false} axisLine={false} />
                  <YAxis stroke="#6b7280" fontSize={10} tickLine={false} axisLine={false} />
                  <Tooltip
                    contentStyle={{
                      background: "rgba(10, 6, 30, 0.9)",
                      border: "1px solid rgba(6, 182, 212, 0.4)",
                      borderRadius: "10px",
                      color: "#fff",
                      fontSize: "11px"
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="revenue"
                    stroke="#06b6d4"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#colorRevenue)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </div>

        {/* Activity Feed log */}
        <div>
          <Card title="Activity Feed Ledger" glowColor="purple" className="h-full flex flex-col">
            <div className="flex-1 overflow-y-auto space-y-4 max-h-[300px] pr-1">
              {stats?.activities && stats.activities.length > 0 ? (
                stats.activities.map((act, i) => (
                  <div key={act.id} className="relative flex items-start space-x-3 text-xs">
                    {/* timeline line */}
                    {i !== stats.activities.length - 1 && (
                      <span className="absolute top-5 left-2.5 -ml-[1px] h-full w-[1px] bg-purple-500/10" />
                    )}
                    
                    <div className={`p-1 rounded-md shrink-0 ${
                      act.type === "STOCK_UPDATE" ? "bg-rose-500/10 text-rose-400" :
                      act.type === "ORDER_PLACED" ? "bg-cyan-500/10 text-cyan-400" :
                      "bg-purple-500/10 text-purple-400"
                    }`}>
                      <Activity className="w-3.5 h-3.5" />
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <p className="text-gray-300 leading-normal font-medium">{act.message}</p>
                      <span className="text-[9px] text-gray-500 font-mono block mt-1">
                        {new Date(act.time).toLocaleTimeString()}
                      </span>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-6 text-gray-500 text-xs">No records logs in buffer.</div>
              )}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
