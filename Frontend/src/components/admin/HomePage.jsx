
import { ProductData } from "@/context/ProductContext";
import React, { useRef, useState } from "react";
import Loading from "../Loading";
import ProductCard from "../ProductCard";

import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationNext,
  PaginationPrevious,
} from "../ui/pagination";

import { Button } from "../ui/button";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "../ui/dialog";

import { Input } from "../ui/input";

import {
  Package,
  Plus,
  Upload,
  FileSpreadsheet,
  ImagePlus,
  Boxes,
  CheckCircle2,
  AlertCircle,
  X,
} from "lucide-react";

import { categories, server } from "@/main";
import toast from "react-hot-toast";
import axios from "axios";
import Cookies from "js-cookie";

const initialFormData = {
  title: "",
  about: "",
  category: "",
  price: "",
  stock: "",
  images: null,
};

const HomePage = () => {
  const {
    products,
    page,
    setPage,
    fetchProducts,
    loading,
    totalPages,
  } = ProductData();

  const [open, setOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [formData, setFormData] = useState(initialFormData);

  // CSV import states
  const [importing, setImporting] = useState(false);
  const [importResult, setImportResult] = useState(null);

  const csvInputRef = useRef(null);

  const nextPage = () => {
    if (page < totalPages) {
      setPage(page + 1);
    }
  };

  const prevPage = () => {
    if (page > 1) {
      setPage(page - 1);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleFileChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      images: e.target.files,
    }));
  };

  // Create product
  const submitHandler = async (e) => {
    e.preventDefault();

    if (creating) return;

    if (!formData.images || formData.images.length === 0) {
      toast.error("Please select at least one image");
      return;
    }

    const price = Number(formData.price);
    const stock = Number(formData.stock);

    if (!Number.isFinite(price) || price <= 0) {
      toast.error("Please enter a valid product price");
      return;
    }

    if (
      !Number.isInteger(stock) ||
      stock < 0
    ) {
      toast.error("Please enter a valid stock quantity");
      return;
    }

    setCreating(true);

    const myForm = new FormData();

    myForm.append("title", formData.title.trim());
    myForm.append("about", formData.about.trim());
    myForm.append("category", formData.category);
    myForm.append("price", formData.price);
    myForm.append("stock", formData.stock);

    for (let i = 0; i < formData.images.length; i++) {
      myForm.append("files", formData.images[i]);
    }

    try {
      const { data } = await axios.post(
        `${server}/api/product/new`,
        myForm,
        {
          headers: {
            token: Cookies.get("token"),
          },
        }
      );

      toast.success(
        data.message || "Product created successfully!"
      );

      setFormData({ ...initialFormData });
      setOpen(false);

      await fetchProducts();
    } catch (error) {
      console.error("Product creation error:", error);

      toast.error(
        error.response?.data?.message ||
          "Failed to create product. Please try again."
      );
    } finally {
      setCreating(false);
    }
  };

  // Import CSV file
  const importCsvHandler = async (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.name.toLowerCase().endsWith(".csv")) {
      toast.error("Please select a CSV file");
      e.target.value = "";
      return;
    }

    if (importing) return;

    setImporting(true);
    setImportResult(null);

    const csvForm = new FormData();
    csvForm.append("file", file);

    try {
      const { data } = await axios.post(
        `${server}/api/product/import`,
        csvForm,
        {
          headers: {
            token: Cookies.get("token"),
          },
        }
      );

      setImportResult(data);

      if (data.importedCount > 0) {
        toast.success(
          `${data.importedCount} products imported successfully`
        );
      }

      if (data.failedCount > 0) {
        toast.error(
          `${data.failedCount} products could not be imported`
        );
      }

      if (data.importedCount > 0) {
        setPage(1);
        await fetchProducts();
      }
    } catch (error) {
      console.error("CSV import error:", error);

      toast.error(
        error.response?.data?.message ||
          "CSV import failed. Please try again."
      );
    } finally {
      setImporting(false);
      e.target.value = "";
    }
  };

  const closeDialog = (value) => {
    if (creating) return;
    setOpen(value);
  };

  return (
    <div className="space-y-7">

      {/* Page Header */}
      <div className="flex flex-col justify-between gap-5 rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-7 lg:flex-row lg:items-center">

        <div className="flex items-start gap-4">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <Package className="h-7 w-7" />
          </div>

          <div>
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Product Inventory
            </h2>

            <p className="mt-1 text-sm text-muted-foreground">
              Manage your products, add new items and import inventory.
            </p>

            <div className="mt-3 flex items-center gap-2 text-xs text-muted-foreground">
              <Boxes className="h-4 w-4" />
              <span>
                {products?.length || 0} products on this page
              </span>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-wrap gap-3">

          <input
            ref={csvInputRef}
            type="file"
            accept=".csv,text/csv"
            onChange={importCsvHandler}
            className="hidden"
          />

          <Button
            type="button"
            variant="outline"
            onClick={() => csvInputRef.current?.click()}
            disabled={importing}
            className="h-11 gap-2 rounded-xl"
          >
            {importing ? (
              <>
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                Importing...
              </>
            ) : (
              <>
                <Upload className="h-4 w-4" />
                Import CSV
              </>
            )}
          </Button>

          <Button
            onClick={() => setOpen(true)}
            className="h-11 gap-2 rounded-xl px-5 shadow-sm"
          >
            <Plus className="h-5 w-5" />
            Add Product
          </Button>
        </div>
      </div>

      {/* Inventory Information */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

        <div className="flex items-center gap-4 rounded-2xl border border-border bg-card p-5">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-500/10 text-blue-600">
            <Package className="h-6 w-6" />
          </div>

          <div>
            <p className="text-sm text-muted-foreground">
              Products on current page
            </p>
            <h3 className="text-2xl font-bold">
              {products?.length || 0}
            </h3>
          </div>
        </div>

        <div className="flex items-center gap-4 rounded-2xl border border-border bg-card p-5">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-green-500/10 text-green-600">
            <FileSpreadsheet className="h-6 w-6" />
          </div>

          <div>
            <p className="text-sm text-muted-foreground">
              Inventory management
            </p>
            <h3 className="text-lg font-bold">
              Active
            </h3>
            <p className="text-xs text-muted-foreground">
              Product and CSV management
            </p>
          </div>
        </div>
      </div>

      {/* Add Product Dialog */}
      <Dialog open={open} onOpenChange={closeDialog}>
        <DialogContent className="max-h-[90vh] overflow-y-auto rounded-2xl sm:max-w-[520px]">

          <DialogHeader>
            <div className="mb-2 flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Plus className="h-6 w-6" />
            </div>

            <DialogTitle className="text-xl font-bold">
              Add New Product
            </DialogTitle>

            <DialogDescription>
              Enter product details to add an item to your NexCart store.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={submitHandler} className="mt-3 space-y-5">

            {/* Product Name */}
            <div className="space-y-2">
              <label className="text-sm font-medium">
                Product Name
              </label>

              <Input
                name="title"
                placeholder="Enter product name"
                value={formData.title}
                onChange={handleChange}
                required
                className="h-11 rounded-xl"
              />
            </div>

            {/* Description */}
            <div className="space-y-2">
              <label className="text-sm font-medium">
                Product Description
              </label>

              <textarea
                name="about"
                placeholder="Describe your product..."
                value={formData.about}
                onChange={handleChange}
                required
                rows={4}
                className="w-full resize-none rounded-xl border border-input bg-background px-3 py-3 text-sm outline-none transition focus:ring-2 focus:ring-primary"
              />
            </div>

            {/* Category */}
            <div className="space-y-2">
              <label className="text-sm font-medium">
                Category
              </label>

              <select
                name="category"
                value={formData.category}
                onChange={handleChange}
                required
                className="h-11 w-full rounded-xl border border-input bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-primary"
              >
                <option value="">
                  Select a category
                </option>

                {categories.map((category) => (
                  <option value={category} key={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>

            {/* Price and Stock */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

              <div className="space-y-2">
                <label className="text-sm font-medium">
                  Price (₹)
                </label>

                <Input
                  type="number"
                  name="price"
                  placeholder="Enter price"
                  min="0.01"
                  step="0.01"
                  value={formData.price}
                  onChange={handleChange}
                  required
                  className="h-11 rounded-xl"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">
                  Available Stock
                </label>

                <Input
                  type="number"
                  name="stock"
                  placeholder="Enter quantity"
                  min="0"
                  step="1"
                  value={formData.stock}
                  onChange={handleChange}
                  required
                  className="h-11 rounded-xl"
                />
              </div>
            </div>

            {/* Images */}
            <div className="space-y-2">
              <label className="text-sm font-medium">
                Product Images
              </label>

              <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-border bg-muted/30 px-4 py-6 text-center transition hover:border-primary/60 hover:bg-primary/5">

                <ImagePlus className="mb-2 h-8 w-8 text-primary" />

                <span className="text-sm font-semibold">
                  Choose product images
                </span>

                <span className="mt-1 text-xs text-muted-foreground">
                  Select one or multiple images
                </span>

                <Input
                  type="file"
                  name="images"
                  multiple
                  accept="image/*"
                  onChange={handleFileChange}
                  required
                  className="mt-3 h-auto max-w-full cursor-pointer rounded-lg text-xs"
                />
              </label>

              {formData.images?.length > 0 && (
                <p className="text-xs font-medium text-green-600">
                  {formData.images.length} image(s) selected
                </p>
              )}
            </div>

            {/* Submit */}
            <div className="flex gap-3 pt-2">
              <Button
                type="button"
                variant="outline"
                className="h-11 flex-1 rounded-xl"
                onClick={() => closeDialog(false)}
                disabled={creating}
              >
                Cancel
              </Button>

              <Button
                type="submit"
                className="h-11 flex-1 gap-2 rounded-xl"
                disabled={creating}
              >
                {creating ? (
                  <>
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                    Creating...
                  </>
                ) : (
                  <>
                    <Plus className="h-4 w-4" />
                    Create Product
                  </>
                )}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* CSV Import Results */}
      {importResult && (
        <div className="space-y-4 rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <FileSpreadsheet className="h-5 w-5" />
              </div>

              <div>
                <h3 className="font-bold">
                  CSV Import Results
                </h3>
                <p className="text-xs text-muted-foreground">
                  Summary of your latest import
                </p>
              </div>
            </div>

            <Button
              variant="ghost"
              size="icon"
              onClick={() => setImportResult(null)}
              aria-label="Close import results"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">

            <div className="rounded-xl border border-green-500/20 bg-green-500/5 p-4">
              <div className="flex items-center gap-2 text-green-600">
                <CheckCircle2 className="h-5 w-5" />
                <span className="text-sm font-medium">
                  Successfully Imported
                </span>
              </div>

              <p className="mt-2 text-3xl font-bold text-green-600">
                {importResult.importedCount}
              </p>
            </div>

            <div className="rounded-xl border border-red-500/20 bg-red-500/5 p-4">
              <div className="flex items-center gap-2 text-red-500">
                <AlertCircle className="h-5 w-5" />
                <span className="text-sm font-medium">
                  Failed Imports
                </span>
              </div>

              <p className="mt-2 text-3xl font-bold text-red-500">
                {importResult.failedCount}
              </p>
            </div>
          </div>

          {importResult.errors?.length > 0 && (
            <div className="space-y-2">
              <h4 className="text-sm font-semibold">
                Import Errors
              </h4>

              <div className="max-h-48 space-y-2 overflow-y-auto rounded-xl bg-muted/50 p-3">
                {importResult.errors.map((error, index) => (
                  <div
                    key={index}
                    className="rounded-lg border border-border bg-card p-3"
                  >
                    <p className="text-sm font-medium">
                      Row {error.row}: {error.title}
                    </p>

                    <p className="mt-1 text-xs text-muted-foreground">
                      {error.message}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Product Section Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-xl font-bold">
            Your Products
          </h3>

          <p className="mt-1 text-sm text-muted-foreground">
            View and manage products available in your store.
          </p>
        </div>

        {totalPages > 0 && (
          <span className="rounded-full bg-primary/10 px-3 py-1.5 text-xs font-semibold text-primary">
            Page {page} of {totalPages}
          </span>
        )}
      </div>

      {/* Products Grid */}
      {loading ? (
        <div className="flex min-h-[300px] items-center justify-center rounded-2xl border border-border bg-card">
          <Loading />
        </div>
      ) : (
        <>
          {products && products.length > 0 ? (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4">
              {products.map((product) => (
                <ProductCard
                  product={product}
                  key={product._id}
                  latest="no"
                />
              ))}
            </div>
          ) : (
            <div className="flex min-h-[350px] flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card px-5 text-center">

              <div className="mb-5 flex h-20 w-20 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                <Package className="h-10 w-10" />
              </div>

              <h3 className="text-xl font-bold">
                No Products Yet
              </h3>

              <p className="mt-2 max-w-sm text-sm text-muted-foreground">
                Your inventory is currently empty. Add your first product to start building your NexCart store.
              </p>

              <Button
                onClick={() => setOpen(true)}
                className="mt-6 gap-2 rounded-xl"
              >
                <Plus className="h-4 w-4" />
                Add Your First Product
              </Button>
            </div>
          )}
        </>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex flex-col items-center justify-between gap-3 border-t border-border pt-5 sm:flex-row">

          <p className="text-sm text-muted-foreground">
            Page {page} of {totalPages}
          </p>

          <Pagination className="mx-0 w-auto">
            <PaginationContent>

              {page > 1 && (
                <PaginationItem
                  className="cursor-pointer"
                  onClick={prevPage}
                >
                  <PaginationPrevious />
                </PaginationItem>
              )}

              {page < totalPages && (
                <PaginationItem
                  className="cursor-pointer"
                  onClick={nextPage}
                >
                  <PaginationNext />
                </PaginationItem>
              )}

            </PaginationContent>
          </Pagination>
        </div>
      )}
    </div>
  );
};

export default HomePage;
