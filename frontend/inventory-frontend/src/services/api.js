import axios from "axios";
import { toast } from "react-hot-toast";

const BASE_URL = "http://localhost:8080/api";

const apiInstance = axios.create({
  baseURL: BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Inject token into request headers
apiInstance.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Seed data helper
const initLocalStorageDB = () => {
  if (!localStorage.getItem("db_seeded")) {
    const products = [
      {
        id: 1,
        name: "Aether X1 Quantum Processor",
        description: "Next-gen sub-nanometer quantum processor utilizing photonic entanglement for ultra-fast calculations. Perfect for deep neural processing.",
        category: "Processors",
        price: 2499.99,
        stock: 12,
        image: "https://images.unsplash.com/photo-1591453089816-0fbb971b454c?w=600&auto=format&fit=crop&q=60"
      },
      {
        id: 2,
        name: "Holographic Neural HUD",
        description: "Wearable holographic visor overlaying high-fidelity analytics onto real-world environments. Supports gesture-based control.",
        category: "Wearables",
        price: 899.50,
        stock: 3,
        image: "https://images.unsplash.com/photo-1593508512255-86ab42a8e620?w=600&auto=format&fit=crop&q=60"
      },
      {
        id: 3,
        name: "Carbon-V Matrix Drone",
        description: "Titanium-carbon drone equipped with lidar imaging, solar backup cells, and automated pathfinding algorithms for warehouse sorting.",
        category: "Robotics",
        price: 1350.00,
        stock: 25,
        image: "https://images.unsplash.com/photo-1508614589041-895b88991e3e?w=600&auto=format&fit=crop&q=60"
      },
      {
        id: 4,
        name: "Neon-Grid Mechanical Deck",
        description: "Cybernetic keyboard with hot-swappable tactile switches, full brass backplate, and programmable digital display screens.",
        category: "Input Devices",
        price: 299.99,
        stock: 45,
        image: "https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=600&auto=format&fit=crop&q=60"
      },
      {
        id: 5,
        name: "Nexus Glass Smartpad",
        description: "A completely transparent micro-LED tablet designed for seamless interaction with multi-agent systems and real-time streams.",
        category: "Tablets",
        price: 1199.99,
        stock: 0,
        image: "https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=600&auto=format&fit=crop&q=60"
      },
      {
        id: 6,
        name: "Spectra Liquid Cool Deck",
        description: "Advanced closed-loop cooling block containing bioluminescent coolant fluid that adapts thermal exchange based on computational load.",
        category: "Processors",
        price: 450.00,
        stock: 8,
        image: "https://images.unsplash.com/photo-1587202372775-e229f172b9d7?w=600&auto=format&fit=crop&q=60"
      }
    ];

    const users = [
      { id: 1, name: "AUDZ Operator", email: "admin@inventory.com", password: "admin", role: "ADMIN", status: "ACTIVE", isOnline: true },
      { id: 2, name: "Standard User", email: "user@inventory.com", password: "user", role: "USER", status: "ACTIVE", isOnline: false }
    ];

    const orders = [
      {
        id: "ORD-9283",
        customerName: "Nova User",
        customerEmail: "user@inventory.com",
        items: [
          { productId: "2", name: "Holographic Neural HUD", price: 899.50, quantity: 1 },
          { productId: "4", name: "Neon-Grid Mechanical Deck", price: 299.99, quantity: 2 }
        ],
        totalAmount: 1499.48,
        status: "Processing",
        createdAt: new Date(Date.now() - 3600000 * 4).toISOString(),
        timeline: [
          { status: "Pending", time: new Date(Date.now() - 3600000 * 5).toISOString() },
          { status: "Processing", time: new Date(Date.now() - 3600000 * 4).toISOString() }
        ]
      }
    ];

    const activities = [
      { id: "act-1", type: "STOCK_UPDATE", message: "Stock for Carbon-V Matrix Drone increased to 25 units", time: new Date(Date.now() - 600000).toISOString() },
      { id: "act-2", type: "ORDER_PLACED", message: "New Order ORD-9283 placed by Nova User", time: new Date().toISOString() },
      { id: "act-3", type: "USER_STATUS", message: "User Nova User logged in", time: new Date(Date.now() - 1800000).toISOString() }
    ];

    localStorage.setItem("db_products", JSON.stringify(products));
    localStorage.setItem("db_users", JSON.stringify(users));
    localStorage.setItem("db_orders", JSON.stringify(orders));
    localStorage.setItem("db_activities", JSON.stringify(activities));
    localStorage.setItem("db_seeded", "true");
  }
};

initLocalStorageDB();

// Mock database operations helper
const mockDB = {
  getProducts: () => JSON.parse(localStorage.getItem("db_products") || "[]"),
  saveProducts: (products) => localStorage.setItem("db_products", JSON.stringify(products)),
  getUsers: () => JSON.parse(localStorage.getItem("db_users") || "[]"),
  saveUsers: (users) => localStorage.setItem("db_users", JSON.stringify(users)),
  getOrders: () => JSON.parse(localStorage.getItem("db_orders") || "[]"),
  saveOrders: (orders) => localStorage.setItem("db_orders", JSON.stringify(orders)),
  getActivities: () => JSON.parse(localStorage.getItem("db_activities") || "[]"),
  saveActivities: (activities) => localStorage.setItem("db_activities", JSON.stringify(activities)),
  addActivity: (type, message) => {
    const acts = JSON.parse(localStorage.getItem("db_activities") || "[]");
    acts.unshift({ id: `act-${Date.now()}`, type, message, time: new Date().toISOString() });
    localStorage.setItem("db_activities", JSON.stringify(acts.slice(0, 30)));
  }
};

let isOfflineMode = false;

export const resetOfflineMode = () => {
  isOfflineMode = false;
  console.log("Network gateway reset. Attempting server handshakes.");
};

const makeRequest = async (apiCall, mockCall, message) => {
  if (isOfflineMode) {
    return mockCall();
  }
  try {
    return await apiCall();
  } catch (error) {
    if (!error.response) {
      // Network failure / Offline
      isOfflineMode = true;
      console.warn(`API Gateway offline. Redirecting to Mock Database for ${message}.`);
      return mockCall();
    }
    if (error.response.status === 404) {
      // Endpoint not implemented on backend
      console.warn(`Gateway endpoint for "${message}" not found (404). Falling back to Mock Database.`);
      return mockCall();
    }
    throw error;
  }
};

export const authService = {
  login: async (email, password) => {
    return makeRequest(
      async () => {
        const response = await apiInstance.post("/auth/login", { email, password });
        return response.data;
      },
      () => {
        const users = mockDB.getUsers();
        const user = users.find((u) => u.email === email && u.password === password);
        if (!user) {
          throw new Error("Invalid credentials");
        }
        if (user.status === "DISABLED") {
          throw new Error("This account is currently deactivated");
        }
        const mockToken = `mock-jwt-token-for-${user.id}-${Date.now()}`;
        user.isOnline = true;
        mockDB.saveUsers(users);
        mockDB.addActivity("USER_STATUS", `${user.name} logged in`);
        return { token: mockToken, user };
      },
      "Authentication Login"
    );
  },

  register: async (name, email, password, role) => {
    return makeRequest(
      async () => {
        const response = await apiInstance.post("/auth/register", { name, email, password, role });
        return response.data;
      },
      () => {
        const users = mockDB.getUsers();
        if (users.find((u) => u.email === email)) {
          throw new Error("Email already registered");
        }
        const newUser = {
          id: Date.now(),
          name,
          email,
          password,
          role,
          status: "ACTIVE",
          isOnline: false,
        };
        users.push(newUser);
        mockDB.saveUsers(users);
        mockDB.addActivity("USER_STATUS", `New user ${name} registered as ${role}`);
        return { success: true, user: newUser };
      },
      "Authentication Registration"
    );
  }
};

export const productService = {
  getAll: async () => {
    return makeRequest(
      async () => {
        const response = await apiInstance.get("/products");
        return response.data;
      },
      () => mockDB.getProducts(),
      "Fetch All Products"
    );
  },

  getById: async (id) => {
    return makeRequest(
      async () => {
        const response = await apiInstance.get(`/products/${id}`);
        return response.data;
      },
      () => {
        const product = mockDB.getProducts().find((p) => p.id === id);
        if (!product) throw new Error("Product not found");
        return product;
      },
      `Fetch Product id=${id}`
    );
  },

  create: async (productData) => {
    return makeRequest(
      async () => {
        const response = await apiInstance.post("/products", productData);
        return response.data;
      },
      () => {
        const products = mockDB.getProducts();
        const newProduct = {
          id: Date.now(),
          name: productData.name,
          description: productData.description,
          category: productData.category,
          sku: productData.sku || `SKU-${Date.now()}`,
          price: parseFloat(productData.price) || 0,
          stock: parseInt(productData.stock, 10) || 0,
          image: productData.image || "https://images.unsplash.com/photo-1531403009284-440f080d1e12?w=600&auto=format&fit=crop&q=60"
        };
        products.push(newProduct);
        mockDB.saveProducts(products);
        mockDB.addActivity("STOCK_UPDATE", `Added new product ${newProduct.name} with ${newProduct.stock} units`);
        return newProduct;
      },
      "Create Product"
    );
  },

  update: async (id, productData) => {
    return makeRequest(
      async () => {
        const response = await apiInstance.put(`/products/${id}`, productData);
        return response.data;
      },
      () => {
        const products = mockDB.getProducts();
        const idx = products.findIndex((p) => p.id === id);
        if (idx === -1) throw new Error("Product not found");
        
        const original = products[idx];
        const updated = {
          ...original,
          name: productData.name ?? original.name,
          description: productData.description ?? original.description,
          category: productData.category ?? original.category,
          price: productData.price !== undefined ? parseFloat(productData.price) : original.price,
          stock: productData.stock !== undefined ? parseInt(productData.stock, 10) : original.stock,
          image: productData.image ?? original.image,
        };
        products[idx] = updated;
        mockDB.saveProducts(products);
        
        if (original.stock !== updated.stock) {
          mockDB.addActivity("STOCK_UPDATE", `Stock for ${updated.name} adjusted from ${original.stock} to ${updated.stock}`);
        } else {
          mockDB.addActivity("STOCK_UPDATE", `Product settings updated for ${updated.name}`);
        }
        
        return updated;
      },
      `Update Product id=${id}`
    );
  },

  delete: async (id) => {
    return makeRequest(
      async () => {
        await apiInstance.delete(`/products/${id}`);
        return true;
      },
      () => {
        const products = mockDB.getProducts();
        const product = products.find((p) => p.id === id);
        const filtered = products.filter((p) => p.id !== id);
        mockDB.saveProducts(filtered);
        if (product) {
          mockDB.addActivity("STOCK_UPDATE", `Removed product ${product.name} from inventory`);
        }
        return true;
      },
      `Delete Product id=${id}`
    );
  }
};

export const orderService = {
  getAll: async () => {
    return makeRequest(
      async () => {
        const response = await apiInstance.get("/orders");
        return response.data;
      },
      () => mockDB.getOrders(),
      "Fetch All Orders"
    );
  },

  create: async (orderData) => {
    return makeRequest(
      async () => {
        const response = await apiInstance.post("/orders", orderData);
        return response.data;
      },
      () => {
        const orders = mockDB.getOrders();
        const products = mockDB.getProducts();
        
        orderData.items.forEach(item => {
          const prod = products.find(p => p.id === item.productId);
          if (prod) {
            prod.stock = Math.max(0, prod.stock - item.quantity);
          }
        });
        mockDB.saveProducts(products);

        const newOrder = {
          id: `ORD-${Math.floor(1000 + Math.random() * 9000)}`,
          customerName: orderData.customerName,
          customerEmail: orderData.customerEmail,
          items: orderData.items,
          totalAmount: parseFloat(orderData.totalAmount) || 0,
          status: "Pending",
          createdAt: new Date().toISOString(),
          timeline: [
            { status: "Pending", time: new Date().toISOString() }
          ]
        };

        orders.unshift(newOrder);
        mockDB.saveOrders(orders);
        mockDB.addActivity("ORDER_PLACED", `New Order ${newOrder.id} placed by ${newOrder.customerName}`);
        return newOrder;
      },
      "Create Order"
    );
  },

  updateStatus: async (id, status) => {
    return makeRequest(
      async () => {
        const response = await apiInstance.put(`/orders/${id}/status`, { status });
        return response.data;
      },
      () => {
        const orders = mockDB.getOrders();
        const idx = orders.findIndex((o) => o.id === id);
        if (idx === -1) throw new Error("Order not found");
        
        const order = orders[idx];
        order.status = status;
        
        const exists = order.timeline.some((t) => t.status === status);
        if (!exists) {
          order.timeline.push({ status, time: new Date().toISOString() });
        }
        
        mockDB.saveOrders(orders);
        mockDB.addActivity("ORDER_PLACED", `Order ${id} status updated to ${status}`);
        return order;
      },
      `Update Order id=${id} Status`
    );
  }
};

export const userService = {
  getAll: async () => {
    return makeRequest(
      async () => {
        const response = await apiInstance.get("/users");
        return response.data;
      },
      () => mockDB.getUsers(),
      "Fetch All Users"
    );
  },

  toggleStatus: async (id, currentStatus) => {
    return makeRequest(
      async () => {
        const targetStatus = currentStatus === "ACTIVE" ? "DISABLED" : "ACTIVE";
        const response = await apiInstance.put(`/users/${id}/status`, { status: targetStatus });
        return response.data;
      },
      () => {
        const users = mockDB.getUsers();
        const idx = users.findIndex((u) => u.id === id);
        if (idx === -1) throw new Error("User not found");
        
        const user = users[idx];
        user.status = user.status === "ACTIVE" ? "DISABLED" : "ACTIVE";
        mockDB.saveUsers(users);
        mockDB.addActivity("USER_STATUS", `User ${user.name} account ${user.status.toLowerCase()}`);
        return user;
      },
      `Toggle User id=${id} status`
    );
  }
};

export const locationService = {
  getAll: async () => {
    return makeRequest(
      async () => {
        const response = await apiInstance.get("/locations");
        return response.data;
      },
      () => [
        { id: 1, name: "Main Warehouse", address: "Sector 4, Building B", type: "WAREHOUSE" },
        { id: 2, name: "Chemistry Lab", address: "Science Dept, Rm 302", type: "LAB" },
        { id: 3, name: "Electronics Assembly", address: "Factory floor, Line 3", type: "PRODUCTION" }
      ],
      "Fetch Locations"
    );
  },
  create: async (data) => {
    return makeRequest(
      async () => {
        const response = await apiInstance.post("/locations", data);
        return response.data;
      },
      () => ({ id: Date.now(), ...data }),
      "Create Location"
    );
  }
};

export const inventoryService = {
  getAll: async () => {
    return makeRequest(
      async () => {
        const response = await apiInstance.get("/inventory");
        return response.data;
      },
      () => [],
      "Fetch Inventory Mapping"
    );
  },
  replenish: async (itemId, locationId, quantity) => {
    return makeRequest(
      async () => {
        const response = await apiInstance.post("/inventory/replenish", { itemId, locationId, quantity });
        return response.data;
      },
      () => {
        toast.success("Mock replenished stock!");
        return { success: true };
      },
      "Replenish Stock"
    );
  },
  use: async (itemId, locationId, quantity) => {
    return makeRequest(
      async () => {
        const response = await apiInstance.post("/inventory/use", { itemId, locationId, quantity });
        return response.data;
      },
      () => {
        toast.success("Mock recorded stock usage!");
        return { success: true };
      },
      "Record Stock Usage"
    );
  },
  getLogs: async () => {
    return makeRequest(
      async () => {
        const response = await apiInstance.get("/logs");
        return response.data;
      },
      async () => {
        const response = await axios.get("http://localhost:8006/api/logs");
        return response.data;
      },
      "Fetch Inventory Logs"
    );
  },
  semanticSearch: async (query) => {
    return makeRequest(
      async () => {
        const response = await apiInstance.get(`/search/semantic?q=${encodeURIComponent(query)}`);
        return response.data;
      },
      async () => {
        const response = await axios.get(`http://localhost:8006/api/search/semantic?q=${encodeURIComponent(query)}`);
        return response.data;
      },
      "Semantic Inventory Search"
    );
  }
};

export const analyticsService = {
  getStats: async () => {
    return makeRequest(
      async () => {
        const response = await apiInstance.get("/analytics/stats");
        return response.data;
      },
      () => {
        const products = mockDB.getProducts();
        const orders = mockDB.getOrders();
        const users = mockDB.getUsers();
        
        const totalProducts = products.length;
        const totalOrders = orders.length;
        const totalUsers = users.length;
        
        const revenue = orders
          .filter((o) => o.status !== "Cancelled")
          .reduce((sum, o) => sum + o.totalAmount, 0);

        const lowStockProducts = products.filter((p) => p.stock > 0 && p.stock < 10).length;
        const pendingOrders = orders.filter((o) => o.status === "Pending").length;
        
        const recentActivities = mockDB.getActivities();

        return {
          totalProducts,
          totalOrders,
          totalUsers,
          revenue,
          lowStockProducts,
          pendingOrders,
          activities: recentActivities
        };
      },
      "Fetch Analytics Stats"
    );
  }
};
