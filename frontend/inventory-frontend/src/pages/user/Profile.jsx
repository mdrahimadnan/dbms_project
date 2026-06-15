import React, { useState } from "react";
import { useAuth } from "../../context/AuthContext";
import Card from "../../components/common/Card";
import Input from "../../components/common/Input";
import Button from "../../components/common/Button";
import { User, Shield, KeyRound, Sparkles, MapPin } from "lucide-react";
import { toast } from "react-hot-toast";

const Profile = () => {
  const { user, updateProfile } = useAuth();

  const [name, setName] = useState(user?.name || "AUDZ Operative");
  const [email, setEmail] = useState(user?.email || "user@inventory.com");
  const [address, setAddress] = useState("Sector 7G, Cyber-Dome Grid, Bangalore");
  const [loading, setLoading] = useState(false);

  // Password reset states
  const [oldPass, setOldPass] = useState("");
  const [newPass, setNewPass] = useState("");
  const [passLoading, setPassLoading] = useState(false);

  const handleSaveProfile = (e) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      updateProfile({ name, email });
      setLoading(false);
      toast.success("Profile vectors aligned successfully", {
        style: {
          background: "#180f33",
          color: "#10b981",
        }
      });
    }, 1200);
  };

  const handlePasswordReset = (e) => {
    e.preventDefault();
    if (!oldPass || !newPass) {
      toast.error("Complete passkey credentials fields");
      return;
    }
    setPassLoading(true);
    setTimeout(() => {
      setPassLoading(false);
      setOldPass("");
      setNewPass("");
      toast.success("Passkey hash updated! Ledger updated.", {
        style: {
          background: "#180f33",
          color: "#10b981",
        }
      });
    }, 1500);
  };

  return (
    <div className="space-y-6">
      {/* Header section */}
      <div>
        <h1 className="font-display font-black text-2xl md:text-3xl text-white tracking-widest uppercase">
          Operator Console
        </h1>
        <p className="text-xs text-gray-400">
          Monitor your network node status, adjust verification parameters, and update crypto passkeys.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Profile Card */}
        <Card title="Acquisition Profile" glowColor="cyan">
          <form onSubmit={handleSaveProfile} className="space-y-4 mt-2">
            <Input
              label="Operator Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              icon={User}
              required
            />
            <Input
              label="Secure Email ID"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <Input
              label="Consignee Physical Address"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              icon={MapPin}
              required
            />

            <div className="flex justify-end pt-2">
              <Button type="submit" variant="cyan" size="sm" loading={loading}>
                Align Profile
              </Button>
            </div>
          </form>
        </Card>

        {/* Security / Password Card */}
        <Card title="Rotate Cryptographic Passkey" glowColor="purple">
          <form onSubmit={handlePasswordReset} className="space-y-4 mt-2">
            <Input
              label="Active Passkey"
              type="password"
              value={oldPass}
              onChange={(e) => setOldPass(e.target.value)}
              required
            />
            <Input
              label="New Passkey"
              type="password"
              value={newPass}
              onChange={(e) => setNewPass(e.target.value)}
              icon={KeyRound}
              required
            />

            <div className="flex justify-end pt-2">
              <Button type="submit" variant="primary" size="sm" loading={passLoading}>
                Deploy Passkey
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
};

export default Profile;
