"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  FolderKanban,
  LogOut,
  Package,
  Plus,
  RefreshCw,
  ShoppingBag,
  Trash2,
} from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { formatRupeesFromPaise } from "@/lib/money";
import {
  CartItemOption,
  CategoryDTO,
  OrderStatus,
  ProductDTO,
} from "@/types/menu";

interface AdminOrderDTO {
  id: string;
  orderNumber: string;
  customerName: string;
  phone: string;
  address: string;
  instructions: string | null;
  totalAmount: number;
  status: OrderStatus;
  createdAt: string;
  items: {
    id: string;
    productName: string;
    quantity: number;
    selectedVariant: string | null;
    unitPrice: number;
    extraOptions: CartItemOption[];
    totalPrice: number;
  }[];
}

interface AdminStats {
  totalOrders: number;
  pendingOrders: number;
  completedOrders: number;
  totalProducts: number;
}

const ORDER_STATUSES: OrderStatus[] = [
  "PENDING",
  "CONFIRMED",
  "PREPARING",
  "READY",
  "COMPLETED",
  "CANCELLED",
];

export function AdminDashboardClient({ adminEmail }: { adminEmail: string }) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<
    "orders" | "products" | "categories"
  >("orders");
  const [stats, setStats] = useState<AdminStats>({
    totalOrders: 0,
    pendingOrders: 0,
    completedOrders: 0,
    totalProducts: 0,
  });
  const [orders, setOrders] = useState<AdminOrderDTO[]>([]);
  const [products, setProducts] = useState<ProductDTO[]>([]);
  const [categories, setCategories] = useState<CategoryDTO[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Add Product Form State
  const [showAddProduct, setShowAddProduct] = useState(false);
  const [newProdName, setNewProdName] = useState("");
  const [newProdDesc, setNewProdDesc] = useState("");
  const [newProdPrice, setNewProdPrice] = useState("99");
  const [newProdCategoryId, setNewProdCategoryId] = useState("");
  const [newProdImage, setNewProdImage] = useState("/images/food/burger-hero.webp");

  // Add Category Form State
  const [showAddCategory, setShowAddCategory] = useState(false);
  const [newCatName, setNewCatName] = useState("");
  const [newCatImage, setNewCatImage] = useState("/images/food/burger-hero.webp");
  const [newCatOrder, setNewCatOrder] = useState("8");

  // Product inline price edit map (rupees string)
  const [priceDrafts, setPriceDrafts] = useState<Record<string, string>>({});

  const showSuccess = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2600);
  };

  const fetchAdminData = useCallback(
    async (filterValue: string) => {
      const ordersUrl =
        filterValue === "ALL"
          ? "/api/admin/orders"
          : `/api/admin/orders?status=${encodeURIComponent(filterValue)}`;

      const [ordersRes, productsRes, categoriesRes] = await Promise.all([
        fetch(ordersUrl),
        fetch("/api/admin/products"),
        fetch("/api/admin/categories"),
      ]);

      if (ordersRes.status === 401 || productsRes.status === 401) {
        router.refresh();
        return null;
      }

      const [ordersJson, productsJson, categoriesJson] = await Promise.all([
        ordersRes.json(),
        productsRes.json(),
        categoriesRes.json(),
      ]);

      if (!ordersRes.ok)
        throw new Error(ordersJson.error || "Failed loading orders");
      if (!productsRes.ok)
        throw new Error(productsJson.error || "Failed loading products");
      if (!categoriesRes.ok)
        throw new Error(categoriesJson.error || "Failed loading categories");

      return {
        stats: ordersJson.data.stats as AdminStats,
        orders: ordersJson.data.orders as AdminOrderDTO[],
        products: productsJson.data as ProductDTO[],
        categories: categoriesJson.data as CategoryDTO[],
      };
    },
    [router]
  );

  const loadAllData = useCallback(
    async (filterOverride?: string) => {
      setLoading(true);
      setErrorMsg(null);
      try {
        const result = await fetchAdminData(filterOverride ?? statusFilter);
        if (!result) return;
        setStats(result.stats);
        setOrders(result.orders);
        setProducts(result.products);
        setCategories(result.categories);

        const drafts: Record<string, string> = {};
        for (const p of result.products) {
          drafts[p.id] = String(Math.round(p.basePrice / 100));
        }
        setPriceDrafts(drafts);

        if (!newProdCategoryId && result.categories.length > 0) {
          setNewProdCategoryId(result.categories[0].id);
        }
      } catch (err) {
        setErrorMsg(
          err instanceof Error ? err.message : "Failed to load admin data"
        );
      } finally {
        setLoading(false);
      }
    },
    [fetchAdminData, statusFilter, newProdCategoryId]
  );

  useEffect(() => {
    let active = true;
    fetchAdminData(statusFilter)
      .then((result) => {
        if (!active || !result) return;
        setStats(result.stats);
        setOrders(result.orders);
        setProducts(result.products);
        setCategories(result.categories);
        const drafts: Record<string, string> = {};
        for (const p of result.products) {
          drafts[p.id] = String(Math.round(p.basePrice / 100));
        }
        setPriceDrafts(drafts);
        setNewProdCategoryId((prev) => prev || result.categories[0]?.id || "");
        setErrorMsg(null);
        setLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        setErrorMsg(
          err instanceof Error ? err.message : "Failed to load admin data"
        );
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [fetchAdminData, statusFilter]);

  const handleLogout = async () => {
    await fetch("/api/admin/auth/logout", { method: "POST" });
    router.refresh();
  };

  const handleOrderStatusChange = async (orderId: string, status: OrderStatus) => {
    setErrorMsg(null);
    const res = await fetch(`/api/admin/orders/${orderId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    const json = await res.json();
    if (!res.ok || !json.ok) {
      setErrorMsg(json.error || "Could not update order status");
      return;
    }
    showSuccess(`Order updated to ${status}`);
    await loadAllData();
  };

  const handleToggleProductAvailability = async (product: ProductDTO) => {
    setErrorMsg(null);
    const res = await fetch(`/api/admin/products/${product.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ available: !product.available }),
    });
    const json = await res.json();
    if (!res.ok || !json.ok) {
      setErrorMsg(json.error || "Failed to update availability");
      return;
    }
    showSuccess(
      `${product.name} marked ${!product.available ? "Available" : "Unavailable"}`
    );
    await loadAllData();
  };

  const handleUpdateProductPrice = async (product: ProductDTO) => {
    const rupees = Number(priceDrafts[product.id]);
    if (!Number.isFinite(rupees) || rupees <= 0) {
      setErrorMsg("Enter a valid positive price in ₹.");
      return;
    }
    const res = await fetch(`/api/admin/products/${product.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ basePriceRupees: rupees }),
    });
    const json = await res.json();
    if (!res.ok || !json.ok) {
      setErrorMsg(json.error || "Failed to update price");
      return;
    }
    showSuccess(`Updated ${product.name} price to ₹${rupees}`);
    await loadAllData();
  };

  const handleDeleteProduct = async (product: ProductDTO) => {
    if (!window.confirm(`Delete "${product.name}" from the menu?`)) return;
    const res = await fetch(`/api/admin/products/${product.id}`, {
      method: "DELETE",
    });
    const json = await res.json();
    if (!res.ok || !json.ok) {
      setErrorMsg(json.error || "Failed to delete product");
      return;
    }
    showSuccess(`Deleted ${product.name}`);
    await loadAllData();
  };

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const priceNum = Number(newProdPrice);
    if (!Number.isFinite(priceNum) || priceNum <= 0) {
      setErrorMsg("Please enter a valid price.");
      return;
    }

    const res = await fetch("/api/admin/products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: newProdName,
        description: newProdDesc,
        basePriceRupees: priceNum,
        categoryId: newProdCategoryId,
        image: newProdImage,
        available: true,
      }),
    });
    const json = await res.json();
    if (!res.ok || !json.ok) {
      setErrorMsg(json.error || "Failed to create product");
      return;
    }
    setNewProdName("");
    setNewProdDesc("");
    setShowAddProduct(false);
    showSuccess(`Created product "${json.data.name}"`);
    await loadAllData();
  };

  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const res = await fetch("/api/admin/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: newCatName,
        image: newCatImage,
        displayOrder: Number(newCatOrder) || 8,
      }),
    });
    const json = await res.json();
    if (!res.ok || !json.ok) {
      setErrorMsg(json.error || "Failed to create category");
      return;
    }
    setNewCatName("");
    setShowAddCategory(false);
    showSuccess(`Created category "${json.data.name}"`);
    await loadAllData();
  };

  const handleDeleteCategory = async (category: CategoryDTO) => {
    if (!window.confirm(`Delete category "${category.name}"?`)) return;
    const res = await fetch(`/api/admin/categories/${category.id}`, {
      method: "DELETE",
    });
    const json = await res.json();
    if (!res.ok || !json.ok) {
      setErrorMsg(json.error || "Cannot delete category");
      return;
    }
    showSuccess(`Deleted category "${category.name}"`);
    await loadAllData();
  };

  return (
    <div className="min-h-screen bg-[#050505] text-white">
      {/* Top Admin Header */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#0B0B0B]/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4">
            <BrandLogo compact />
            <div>
              <h1 className="font-display text-base font-extrabold text-white sm:text-lg">
                Eat N Treat Admin Console
              </h1>
              <p className="text-[11px] text-[#BDBDBD]">{adminEmail}</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="hidden rounded-lg border border-white/15 px-3 py-1.5 text-xs font-semibold text-[#BDBDBD] hover:border-[#FFD400] hover:text-white sm:inline-flex"
            >
              View Storefront
            </Link>
            <button
              type="button"
              onClick={() => loadAllData()}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/15 bg-[#111111] px-3 text-xs font-semibold text-white hover:border-[#FFD400]"
            >
              <RefreshCw className="h-3.5 w-3.5 text-[#FFD400]" />
              <span className="hidden sm:inline">Refresh</span>
            </button>
            <button
              type="button"
              onClick={handleLogout}
              data-testid="admin-logout"
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-red-500/30 bg-red-500/10 px-3 text-xs font-bold text-red-300 hover:bg-red-500/20"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Notifications */}
        {toast && (
          <div className="mb-5 flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-4 py-3 text-sm font-semibold text-emerald-200">
            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
            <span>{toast}</span>
          </div>
        )}
        {errorMsg && (
          <div
            role="alert"
            className="mb-5 rounded-xl border border-red-500/40 bg-red-500/15 px-4 py-3 text-sm font-medium text-red-200"
          >
            {errorMsg}
          </div>
        )}

        {/* Overview KPI Cards */}
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <div className="rounded-2xl border border-white/10 bg-[#111111] p-5">
            <div className="text-xs font-bold uppercase tracking-wider text-[#BDBDBD]">
              Total Orders
            </div>
            <div
              data-testid="admin-stat-total-orders"
              className="mt-2 font-mono text-3xl font-extrabold text-white"
            >
              {stats.totalOrders}
            </div>
          </div>
          <div className="rounded-2xl border border-white/10 bg-[#111111] p-5">
            <div className="text-xs font-bold uppercase tracking-wider text-[#BDBDBD]">
              Active / Pending
            </div>
            <div className="mt-2 font-mono text-3xl font-extrabold text-[#FFD400]">
              {stats.pendingOrders}
            </div>
          </div>
          <div className="rounded-2xl border border-white/10 bg-[#111111] p-5">
            <div className="text-xs font-bold uppercase tracking-wider text-[#BDBDBD]">
              Completed Orders
            </div>
            <div className="mt-2 font-mono text-3xl font-extrabold text-emerald-400">
              {stats.completedOrders}
            </div>
          </div>
          <div className="rounded-2xl border border-white/10 bg-[#111111] p-5">
            <div className="text-xs font-bold uppercase tracking-wider text-[#BDBDBD]">
              Menu Products
            </div>
            <div className="mt-2 font-mono text-3xl font-extrabold text-white">
              {stats.totalProducts}
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="mt-8 flex flex-wrap gap-2 border-b border-white/10 pb-4">
          <button
            type="button"
            onClick={() => setActiveTab("orders")}
            data-testid="admin-tab-orders"
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition-colors ${
              activeTab === "orders"
                ? "bg-[#FFD400] text-[#050505]"
                : "border border-white/10 bg-[#111111] text-[#BDBDBD] hover:text-white"
            }`}
          >
            <ShoppingBag className="h-4 w-4" />
            <span>Orders ({orders.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("products")}
            data-testid="admin-tab-products"
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition-colors ${
              activeTab === "products"
                ? "bg-[#FFD400] text-[#050505]"
                : "border border-white/10 bg-[#111111] text-[#BDBDBD] hover:text-white"
            }`}
          >
            <Package className="h-4 w-4" />
            <span>Products ({products.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("categories")}
            data-testid="admin-tab-categories"
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition-colors ${
              activeTab === "categories"
                ? "bg-[#FFD400] text-[#050505]"
                : "border border-white/10 bg-[#111111] text-[#BDBDBD] hover:text-white"
            }`}
          >
            <FolderKanban className="h-4 w-4" />
            <span>Categories ({categories.length})</span>
          </button>
        </div>

        {/* ORDERS TAB */}
        {activeTab === "orders" && (
          <div className="mt-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-xl font-extrabold text-white">
                Incoming & Historical Orders
              </h2>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                aria-label="Filter orders by status"
                className="h-10 rounded-xl border border-white/15 bg-[#111111] px-3 text-xs font-bold text-white focus:border-[#FFD400] focus:outline-none"
              >
                <option value="ALL">All Statuses</option>
                {ORDER_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            {loading ? (
              <div className="h-48 animate-pulse rounded-2xl bg-[#111111]" />
            ) : orders.length === 0 ? (
              <div className="rounded-2xl border border-white/10 bg-[#111111] p-10 text-center text-sm text-[#BDBDBD]">
                No orders found for the selected filter.
              </div>
            ) : (
              <div className="space-y-4">
                {orders.map((order) => (
                  <div
                    key={order.id}
                    data-testid={`admin-order-${order.orderNumber}`}
                    className="rounded-2xl border border-white/10 bg-[#111111] p-5"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/10 pb-4">
                      <div>
                        <div className="flex flex-wrap items-center gap-3">
                          <span className="font-mono text-base font-extrabold text-[#FFD400]">
                            {order.orderNumber}
                          </span>
                          <span className="text-xs text-[#BDBDBD]">
                            {new Date(order.createdAt).toLocaleString("en-IN")}
                          </span>
                        </div>
                        <div className="mt-2 text-sm text-white">
                          <strong>{order.customerName}</strong> •{" "}
                          <span className="font-mono text-[#BDBDBD]">
                            {order.phone}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-[#BDBDBD]">
                          Address: {order.address}
                        </p>
                        {order.instructions && (
                          <p className="mt-1 text-xs text-[#FFC000]">
                            Note: {order.instructions}
                          </p>
                        )}
                      </div>

                      <div className="flex items-center gap-3">
                        <span className="font-mono text-xl font-extrabold text-[#FFD400]">
                          {formatRupeesFromPaise(order.totalAmount)}
                        </span>
                        <select
                          value={order.status}
                          aria-label={`Update status for ${order.orderNumber}`}
                          data-testid={`admin-order-status-${order.orderNumber}`}
                          onChange={(e) =>
                            handleOrderStatusChange(
                              order.id,
                              e.target.value as OrderStatus
                            )
                          }
                          className="h-9 rounded-lg border border-[#FFD400]/40 bg-[#050505] px-2.5 text-xs font-bold text-white focus:border-[#FFD400] focus:outline-none"
                        >
                          {ORDER_STATUSES.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="mt-3 space-y-1.5">
                      {order.items.map((item) => (
                        <div
                          key={item.id}
                          className="flex items-center justify-between text-xs"
                        >
                          <div className="text-[#BDBDBD]">
                            <span className="font-semibold text-white">
                              {item.productName} × {item.quantity}
                            </span>
                            {item.selectedVariant && (
                              <span className="ml-1.5 text-[#FFD400]">
                                ({item.selectedVariant})
                              </span>
                            )}
                            {Array.isArray(item.extraOptions) &&
                              item.extraOptions.length > 0 && (
                                <span className="ml-1.5">
                                  [+{" "}
                                  {item.extraOptions
                                    .map((o) => o.name)
                                    .join(", ")}
                                  ]
                                </span>
                              )}
                          </div>
                          <span className="font-mono font-bold text-white">
                            {formatRupeesFromPaise(item.totalPrice)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* PRODUCTS TAB */}
        {activeTab === "products" && (
          <div className="mt-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-xl font-extrabold text-white">
                Menu Catalog Management
              </h2>
              <button
                type="button"
                onClick={() => setShowAddProduct((p) => !p)}
                className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#FFD400] px-4 text-xs font-extrabold text-[#050505] hover:bg-[#FFC000]"
              >
                <Plus className="h-4 w-4" />
                <span>Add New Product</span>
              </button>
            </div>

            {showAddProduct && (
              <form
                onSubmit={handleCreateProduct}
                className="grid grid-cols-1 gap-4 rounded-2xl border border-[#FFD400]/30 bg-[#111111] p-5 md:grid-cols-2"
              >
                <input
                  type="text"
                  required
                  placeholder="Product Name"
                  value={newProdName}
                  onChange={(e) => setNewProdName(e.target.value)}
                  className="h-10 rounded-xl border border-white/15 bg-[#050505] px-3 text-sm text-white"
                />
                <select
                  value={newProdCategoryId}
                  onChange={(e) => setNewProdCategoryId(e.target.value)}
                  className="h-10 rounded-xl border border-white/15 bg-[#050505] px-3 text-sm text-white"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  required
                  min={1}
                  placeholder="Price (₹)"
                  value={newProdPrice}
                  onChange={(e) => setNewProdPrice(e.target.value)}
                  className="h-10 rounded-xl border border-white/15 bg-[#050505] px-3 font-mono text-sm text-white"
                />
                <input
                  type="text"
                  required
                  placeholder="Image Path (e.g., /images/food/burger-hero.webp)"
                  value={newProdImage}
                  onChange={(e) => setNewProdImage(e.target.value)}
                  className="h-10 rounded-xl border border-white/15 bg-[#050505] px-3 text-sm text-white"
                />
                <textarea
                  required
                  rows={2}
                  placeholder="Short appetizing description..."
                  value={newProdDesc}
                  onChange={(e) => setNewProdDesc(e.target.value)}
                  className="rounded-xl border border-white/15 bg-[#050505] p-3 text-sm text-white md:col-span-2"
                />
                <div className="flex gap-2 md:col-span-2">
                  <button
                    type="submit"
                    className="h-10 rounded-xl bg-[#FFD400] px-5 text-xs font-extrabold text-[#050505]"
                  >
                    Save Product
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowAddProduct(false)}
                    className="h-10 rounded-xl border border-white/15 px-4 text-xs font-semibold text-[#BDBDBD]"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}

            <div className="space-y-3">
              {products.map((product) => (
                <div
                  key={product.id}
                  data-testid={`admin-product-${product.slug}`}
                  className="flex flex-col justify-between gap-4 rounded-2xl border border-white/10 bg-[#111111] p-4 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-white">
                        {product.name}
                      </span>
                      <span className="rounded bg-white/10 px-2 py-0.5 text-[10px] font-semibold text-[#BDBDBD]">
                        {product.category.name}
                      </span>
                    </div>
                    {product.variants.length > 0 ? (
                      <div className="mt-1 flex flex-wrap gap-2 text-xs font-mono text-[#FFD400]">
                        {product.variants.map((v) => (
                          <span key={v.id}>
                            {v.variantName}: {formatRupeesFromPaise(v.price)}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <div className="mt-1 text-xs text-[#BDBDBD]">
                        Current Price:{" "}
                        <span className="font-mono font-bold text-[#FFD400]">
                          {formatRupeesFromPaise(product.basePrice)}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    {product.variants.length === 0 && (
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs text-[#BDBDBD]">₹</span>
                        <input
                          type="number"
                          min={1}
                          value={priceDrafts[product.id] ?? ""}
                          onChange={(e) =>
                            setPriceDrafts((prev) => ({
                              ...prev,
                              [product.id]: e.target.value,
                            }))
                          }
                          aria-label={`Price in rupees for ${product.name}`}
                          className="h-9 w-20 rounded-lg border border-white/15 bg-[#050505] px-2 font-mono text-xs text-white"
                        />
                        <button
                          type="button"
                          onClick={() => handleUpdateProductPrice(product)}
                          className="h-9 rounded-lg border border-[#FFD400]/50 px-3 text-xs font-bold text-[#FFD400] hover:bg-[#FFD400]/10"
                        >
                          Save ₹
                        </button>
                      </div>
                    )}

                    <button
                      type="button"
                      data-testid={`admin-toggle-${product.slug}`}
                      onClick={() => handleToggleProductAvailability(product)}
                      className={`h-9 rounded-lg px-3 text-xs font-bold ${
                        product.available
                          ? "bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30"
                          : "bg-red-500/20 text-red-300 hover:bg-red-500/30"
                      }`}
                    >
                      {product.available ? "Available" : "Unavailable"}
                    </button>

                    <button
                      type="button"
                      aria-label={`Delete ${product.name}`}
                      onClick={() => handleDeleteProduct(product)}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 text-[#BDBDBD] hover:border-red-500/40 hover:text-red-400"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* CATEGORIES TAB */}
        {activeTab === "categories" && (
          <div className="mt-6 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-extrabold text-white">
                Categories
              </h2>
              <button
                type="button"
                onClick={() => setShowAddCategory((p) => !p)}
                className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#FFD400] px-4 text-xs font-extrabold text-[#050505] hover:bg-[#FFC000]"
              >
                <Plus className="h-4 w-4" />
                <span>Add Category</span>
              </button>
            </div>

            {showAddCategory && (
              <form
                onSubmit={handleCreateCategory}
                className="grid grid-cols-1 gap-4 rounded-2xl border border-[#FFD400]/30 bg-[#111111] p-5 sm:grid-cols-3"
              >
                <input
                  type="text"
                  required
                  placeholder="Category Name"
                  value={newCatName}
                  onChange={(e) => setNewCatName(e.target.value)}
                  className="h-10 rounded-xl border border-white/15 bg-[#050505] px-3 text-sm text-white"
                />
                <input
                  type="text"
                  required
                  placeholder="Thumbnail Path"
                  value={newCatImage}
                  onChange={(e) => setNewCatImage(e.target.value)}
                  className="h-10 rounded-xl border border-white/15 bg-[#050505] px-3 text-sm text-white"
                />
                <input
                  type="number"
                  placeholder="Display Order"
                  value={newCatOrder}
                  onChange={(e) => setNewCatOrder(e.target.value)}
                  className="h-10 rounded-xl border border-white/15 bg-[#050505] px-3 font-mono text-sm text-white"
                />
                <div className="flex gap-2 sm:col-span-3">
                  <button
                    type="submit"
                    className="h-10 rounded-xl bg-[#FFD400] px-5 text-xs font-extrabold text-[#050505]"
                  >
                    Save Category
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowAddCategory(false)}
                    className="h-10 rounded-xl border border-white/15 px-4 text-xs font-semibold text-[#BDBDBD]"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {categories.map((cat) => (
                <div
                  key={cat.id}
                  className="flex items-center justify-between rounded-2xl border border-white/10 bg-[#111111] p-4"
                >
                  <div>
                    <h3 className="font-display text-base font-bold text-white">
                      {cat.name}
                    </h3>
                    <p className="text-xs text-[#BDBDBD]">
                      Slug: <code className="font-mono">{cat.slug}</code> • Order:{" "}
                      {cat.displayOrder} • Products: {cat.productCount ?? 0}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleDeleteCategory(cat)}
                    aria-label={`Delete category ${cat.name}`}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 text-[#BDBDBD] hover:border-red-500/40 hover:text-red-400"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
