import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Mail, Lock, User, Shield, CheckCircle, ArrowRight, Eye, EyeOff } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import Input from "../../components/common/Input";
import Button from "../../components/common/Button";
import { toast } from "react-hot-toast";

const Register = () => {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [role, setRole] = useState("USER"); // Default USER role
  const [loading, setLoading] = useState(false);

  // Password validation visual states
  const meetsLength = password.length >= 6;
  const hasNumber = /\d/.test(password);
  const matchesConfirm = password && password === confirmPassword;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name || !email || !password || !confirmPassword) {
      toast.error("Please fill in all parameter registers");
      return;
    }
    if (!meetsLength || !hasNumber) {
      toast.error("Password complexity requirements not satisfied");
      return;
    }
    if (!matchesConfirm) {
      toast.error("Security keys mismatch!");
      return;
    }

    setLoading(true);
    try {
      await register(name, email, password, role);
      toast.success("Security registration acknowledged! Terminating handshake...", {
        style: {
          background: "#180f33",
          color: "#10b981",
          border: "1px solid rgba(16, 185, 129, 0.2)",
        }
      });
      // Delay navigation slightly to let toast shine
      setTimeout(() => {
        navigate("/login");
      }, 1000);
    } catch (err) {
      toast.error(err.message || "Failed to record credentials in ledger", {
        style: {
          background: "#180f33",
          color: "#f43f5e",
          border: "1px solid rgba(244, 63, 94, 0.2)",
        }
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Input
        label="Operator Full Name"
        name="name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        icon={User}
        required
      />

      <Input
        label="Comm Link Email"
        name="email"
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        icon={Mail}
        required
      />

      <div className="relative mb-5">
        <label className="block text-xs font-semibold text-purple-400 mb-2 font-display uppercase tracking-wider pl-1">
          System Clearance Role
        </label>
        <div className="relative">
          <select
            value={role}
            onChange={(e) => setRole(e.target.value)}
            className="w-full bg-cyber-bg/85 border border-purple-500/20 text-white text-xs rounded-lg block p-3 pr-10 appearance-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500/20"
          >
            <option value="USER">USER (Customer Hub)</option>
            <option value="ADMIN">ADMIN (Central Terminal)</option>
          </select>
          <div className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none">
            <Shield className="w-4 h-4" />
          </div>
        </div>
      </div>

      <Input
        label="Set Passkey"
        name="password"
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        icon={Lock}
        required
      />

      <Input
        label="Verify Passkey"
        name="confirmPassword"
        type="password"
        value={confirmPassword}
        onChange={(e) => setConfirmPassword(e.target.value)}
        icon={Lock}
        required
      />

      {/* Password Indicators */}
      <div className="p-3.5 rounded-lg border border-purple-500/10 bg-cyber-bg/30 text-[10px] space-y-1.5 text-gray-400">
        <p className="font-semibold text-purple-400 font-display uppercase tracking-wider">Credential Matrix Guidelines</p>
        <div className="flex items-center space-x-2">
          <span className={`w-2 h-2 rounded-full ${meetsLength ? "bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]" : "bg-white/10"}`} />
          <span>At least 6 cycles/characters</span>
        </div>
        <div className="flex items-center space-x-2">
          <span className={`w-2 h-2 rounded-full ${hasNumber ? "bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]" : "bg-white/10"}`} />
          <span>Contains numerical vectors (0-9)</span>
        </div>
        <div className="flex items-center space-x-2">
          <span className={`w-2 h-2 rounded-full ${matchesConfirm ? "bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]" : "bg-white/10"}`} />
          <span>Verification keys aligned</span>
        </div>
      </div>

      {/* Action Button */}
      <Button
        type="submit"
        variant="cyan"
        loading={loading}
        className="w-full py-3 text-sm tracking-wider"
        icon={CheckCircle}
      >
        Initialize Encryption
      </Button>

      <div className="text-center text-xs text-gray-400 mt-6 pt-4 border-t border-white/5">
        Security operative already verified?{" "}
        <Link to="/login" className="text-purple-400 hover:text-purple-300 font-semibold inline-flex items-center">
          Open Login Terminal
          <ArrowRight className="w-3.5 h-3.5 ml-1 animate-pulse" />
        </Link>
      </div>
    </form>
  );
};

export default Register;
