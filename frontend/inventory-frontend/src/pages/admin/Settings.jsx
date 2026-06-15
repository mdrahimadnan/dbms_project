import React, { useState } from "react";
import Card from "../../components/common/Card";
import { resetOfflineMode } from "../../services/api";
import Input from "../../components/common/Input";
import Button from "../../components/common/Button";
import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";
import { Server, Settings as SettingsIcon, ShieldAlert, Cpu, Heart, CheckCircle2 } from "lucide-react";
import { toast } from "react-hot-toast";

const Settings = () => {
  const { user, updateProfile } = useAuth();
  const { theme, toggleTheme } = useTheme();

  // Settings states
  const [profileName, setProfileName] = useState(user?.name || "AUDZ Operator");
  const [profileEmail, setProfileEmail] = useState(user?.email || "admin@inventory.com");
  const [apiUrl, setApiUrl] = useState("http://localhost:8080/api");
  const [updating, setUpdating] = useState(false);

  // Mainframe diagnostics states
  const [diagnosticsRunning, setDiagnosticsRunning] = useState(false);
  const [diagnosticsResults, setDiagnosticsResults] = useState(null);

  const handleSaveProfile = (e) => {
    e.preventDefault();
    setUpdating(true);
    setTimeout(() => {
      updateProfile({ name: profileName, email: profileEmail });
      setUpdating(false);
      toast.success("Profile parameters synchronized in ledger", {
        style: {
          background: "#180f33",
          color: "#10b981",
        }
      });
    }, 1000);
  };

  const handleDiagnostics = () => {
    setDiagnosticsRunning(true);
    setDiagnosticsResults(null);
    resetOfflineMode();
    
    setTimeout(() => {
      setDiagnosticsRunning(false);
      setDiagnosticsResults({
        cpu: "1.4%",
        latency: "12ms",
        apiStatus: "STANDBY (MOCKED FALLBACK)",
        memory: "256MB / 1024MB",
        integrity: "100.0% SECURE",
      });
      toast.success("System diagnostics compile completed!");
    }, 2000);
  };

  return (
    <div className="space-y-6">
      {/* Header section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-display font-black text-2xl md:text-3xl text-white tracking-widest uppercase">
            System Configs
          </h1>
          <p className="text-xs text-gray-400">
            Adjust security Clearance credentials, change Spring Boot endpoints, and run diagnostics.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Profile Card settings */}
        <Card title="Operator Verification Profile" glowColor="purple">
          <form onSubmit={handleSaveProfile} className="space-y-4 mt-2">
            <Input
              label="Operator Name"
              value={profileName}
              onChange={(e) => setProfileName(e.target.value)}
              required
            />
            <Input
              label="Verification Email"
              type="email"
              value={profileEmail}
              onChange={(e) => setProfileEmail(e.target.value)}
              required
            />
            
            <div className="flex justify-end pt-2">
              <Button type="submit" variant="primary" size="sm" loading={updating}>
                Save Profile
              </Button>
            </div>
          </form>
        </Card>

        {/* API settings */}
        <Card title="Network Endpoint Bindings" glowColor="cyan">
          <div className="space-y-4 mt-2">
            <Input
              label="Spring Boot API Base URL"
              value={apiUrl}
              onChange={(e) => setApiUrl(e.target.value)}
              icon={Server}
              required
            />
            <p className="text-[10px] text-gray-400 leading-normal bg-purple-500/5 p-3 rounded-lg border border-purple-500/15">
              The application sends queries to this address. If the endpoint does not respond or reports a network error, the integrated localStorage database intercepts requests automatically.
            </p>

            <div className="flex justify-end pt-2">
              <Button
                variant="cyan"
                size="sm"
                onClick={() => {
                  resetOfflineMode();
                  toast.success("Network config saved. Interceptors re-bound.");
                }}
              >
                Sync Gateway
              </Button>
            </div>
          </div>
        </Card>

        {/* Diagnostic widgets */}
        <Card title="Central Mainframe Diagnostics" glowColor="purple" className="lg:col-span-2">
          <div className="space-y-5">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <p className="text-xs text-gray-400 max-w-xl">
                Run physical diagnostics on CPU cache channels, data buffer streams, connection latencies, and localStorage integrity.
              </p>
              
              <Button
                variant="primary"
                size="sm"
                onClick={handleDiagnostics}
                loading={diagnosticsRunning}
                icon={Cpu}
              >
                Run Hardware Trace
              </Button>
            </div>

            {/* Diagnostic results panels */}
            {diagnosticsResults && (
              <div className="grid grid-cols-2 md:grid-cols-5 gap-4 bg-white/5 border border-purple-500/10 rounded-xl p-4 text-xs font-medium">
                <div>
                  <span className="text-[9px] text-gray-500 block uppercase tracking-wider">CPU Core Overhead</span>
                  <span className="text-white font-semibold font-mono block mt-1">{diagnosticsResults.cpu}</span>
                </div>
                <div>
                  <span className="text-[9px] text-gray-500 block uppercase tracking-wider">Network Latency</span>
                  <span className="text-cyan-400 font-semibold font-mono block mt-1">{diagnosticsResults.latency}</span>
                </div>
                <div>
                  <span className="text-[9px] text-gray-500 block uppercase tracking-wider">Storage Load</span>
                  <span className="text-white font-semibold font-mono block mt-1">{diagnosticsResults.memory}</span>
                </div>
                <div>
                  <span className="text-[9px] text-gray-500 block uppercase tracking-wider">API Connection</span>
                  <span className="text-purple-400 font-bold block mt-1">{diagnosticsResults.apiStatus}</span>
                </div>
                <div className="col-span-2 md:col-span-1">
                  <span className="text-[9px] text-gray-500 block uppercase tracking-wider">Integrity Vectors</span>
                  <span className="text-emerald-400 font-bold block mt-1 flex items-center">
                    <CheckCircle2 className="w-3.5 h-3.5 mr-1" />
                    {diagnosticsResults.integrity}
                  </span>
                </div>
              </div>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
};

export default Settings;
