import React, { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Plus,
  Search,
  LayoutGrid,
  List,
  Edit,
  Trash2,
  SlidersHorizontal,
  ChevronDown,
  ArrowUpDown,
  AlertOctagon,
} from "lucide-react";
import { productService } from "../../services/api";
import Card from "../../components/common/Card";
import Button from "../../components/common/Button";
import Badge from "../../components/common/Badge";
import Modal from "../../components/common/Modal";
import ProductModal from "../../components/admin/ProductModal";
import { LoadingSpinner, TableSkeleton } from "../../components/common/Loading";
import { toast } from "react-hot-toast";

const Products = () => {
  const [searchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  // Layout preference: grid vs table
  const [viewMode, setViewMode] = useState("grid"); // grid, table

  // Modals state
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);

  // Filtering states
  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [selectedStockStatus, setSelectedStockStatus] = useState(""); // all, low, out, healthy
  const [sortBy, setSortBy] = useState("name"); // name, price, stock
  const [sortOrder, setSortOrder] = useState("asc"); // asc, desc

  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const data = await productService.getAll();
      setProducts(data);
    } catch (err) {
      toast.error("Failed to load products: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  // Synchronize query params if any
  useEffect(() => {
    const q = searchParams.get("search");
    if (q) setSearch(q);
  }, [searchParams]);

  // Handle adding or editing a product
  const handleSaveProduct = async (formData) => {
    try {
      if (selectedProduct) {
        // Update product
        await productService.update(selectedProduct.id, formData);
        toast.success(`Product ${formData.name} updated!`);
      } else {
        // Create product
        await productService.create(formData);
        toast.success(`Product ${formData.name} deployed successfully!`);
      }
      setIsFormOpen(false);
      setSelectedProduct(null);
      fetchProducts();
    } catch (err) {
      toast.error("Failed to compile product data: " + err.message);
    }
  };

  // Handle deleting a product
  const handleDeleteProduct = async () => {
    if (!selectedProduct) return;
    try {
      await productService.delete(selectedProduct.id);
      toast.success("Product deletion authorized.");
      setIsDeleteOpen(false);
      setSelectedProduct(null);
      fetchProducts();
    } catch (err) {
      toast.error("Failed to delete product: " + err.message);
    }
  };

  const handleEditClick = (product) => {
    setSelectedProduct(product);
    setIsFormOpen(true);
  };

  const handleDeleteClick = (product) => {
    setSelectedProduct(product);
    setIsDeleteOpen(true);
  };

  const handleAddClick = () => {
    setSelectedProduct(null);
    setIsFormOpen(true);
  };

  // Toggle sorting column
  const handleSort = (column) => {
    if (sortBy === column) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortBy(column);
      setSortOrder("asc");
    }
  };

  // Categories list extraction
  const categories = ["Processors", "Wearables", "Robotics", "Input Devices", "Tablets", "Monitors"];

  // Filtered and Sorted Products computation
  const filteredProducts = products
    .filter((p) => {
      const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase()) || 
                            p.description.toLowerCase().includes(search.toLowerCase());
      const matchesCategory = selectedCategory ? p.category === selectedCategory : true;
      
      let matchesStock = true;
      if (selectedStockStatus === "out") matchesStock = p.stock === 0;
      else if (selectedStockStatus === "low") matchesStock = p.stock > 0 && p.stock < 10;
      else if (selectedStockStatus === "healthy") matchesStock = p.stock >= 30;
      
      return matchesSearch && matchesCategory && matchesStock;
    })
    .sort((a, b) => {
      let comparison = 0;
      if (sortBy === "price") {
        comparison = a.price - b.price;
      } else if (sortBy === "stock") {
        comparison = a.stock - b.stock;
      } else {
        comparison = a.name.localeCompare(b.name);
      }
      return sortOrder === "asc" ? comparison : -comparison;
    });

  // Pagination slicing
  const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);
  const currentProducts = filteredProducts.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  return (
    <div className="space-y-6">
      {/* Header section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-display font-black text-2xl md:text-3xl text-white tracking-widest uppercase">
            Product Management
          </h1>
          <p className="text-xs text-gray-400">
            Configure system products, adjust base prices, and monitor stock volumes.
          </p>
        </div>
        <Button variant="primary" size="sm" onClick={handleAddClick} icon={Plus}>
          Add Product Node
        </Button>
      </div>

      {/* Filter and configuration bar */}
      <div className="glass-panel rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 border border-purple-500/10">
        <div className="flex flex-wrap items-center gap-3 flex-1">
          {/* Search bar */}
          <div className="relative max-w-xs w-full">
            <input
              type="text"
              placeholder="Search product matrix..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full bg-cyber-bg/50 border border-purple-500/20 text-white text-xs rounded-lg pl-9 pr-4 py-2 focus:border-purple-500/50"
            />
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          </div>

          {/* Category Dropdown */}
          <select
            value={selectedCategory}
            onChange={(e) => {
              setSelectedCategory(e.target.value);
              setCurrentPage(1);
            }}
            className="bg-cyber-bg/50 border border-purple-500/20 text-white text-xs rounded-lg px-3 py-2 focus:border-purple-500/50"
          >
            <option value="">All Sectors</option>
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          {/* Stock Health status */}
          <select
            value={selectedStockStatus}
            onChange={(e) => {
              setSelectedStockStatus(e.target.value);
              setCurrentPage(1);
            }}
            className="bg-cyber-bg/50 border border-purple-500/20 text-white text-xs rounded-lg px-3 py-2 focus:border-purple-500/50"
          >
            <option value="">All Stock Levels</option>
            <option value="healthy">Healthy (30+)</option>
            <option value="low">Low Stock (&lt;10)</option>
            <option value="out">Out of Stock (0)</option>
          </select>
        </div>

        {/* View toggle & sorting */}
        <div className="flex items-center space-x-3 shrink-0">
          <div className="flex bg-white/5 p-1 rounded-lg border border-white/5">
            <button
              onClick={() => setViewMode("grid")}
              className={`p-1.5 rounded transition-all ${
                viewMode === "grid" ? "bg-purple-600 text-white shadow-md" : "text-gray-400 hover:text-white"
              }`}
              title="Grid View"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode("table")}
              className={`p-1.5 rounded transition-all ${
                viewMode === "table" ? "bg-purple-600 text-white shadow-md" : "text-gray-400 hover:text-white"
              }`}
              title="Table View"
            >
              <List className="w-4 h-4" />
            </button>
          </div>

          <button
            onClick={() => handleSort("price")}
            className="flex items-center text-xs text-gray-400 hover:text-white bg-white/5 px-3 py-2 rounded-lg border border-white/5"
          >
            <ArrowUpDown className="w-3.5 h-3.5 mr-1.5" />
            Sort Price
          </button>
        </div>
      </div>

      {/* Main product display */}
      {loading ? (
        <TableSkeleton rows={5} cols={5} />
      ) : currentProducts.length === 0 ? (
        <div className="glass-panel rounded-xl p-10 text-center border border-purple-500/10">
          <SlidersHorizontal className="w-12 h-12 text-purple-500/40 mx-auto mb-3 animate-pulse" />
          <h3 className="text-lg font-semibold text-white">No nodes returned</h3>
          <p className="text-xs text-gray-400 mt-1">Adjust filters or register new product configurations.</p>
        </div>
      ) : viewMode === "grid" ? (
        /* Grid Layout Mode */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {currentProducts.map((p) => (
            <motion.div
              key={p.id}
              layout
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              <Card
                title={p.name}
                glowColor={p.stock === 0 ? "rose" : p.stock < 10 ? "purple" : "cyan"}
                headerActions={<Badge type="stock" value={p.stock} />}
                className="flex flex-col justify-between h-full group"
              >
                <div className="relative rounded-lg overflow-hidden border border-white/5 mb-4 aspect-video">
                  <img
                    src={p.image}
                    alt={p.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute top-2 left-2 px-2 py-0.5 rounded bg-black/60 backdrop-blur-sm text-[10px] text-purple-400 font-bold border border-purple-500/25">
                    {p.category}
                  </div>
                </div>

                <p className="text-xs text-gray-400 leading-relaxed mb-4 line-clamp-2 h-8">
                  {p.description}
                </p>

                <div className="flex items-center justify-between border-t border-white/5 pt-4 mt-auto">
                  <span className="font-display font-bold text-lg text-cyan-400">
                    ${p.price.toFixed(2)}
                  </span>
                  
                  {/* Actions buttons */}
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => handleEditClick(p)}
                      className="p-2 rounded bg-purple-500/10 hover:bg-purple-600 text-purple-400 hover:text-white transition-colors"
                      title="Edit Node"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDeleteClick(p)}
                      className="p-2 rounded bg-rose-500/10 hover:bg-rose-600 text-rose-400 hover:text-white transition-colors"
                      title="Delete Node"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </Card>
            </motion.div>
          ))}
        </div>
      ) : (
        /* Table Layout Mode */
        <div className="glass-panel rounded-xl overflow-hidden border border-purple-500/10">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-white/5 bg-cyber-bg/50 font-display font-semibold tracking-wider text-purple-400 uppercase">
                  <th className="p-4">Visual</th>
                  <th className="p-4 cursor-pointer" onClick={() => handleSort("name")}>Product</th>
                  <th className="p-4">Sector</th>
                  <th className="p-4 cursor-pointer" onClick={() => handleSort("price")}>Price</th>
                  <th className="p-4 cursor-pointer" onClick={() => handleSort("stock")}>Stock Level</th>
                  <th className="p-4 text-right">Settings</th>
                </tr>
              </thead>
              <tbody>
                {currentProducts.map((p) => (
                  <tr
                    key={p.id}
                    className="border-b border-white/5 hover:bg-white/5 transition-colors font-medium text-gray-300"
                  >
                    <td className="p-4">
                      <img
                        src={p.image}
                        alt={p.name}
                        className="w-12 h-8 object-cover rounded border border-white/5"
                      />
                    </td>
                    <td className="p-4 max-w-xs">
                      <p className="font-semibold text-white truncate">{p.name}</p>
                      <p className="text-[10px] text-gray-400 truncate mt-0.5">{p.description}</p>
                    </td>
                    <td className="p-4">{p.category}</td>
                    <td className="p-4 text-cyan-400 font-bold font-mono">${p.price.toFixed(2)}</td>
                    <td className="p-4">
                      <Badge type="stock" value={p.stock} />
                    </td>
                    <td className="p-4 text-right">
                      <div className="flex items-center justify-end space-x-2">
                        <button
                          onClick={() => handleEditClick(p)}
                          className="p-1.5 rounded bg-purple-500/10 hover:bg-purple-600 text-purple-400 hover:text-white transition-colors"
                        >
                          <Edit className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDeleteClick(p)}
                          className="p-1.5 rounded bg-rose-500/10 hover:bg-rose-600 text-rose-400 hover:text-white transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Pagination controls */}
      {totalPages > 1 && (
        <div className="flex justify-between items-center bg-white/5 p-4 rounded-xl border border-white/5">
          <span className="text-xs text-gray-400">
            Showing Page {currentPage} of {totalPages}
          </span>
          <div className="flex space-x-2">
            <Button
              variant="glass"
              size="sm"
              disabled={currentPage === 1}
              onClick={() => setCurrentPage(currentPage - 1)}
            >
              Back
            </Button>
            <Button
              variant="glass"
              size="sm"
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage(currentPage + 1)}
            >
              Next
            </Button>
          </div>
        </div>
      )}

      {/* Add / Edit product modal */}
      <ProductModal
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        onSave={handleSaveProduct}
        product={selectedProduct}
      />

      {/* Delete confirmation modal */}
      <Modal
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        title="Confirm Operation: Node Destruction"
        size="sm"
      >
        <div className="space-y-4">
          <div className="flex items-center space-x-3 text-rose-400 bg-rose-500/10 p-3 rounded-lg border border-rose-500/20">
            <AlertOctagon className="w-6 h-6 shrink-0" />
            <span className="text-xs font-semibold">
              Warning: Destruction of node is permanent and logs cannot be reversed.
            </span>
          </div>
          <p className="text-xs text-gray-300">
            Are you sure you want to remove <span className="font-bold text-white">{selectedProduct?.name}</span> from the central database ledger?
          </p>
          <div className="flex justify-end space-x-3 pt-2">
            <Button variant="glass" size="sm" onClick={() => setIsDeleteOpen(false)}>
              Cancel
            </Button>
            <Button variant="red" size="sm" onClick={handleDeleteProduct}>
              Authorize Destroy
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default Products;
