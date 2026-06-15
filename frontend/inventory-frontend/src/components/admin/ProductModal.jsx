import React, { useState, useEffect } from "react";
import Modal from "../common/Modal";
import Input from "../common/Input";
import Button from "../common/Button";
import { UploadCloud, CheckCircle2, RefreshCw } from "lucide-react";
import { toast } from "react-hot-toast";

const ProductModal = ({ isOpen, onClose, onSave, product = null }) => {
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    category: "",
    price: "",
    stock: "",
    image: "",
  });

  // Drag and drop states
  const [dragActive, setDragActive] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [uploadComplete, setUploadComplete] = useState(false);

  useEffect(() => {
    if (product) {
      setFormData({
        name: product.name,
        description: product.description,
        category: product.category,
        price: product.price.toString(),
        stock: product.stock.toString(),
        image: product.image,
      });
      setUploadComplete(true);
    } else {
      setFormData({
        name: "",
        description: "",
        category: "",
        price: "",
        stock: "",
        image: "",
      });
      setUploadProgress(0);
      setUploading(false);
      setUploadComplete(false);
    }
  }, [product, isOpen]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const processSimulatedUpload = (file) => {
    setUploading(true);
    setUploadProgress(10);
    
    // Simulate image uploading and compression
    const interval = setInterval(() => {
      setUploadProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setUploading(false);
          setUploadComplete(true);
          
          // Generate a premium dummy image url
          const dummyUrls = [
            "https://images.unsplash.com/photo-1518770660439-4636190af475?w=600&auto=format&fit=crop&q=60",
            "https://images.unsplash.com/photo-1526738549149-8e07eca6c147?w=600&auto=format&fit=crop&q=60",
            "https://images.unsplash.com/photo-1542751371-adc38448a05e?w=600&auto=format&fit=crop&q=60",
            "https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=600&auto=format&fit=crop&q=60"
          ];
          const randomImg = dummyUrls[Math.floor(Math.random() * dummyUrls.length)];
          setFormData((prev) => ({ ...prev, image: randomImg }));
          toast.success("Image compressed and uploaded successfully!", {
            style: {
              background: "#180f33",
              color: "#10b981",
            }
          });
          return 100;
        }
        return prev + 15;
      });
    }, 200);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processSimulatedUpload(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      processSimulatedUpload(e.target.files[0]);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name || !formData.category || !formData.price || !formData.stock) {
      toast.error("Please populate all required vector fields");
      return;
    }
    
    // Ensure default image
    const finalData = {
      ...formData,
      image: formData.image || "https://images.unsplash.com/photo-1531403009284-440f080d1e12?w=600&auto=format&fit=crop&q=60"
    };

    onSave(finalData);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={product ? `Reconfigure Node: ${product.name}` : "Deploy New Product Node"}
      size="md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Product Identifier Name"
          name="name"
          value={formData.name}
          onChange={handleChange}
          required
        />

        <div className="grid grid-cols-2 gap-4">
          <Input
            label="Rate Cost ($)"
            name="price"
            type="number"
            step="0.01"
            value={formData.price}
            onChange={handleChange}
            required
          />
          <Input
            label="Stock Vectors"
            name="stock"
            type="number"
            value={formData.stock}
            onChange={handleChange}
            required
          />
        </div>

        <div className="relative mb-5">
          <label className="block text-xs font-semibold text-purple-400 mb-2 font-display uppercase tracking-wider pl-1">
            Category Sector
          </label>
          <select
            name="category"
            value={formData.category}
            onChange={handleChange}
            required
            className="w-full bg-cyber-bg/85 border border-purple-500/20 text-white text-xs rounded-lg block p-3 focus:border-purple-500 focus:ring-1 focus:ring-purple-500/20"
          >
            <option value="">Select Sector...</option>
            <option value="Processors">Processors</option>
            <option value="Wearables">Wearables</option>
            <option value="Robotics">Robotics</option>
            <option value="Input Devices">Input Devices</option>
            <option value="Tablets">Tablets</option>
            <option value="Monitors">Monitors</option>
          </select>
        </div>

        <div className="relative mb-5">
          <label className="block text-xs font-semibold text-purple-400 mb-2 font-display uppercase tracking-wider pl-1">
            Description Logs
          </label>
          <textarea
            name="description"
            rows="3"
            value={formData.description}
            onChange={handleChange}
            className="w-full bg-cyber-bg/85 border border-purple-500/20 text-white text-xs rounded-lg block p-3 focus:border-purple-500 focus:ring-1 focus:ring-purple-500/20"
            placeholder="Detailed ledger entry explaining specifications..."
          />
        </div>

        {/* Drag and Drop Upload Zone */}
        <div className="relative mb-5">
          <label className="block text-xs font-semibold text-purple-400 mb-2 font-display uppercase tracking-wider pl-1">
            Product Hologram (Image)
          </label>
          
          <div
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
            className={`border-2 border-dashed rounded-xl p-6 flex flex-col items-center justify-center transition-all duration-300 relative ${
              dragActive 
                ? "border-cyan-400 bg-cyan-500/5 shadow-neon-cyan" 
                : formData.image 
                ? "border-purple-500/30 bg-purple-500/5" 
                : "border-purple-500/10 bg-cyber-bg/30 hover:border-purple-500/25"
            }`}
          >
            <input
              type="file"
              id="file-upload"
              multiple={false}
              onChange={handleFileChange}
              className="hidden"
              accept="image/*"
            />
            
            {uploading ? (
              <div className="flex flex-col items-center space-y-2">
                <RefreshCw className="w-8 h-8 text-cyan-400 animate-spin" />
                <span className="text-xs text-cyan-400 font-display uppercase tracking-widest font-bold">
                  Compressing Payload... {uploadProgress}%
                </span>
                <div className="w-48 bg-white/5 h-1.5 rounded-full overflow-hidden">
                  <div className="bg-cyan-500 h-full transition-all duration-200" style={{ width: `${uploadProgress}%` }} />
                </div>
              </div>
            ) : formData.image ? (
              <div className="flex items-center space-x-4 w-full">
                <img
                  src={formData.image}
                  alt="Preview"
                  className="w-16 h-16 object-cover rounded-lg border border-purple-500/20"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center text-emerald-400 text-xs font-bold mb-1">
                    <CheckCircle2 className="w-3.5 h-3.5 mr-1" />
                    <span>Upload Synced</span>
                  </div>
                  <p className="text-[10px] text-gray-400 truncate">Compressed vector image active.</p>
                </div>
                <label
                  htmlFor="file-upload"
                  className="text-xs text-purple-400 hover:text-purple-300 cursor-pointer font-bold"
                >
                  Change
                </label>
              </div>
            ) : (
              <label htmlFor="file-upload" className="cursor-pointer flex flex-col items-center text-center">
                <UploadCloud className="w-10 h-10 text-purple-500/60 mb-2" />
                <span className="text-xs text-gray-300 font-semibold">
                  Drag and drop visual payload or <span className="text-purple-400 hover:underline">browse files</span>
                </span>
                <span className="text-[9px] text-gray-500 mt-1">Supports PNG, JPG up to 5MB. Automatic GPU Compression.</span>
              </label>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end space-x-3 pt-2">
          <Button variant="glass" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" size="sm">
            {product ? "Commit Configuration" : "Establish Node"}
          </Button>
        </div>
      </form>
    </Modal>
  );
};

export default ProductModal;
