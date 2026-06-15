import React, { useEffect, useState } from "react";
import { userService } from "../../services/api";
import Card from "../../components/common/Card";
import Badge from "../../components/common/Badge";
import Button from "../../components/common/Button";
import { LoadingSpinner } from "../../components/common/Loading";
import { Search, UserCheck, ShieldAlert, UserX, Shield } from "lucide-react";
import { toast } from "react-hot-toast";

const Users = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  
  // Search state
  const [search, setSearch] = useState("");

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const data = await userService.getAll();
      setUsers(data);
    } catch (err) {
      toast.error("Failed to fetch user index: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleToggleDeactivate = async (userId, name, currentStatus) => {
    setUpdatingId(userId);
    try {
      await userService.toggleStatus(userId, currentStatus);
      const nextState = currentStatus === "ACTIVE" ? "deactivated" : "re-activated";
      toast.success(`Account clearance for ${name} ${nextState}.`, {
        style: {
          background: "#180f33",
          color: currentStatus === "ACTIVE" ? "#f43f5e" : "#10b981",
        }
      });
      fetchUsers();
    } catch (err) {
      toast.error("Failed to alter user clearance: " + err.message);
    } finally {
      setUpdatingId(null);
    }
  };

  const filteredUsers = users.filter((u) => {
    return (
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase())
    );
  });

  return (
    <div className="space-y-6">
      {/* Header section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-display font-black text-2xl md:text-3xl text-white tracking-widest uppercase">
            User Operations
          </h1>
          <p className="text-xs text-gray-400">
            Audit registered system accounts, review security roles, and suspend/re-authorize clearance.
          </p>
        </div>
      </div>

      {/* Filter bar */}
      <div className="glass-panel rounded-xl p-4 flex flex-col md:flex-row justify-between items-center gap-4 border border-purple-500/10">
        <div className="relative max-w-xs w-full">
          <input
            type="text"
            placeholder="Search operator name/email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-cyber-bg/50 border border-purple-500/20 text-white text-xs rounded-lg pl-9 pr-4 py-2 focus:border-purple-500/50"
          />
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center min-h-[40vh]">
          <LoadingSpinner />
        </div>
      ) : filteredUsers.length === 0 ? (
        <div className="glass-panel rounded-xl p-10 text-center border border-purple-500/10">
          <UserX className="w-12 h-12 text-purple-500/40 mx-auto mb-3" />
          <h3 className="text-lg font-semibold text-white">No operators registered</h3>
          <p className="text-xs text-gray-400 mt-1">Queries for this search parameter returned empty.</p>
        </div>
      ) : (
        /* Users Grid */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredUsers.map((u) => (
            <Card
              key={u.id}
              glowColor={u.role === "ADMIN" ? "purple" : "cyan"}
              className="flex flex-col justify-between h-full relative"
              headerActions={
                <div className="flex items-center space-x-2">
                  <Badge type="role" value={u.role} />
                  
                  {/* Connection Signal Dot */}
                  <span
                    className={`w-2.5 h-2.5 rounded-full ${
                      u.isOnline
                        ? "bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.7)]"
                        : "bg-gray-600"
                    }`}
                    title={u.isOnline ? "Online Node Signal" : "Offline / Sleeping"}
                  />
                </div>
              }
            >
              {/* Profile Card details */}
              <div className="flex items-center space-x-4 mb-4 mt-2">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500 to-cyan-500 p-0.5 shadow-md">
                  <div className="w-full h-full rounded-xl bg-cyber-bg flex items-center justify-center font-display font-bold text-white text-base">
                    {u.name.substring(0, 2).toUpperCase()}
                  </div>
                </div>
                
                <div className="flex-1 min-w-0">
                  <h4 className="text-sm font-semibold text-white truncate">{u.name}</h4>
                  <span className="text-[10px] text-gray-400 truncate block mt-0.5">{u.email}</span>
                </div>
              </div>

              {/* Suspended alert info */}
              {u.status === "DISABLED" && (
                <div className="mb-4 flex items-center space-x-2 text-[10px] font-semibold text-rose-400 bg-rose-500/10 p-2 rounded-lg border border-rose-500/20">
                  <ShieldAlert className="w-4 h-4" />
                  <span>Clearence Suspended: Terminated Session</span>
                </div>
              )}

              {/* Status toggles at bottom */}
              <div className="flex items-center justify-between border-t border-white/5 pt-4 mt-auto">
                <span className="text-[10px] text-gray-400 font-mono">
                  ID Token: {u.id.substring(0, 10)}
                </span>
                
                {updatingId === u.id ? (
                  <div className="flex items-center space-x-1.5 text-xs text-purple-400 font-bold uppercase tracking-wider">
                    <svg className="animate-spin h-4 w-4 text-purple-500" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                    <span>Syncing...</span>
                  </div>
                ) : (
                  <Button
                    onClick={() => handleToggleDeactivate(u.id, u.name, u.status)}
                    disabled={updatingId === u.id}
                    variant={u.status === "ACTIVE" ? "red" : "green"}
                    size="sm"
                    className="py-1 px-3 text-xs tracking-wider"
                  >
                    {u.status === "ACTIVE" ? "Revoke Access" : "Grant Access"}
                  </Button>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default Users;
