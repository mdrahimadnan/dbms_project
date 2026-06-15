import React, { useEffect, useState } from "react";
import { orderService } from "../../services/api";
import Card from "../../components/common/Card";
import Button from "../../components/common/Button";
import Badge from "../../components/common/Badge";
import Modal from "../../components/common/Modal";
import { LoadingSpinner, TableSkeleton } from "../../components/common/Loading";
import {
  Search,
  ShoppingCart,
  FileText,
  Truck,
  CheckCircle,
  Calendar,
  DollarSign,
  ChevronRight,
} from "lucide-react";
import { toast } from "react-hot-toast";

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);

  // Search & Filter
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  // Details Modal
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const data = await orderService.getAll();
      setOrders(data);
    } catch (err) {
      toast.error("Failed to load orders: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleStatusChange = async (orderId, nextStatus) => {
    setUpdatingId(orderId);
    try {
      await orderService.updateStatus(orderId, nextStatus);
      toast.success(`Order ${orderId} updated to ${nextStatus}`, {
        style: {
          background: "#180f33",
          color: "#06b6d4",
        }
      });
      fetchOrders();
      
      // If selected order modal is open, sync its state
      if (selectedOrder && selectedOrder.id === orderId) {
        setSelectedOrder(prev => ({
          ...prev,
          status: nextStatus,
          timeline: [
            ...prev.timeline.filter(t => t.status !== nextStatus),
            { status: nextStatus, time: new Date().toISOString() }
          ]
        }));
      }
    } catch (err) {
      toast.error("Failed to update status: " + err.message);
    } finally {
      setUpdatingId(null);
    }
  };

  const handleOpenDetails = (order) => {
    setSelectedOrder(order);
    setDetailsOpen(true);
  };

  // Filter computations
  const filteredOrders = orders.filter((o) => {
    const matchesSearch =
      o.id.toLowerCase().includes(search.toLowerCase()) ||
      o.customerName.toLowerCase().includes(search.toLowerCase()) ||
      o.customerEmail.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter ? o.status === statusFilter : true;
    return matchesSearch && matchesStatus;
  });

  const orderStatuses = ["Pending", "Processing", "Shipped", "Delivered", "Cancelled"];

  return (
    <div className="space-y-6">
      {/* Header section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-display font-black text-2xl md:text-3xl text-white tracking-widest uppercase">
            Order Registry
          </h1>
          <p className="text-xs text-gray-400">
            Audit system transactions, adjust shipping statuses, and trace delivery logistics.
          </p>
        </div>
      </div>

      {/* Action panel */}
      <div className="glass-panel rounded-xl p-4 flex flex-col md:flex-row gap-4 border border-purple-500/10 justify-between items-center">
        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          {/* Search bar */}
          <div className="relative max-w-xs w-full">
            <input
              type="text"
              placeholder="Search ID or Customer..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-cyber-bg/50 border border-purple-500/20 text-white text-xs rounded-lg pl-9 pr-4 py-2 focus:border-purple-500/50"
            />
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          </div>

          {/* Status selector */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-cyber-bg/50 border border-purple-500/20 text-white text-xs rounded-lg px-3 py-2 focus:border-purple-500/50"
          >
            <option value="">All Statuses</option>
            {orderStatuses.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Orders Grid/Table Display */}
      {loading ? (
        <TableSkeleton rows={5} cols={6} />
      ) : filteredOrders.length === 0 ? (
        <div className="glass-panel rounded-xl p-10 text-center border border-purple-500/10">
          <ShoppingCart className="w-12 h-12 text-purple-500/40 mx-auto mb-3" />
          <h3 className="text-lg font-semibold text-white">No transactions found</h3>
          <p className="text-xs text-gray-400 mt-1">Ledger queries returned empty buffer parameters.</p>
        </div>
      ) : (
        <div className="glass-panel rounded-xl overflow-hidden border border-purple-500/10">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-white/5 bg-cyber-bg/50 font-display font-semibold tracking-wider text-purple-400 uppercase">
                  <th className="p-4">Transaction ID</th>
                  <th className="p-4">Customer Operative</th>
                  <th className="p-4">Items count</th>
                  <th className="p-4">Total Invoice</th>
                  <th className="p-4">Invoice Status</th>
                  <th className="p-4 text-right">Ledger Options</th>
                </tr>
              </thead>
              <tbody>
                {filteredOrders.map((o) => (
                  <tr
                    key={o.id}
                    className="border-b border-white/5 hover:bg-white/5 transition-colors font-medium text-gray-300"
                  >
                    <td className="p-4 font-mono font-bold text-white tracking-wider">{o.id}</td>
                    <td className="p-4">
                      <p className="font-semibold text-white">{o.customerName}</p>
                      <p className="text-[10px] text-gray-400 truncate mt-0.5">{o.customerEmail}</p>
                    </td>
                    <td className="p-4 text-center">{o.items.reduce((sum, i) => sum + i.quantity, 0)} units</td>
                    <td className="p-4 text-cyan-400 font-bold font-mono">${o.totalAmount.toFixed(2)}</td>
                    <td className="p-4">
                      {updatingId === o.id ? (
                        <div className="flex items-center space-x-1.5 text-xs text-cyan-400">
                          <svg className="animate-spin h-3.5 w-3.5" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                          </svg>
                          <span>Syncing...</span>
                        </div>
                      ) : (
                        <select
                          value={o.status}
                          disabled={updatingId === o.id}
                          onChange={(e) => handleStatusChange(o.id, e.target.value)}
                          className={`bg-cyber-bg border text-xs rounded-lg px-2 py-1 font-semibold focus:outline-none ${
                            o.status === "Pending" ? "border-yellow-500/30 text-yellow-400" :
                            o.status === "Processing" ? "border-blue-500/30 text-blue-400" :
                            o.status === "Shipped" ? "border-cyan-500/30 text-cyan-400" :
                            o.status === "Delivered" ? "border-emerald-500/30 text-emerald-400" :
                            "border-rose-500/30 text-rose-400"
                          }`}
                        >
                          {orderStatuses.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                      )}
                    </td>
                    <td className="p-4 text-right">
                      <Button variant="glass" size="sm" onClick={() => handleOpenDetails(o)} className="py-1 px-2.5">
                        Receipt
                        <ChevronRight className="w-3.5 h-3.5 ml-1" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Details receipt submodal */}
      <Modal isOpen={detailsOpen} onClose={() => setDetailsOpen(false)} title={`Invoice Terminal: ${selectedOrder?.id}`}>
        {selectedOrder && (
          <div className="space-y-6">
            {/* Meta tags bar */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 border-b border-white/5 pb-4">
              <div className="flex items-center space-x-2">
                <Calendar className="w-4 h-4 text-purple-400" />
                <div>
                  <span className="text-[10px] text-gray-400 block uppercase">Timestamp</span>
                  <span className="text-xs text-white font-mono">
                    {new Date(selectedOrder.createdAt).toLocaleDateString()}
                  </span>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <DollarSign className="w-4 h-4 text-cyan-400" />
                <div>
                  <span className="text-[10px] text-gray-400 block uppercase">Base Invoice</span>
                  <span className="text-xs text-cyan-400 font-bold font-mono">
                    ${selectedOrder.totalAmount.toFixed(2)}
                  </span>
                </div>
              </div>
              <div className="flex items-center space-x-2 col-span-2 sm:col-span-1">
                <Truck className="w-4 h-4 text-emerald-400" />
                <div>
                  <span className="text-[10px] text-gray-400 block uppercase">Logistics Status</span>
                  <Badge type="order" value={selectedOrder.status} />
                </div>
              </div>
            </div>

            {/* Product items lists */}
            <div className="space-y-3">
              <h4 className="font-display font-semibold text-xs tracking-wider text-purple-400 uppercase">
                Consigned Cargo
              </h4>
              <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
                {selectedOrder.items.map((item, idx) => (
                  <div
                    key={idx}
                    className="flex justify-between items-center p-3 rounded-lg border border-purple-500/10 bg-white/5 text-xs"
                  >
                    <div>
                      <span className="font-bold text-white block">{item.name}</span>
                      <span className="text-[10px] text-gray-400 font-mono mt-0.5 block">
                        Rate: ${item.price.toFixed(2)}
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="font-mono text-white block">Qty: x{item.quantity}</span>
                      <span className="font-bold text-cyan-400 font-mono">
                        ${(item.price * item.quantity).toFixed(2)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Animated shipment timeline trace */}
            <div className="space-y-4 pt-4 border-t border-white/5">
              <h4 className="font-display font-semibold text-xs tracking-wider text-purple-400 uppercase">
                Logistics timeline traces
              </h4>
              
              <div className="relative pl-6 space-y-4">
                {/* timeline line */}
                <div className="absolute left-2.5 top-2 bottom-2 w-0.5 bg-purple-500/10" />

                {orderStatuses.slice(0, 4).map((status, index) => {
                  const node = selectedOrder.timeline.find((t) => t.status === status);
                  const isDone = !!node;
                  const isCurrent = selectedOrder.status === status;

                  return (
                    <div key={status} className="flex items-center justify-between text-xs">
                      <div className="flex items-start space-x-3">
                        <div
                          className={`w-5 h-5 rounded-full border flex items-center justify-center relative z-10 shrink-0 ${
                            isCurrent
                              ? "bg-cyan-500 border-cyan-400 text-white shadow-neon-cyan animate-pulse"
                              : isDone
                              ? "bg-purple-600 border-purple-500 text-white"
                              : "bg-cyber-bg border-white/10 text-gray-500"
                          }`}
                        >
                          <CheckCircle className="w-3 h-3" />
                        </div>
                        <div>
                          <span
                            className={`font-semibold ${
                              isCurrent ? "text-cyan-400" : isDone ? "text-white" : "text-gray-500"
                            }`}
                          >
                            {status}
                          </span>
                          {node && (
                            <span className="text-[9px] text-gray-400 font-mono block mt-0.5">
                              Synced: {new Date(node.time).toLocaleTimeString()}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Footer settings */}
            <div className="flex justify-end space-x-3 pt-4 border-t border-white/5">
              <Button variant="glass" size="sm" onClick={() => setDetailsOpen(false)}>
                Close Invoice
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default Orders;
