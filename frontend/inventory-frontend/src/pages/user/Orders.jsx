import React, { useEffect, useState } from "react";
import { orderService } from "../../services/api";
import Card from "../../components/common/Card";
import Badge from "../../components/common/Badge";
import Button from "../../components/common/Button";
import { LoadingSpinner } from "../../components/common/Loading";
import { ShoppingBag, Eye, Calendar, DollarSign, ChevronRight, PackageCheck, Sparkles } from "lucide-react";
import Modal from "../../components/common/Modal";
import { toast } from "react-hot-toast";

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  // Detail Modal
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);

  const fetchUserOrders = async () => {
    setLoading(true);
    try {
      const data = await orderService.getAll();
      // Since it's user, let's filter if they have unique email, or just show all mock orders for testing purposes.
      // We will show all orders so it is easy to test placing an order and seeing it populate immediately!
      setOrders(data);
    } catch (err) {
      toast.error("Failed to load transactions history: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUserOrders();
  }, []);

  const handleOpenDetails = (o) => {
    setSelectedOrder(o);
    setDetailsOpen(true);
  };

  const orderStatuses = ["Pending", "Processing", "Shipped", "Delivered"];

  return (
    <div className="space-y-6">
      {/* Header section */}
      <div>
        <h1 className="font-display font-black text-2xl md:text-3xl text-white tracking-widest uppercase">
          Purchase History
        </h1>
        <p className="text-xs text-gray-400">
          Trace active shipments, review ledger invoice logs, and download verification tags.
        </p>
      </div>

      {loading ? (
        <div className="flex items-center justify-center min-h-[40vh]">
          <LoadingSpinner />
        </div>
      ) : orders.length === 0 ? (
        <div className="glass-panel rounded-xl p-12 text-center border border-purple-500/10 max-w-lg mx-auto">
          <ShoppingBag className="w-16 h-16 text-purple-500/40 mx-auto mb-4 animate-pulse" />
          <h3 className="text-lg font-semibold text-white">No purchases found</h3>
          <p className="text-xs text-gray-400 mt-1">Transaction registers contain empty values.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {orders.map((o) => (
            <Card
              key={o.id}
              glowColor={o.status === "Delivered" ? "green" : "purple"}
              headerActions={<Badge type="order" value={o.status} />}
              className="hover:border-purple-500/30"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 flex-1 text-xs">
                  <div>
                    <span className="text-[10px] text-gray-500 block uppercase tracking-wider font-display">
                      Order Token
                    </span>
                    <span className="font-bold text-white font-mono">{o.id}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-gray-500 block uppercase tracking-wider font-display">
                      Invoice Charge
                    </span>
                    <span className="font-bold text-cyan-400 font-mono">${o.totalAmount.toFixed(2)}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-gray-500 block uppercase tracking-wider font-display">
                      Timestamp
                    </span>
                    <span className="text-gray-300 font-mono">
                      {new Date(o.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-gray-500 block uppercase tracking-wider font-display">
                      Cargo Items
                    </span>
                    <span className="text-gray-300">
                      {o.items.reduce((sum, item) => sum + item.quantity, 0)} units
                    </span>
                  </div>
                </div>

                <div className="flex justify-end pt-2 sm:pt-0">
                  <Button variant="glass" size="sm" onClick={() => handleOpenDetails(o)}>
                    Trace Package
                    <ChevronRight className="w-4 h-4 ml-1" />
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Trace Details submodal */}
      <Modal isOpen={detailsOpen} onClose={() => setDetailsOpen(false)} title={`Ledger Trace: ${selectedOrder?.id}`}>
        {selectedOrder && (
          <div className="space-y-6">
            {/* Metadata tags */}
            <div className="grid grid-cols-3 gap-4 border-b border-white/5 pb-4 text-xs font-semibold">
              <div>
                <span className="text-[10px] text-gray-500 block uppercase font-display">Date</span>
                <span className="text-white font-mono">
                  {new Date(selectedOrder.createdAt).toLocaleDateString()}
                </span>
              </div>
              <div>
                <span className="text-[10px] text-gray-500 block uppercase font-display">Net Rate</span>
                <span className="text-cyan-400 font-mono">${selectedOrder.totalAmount.toFixed(2)}</span>
              </div>
              <div>
                <span className="text-[10px] text-gray-500 block uppercase font-display">Status</span>
                <Badge type="order" value={selectedOrder.status} />
              </div>
            </div>

            {/* Consigned items */}
            <div className="space-y-3">
              <h4 className="font-display font-semibold text-xs text-purple-400 uppercase tracking-widest pl-0.5">
                Cargo Specifications
              </h4>
              <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
                {selectedOrder.items.map((item, idx) => (
                  <div
                    key={idx}
                    className="flex justify-between items-center p-3 rounded-lg border border-purple-500/10 bg-white/5 text-xs font-semibold"
                  >
                    <div>
                      <span className="text-white block">{item.name}</span>
                      <span className="text-[10px] text-gray-400 font-mono mt-0.5 block">
                        Rate: ${item.price.toFixed(2)}
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="font-mono text-white block">Qty: x{item.quantity}</span>
                      <span className="text-cyan-400 font-mono">${(item.price * item.quantity).toFixed(2)}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Shipment timeline */}
            <div className="space-y-4 pt-4 border-t border-white/5">
              <h4 className="font-display font-semibold text-xs text-purple-400 uppercase tracking-widest pl-0.5">
                Shipment Vectors
              </h4>

              <div className="relative pl-6 space-y-4">
                <div className="absolute left-2.5 top-2 bottom-2 w-0.5 bg-purple-500/10" />

                {orderStatuses.map((status) => {
                  const node = selectedOrder.timeline.find((t) => t.status === status);
                  const isDone = !!node;
                  const isCurrent = selectedOrder.status === status;

                  return (
                    <div key={status} className="flex items-center justify-between text-xs font-medium">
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
                          <PackageCheck className="w-3 h-3" />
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

            {/* Footer controls */}
            <div className="flex justify-end space-x-3 pt-4 border-t border-white/5">
              <Button variant="glass" size="sm" onClick={() => setDetailsOpen(false)}>
                Close Trace
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default Orders;
