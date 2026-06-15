import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Mail, Lock, LogIn, ArrowRight } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import Input from "../../components/common/Input";
import Button from "../../components/common/Button";
import Modal from "../../components/common/Modal";
import { toast } from "react-hot-toast";

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);
  
  // Forgot password modal
  const [forgotOpen, setForgotOpen] = useState(false);
  const [forgotEmail, setForgotEmail] = useState("");
  const [forgotLoading, setForgotLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error("Please fill in all credentials");
      return;
    }

    setLoading(true);
    try {
      const user = await login(email, password, rememberMe);
      toast.success(`Welcome back, ${user.name}! Access Authorized.`, {
        style: {
          background: "#180f33",
          color: "#10b981",
          border: "1px solid rgba(16, 185, 129, 0.2)",
        }
      });
      
      if (user.role === "ADMIN") {
        navigate("/admin/dashboard");
      } else {
        navigate("/user/home");
      }
    } catch (err) {
      toast.error(err.message || "Failed to establish secure handshake", {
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

  const handleForgotSubmit = (e) => {
    e.preventDefault();
    if (!forgotEmail) return;
    setForgotLoading(true);
    setTimeout(() => {
      setForgotLoading(false);
      setForgotOpen(false);
      toast.success("Decryption key recovery packet dispatched to " + forgotEmail, {
        style: {
          background: "#180f33",
          color: "#06b6d4",
          border: "1px solid rgba(6, 182, 212, 0.2)",
        }
      });
      setForgotEmail("");
    }, 1500);
  };

  return (
    <>
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Secure Email ID"
          name="email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          icon={Mail}
          required
        />

        <Input
          label="Access Passkey"
          name="password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          icon={Lock}
          required
        />

        {/* Options */}
        <div className="flex items-center justify-between text-xs mb-3">
          <label className="flex items-center space-x-2 text-gray-300 hover:text-white cursor-pointer select-none">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="w-4 h-4 rounded border-purple-500/30 text-purple-600 bg-cyber-bg focus:ring-purple-500/50"
            />
            <span>Remember Identity</span>
          </label>
          <button
            type="button"
            onClick={() => setForgotOpen(true)}
            className="text-purple-400 hover:text-purple-300 transition-colors font-medium"
          >
            Forgot Passkey?
          </button>
        </div>

        {/* Action Button */}
        <Button
          type="submit"
          variant="primary"
          loading={loading}
          className="w-full py-3 text-sm tracking-wider"
          icon={LogIn}
        >
          Authenticate Identity
        </Button>

        {/* Helper info for testing */}
        <div className="p-3.5 rounded-lg border border-purple-500/10 bg-purple-500/5 text-[11px] text-purple-300 space-y-1">
          <p className="font-bold">Test Credentials Matrix:</p>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <span className="font-semibold text-white block">ADMIN Access:</span>
              <span>admin@inventory.com / admin</span>
            </div>
            <div>
              <span className="font-semibold text-white block">USER Access:</span>
              <span>user@inventory.com / user</span>
            </div>
          </div>
        </div>

        <div className="text-center text-xs text-gray-400 mt-6 pt-4 border-t border-white/5">
          New system operative?{" "}
          <Link to="/signup" className="text-cyan-400 hover:text-cyan-300 font-semibold inline-flex items-center">
            Register Operator Credentials
            <ArrowRight className="w-3.5 h-3.5 ml-1 animate-pulse" />
          </Link>
        </div>
      </form>

      {/* Forgot Password Modal */}
      <Modal
        isOpen={forgotOpen}
        onClose={() => setForgotOpen(false)}
        title="Decrypt Security Credentials"
        size="sm"
      >
        <form onSubmit={handleForgotSubmit} className="space-y-4">
          <p className="text-xs text-gray-400 leading-relaxed mb-4">
            Enter your registered operator email. The mainframe will route instructions to decrypt your credential blocks.
          </p>
          <Input
            label="Recovery Email ID"
            type="email"
            value={forgotEmail}
            onChange={(e) => setForgotEmail(e.target.value)}
            icon={Mail}
            required
          />
          <div className="flex justify-end space-x-3 pt-2">
            <Button variant="glass" size="sm" onClick={() => setForgotOpen(false)}>
              Abend
            </Button>
            <Button type="submit" variant="cyan" size="sm" loading={forgotLoading}>
              Dispatch Packet
            </Button>
          </div>
        </form>
      </Modal>
    </>
  );
};

export default Login;
