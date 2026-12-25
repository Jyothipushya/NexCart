
import Loading from "@/components/Loading";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { server } from "@/main";
import axios from "axios";
import Cookies from "js-cookie";
import {
  ArrowLeft,
  ArrowRight,
  MapPin,
  MapPinned,
  Plus,
  ShieldCheck,
  Trash,
  Truck,
} from "lucide-react";
import React, { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Link } from "react-router-dom";

const Checkout = () => {
  const [address, setAddress] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [adding, setAdding] = useState(false);

  const [newAddress, setNewAddress] = useState({
    address: "",
    phone: "",
  });

  async function fetchAddress() {
    try {
      const { data } = await axios.get(`${server}/api/address/all`, {
        headers: {
          token: Cookies.get("token"),
        },
      });

      setAddress(data);
    } catch (error) {
      console.log(error);
      toast.error(
        error.response?.data?.message || "Unable to load addresses"
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchAddress();
  }, []);

  const handleAddAddress = async () => {
    if (!newAddress.address.trim() || !newAddress.phone.trim()) {
      toast.error("Please enter both address and phone number");
      return;
    }

    if (!/^\d{10}$/.test(newAddress.phone.trim())) {
      toast.error("Please enter a valid 10-digit phone number");
      return;
    }

    try {
      setAdding(true);

      const { data } = await axios.post(
        `${server}/api/address/new`,
        {
          address: newAddress.address.trim(),
          phone: newAddress.phone.trim(),
        },
        {
          headers: {
            token: Cookies.get("token"),
          },
        }
      );

      if (data.message) {
        toast.success(data.message);

        setNewAddress({
          address: "",
          phone: "",
        });

        setModalOpen(false);
        await fetchAddress();
      }
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Unable to add address"
      );
    } finally {
      setAdding(false);
    }
  };

  const deleteHandler = async (id) => {
    if (confirm("Are you sure you want to delete this address?")) {
      try {
        const { data } = await axios.delete(
          `${server}/api/address/${id}`,
          {
            headers: {
              token: Cookies.get("token"),
            },
          }
        );

        toast.success(data.message);
        await fetchAddress();
      } catch (error) {
        toast.error(
          error.response?.data?.message || "Unable to delete address"
        );
      }
    }
  };

  return (
    <div className="qc-page min-h-[70vh] py-8 sm:py-12">
      <div className="qc-container">
        <div className="max-w-5xl mx-auto">
          <Link
            to="/cart"
            className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors mb-6"
          >
            <ArrowLeft size={16} />
            Back to Cart
          </Link>

          <div className="mb-8">
            <div className="flex items-center gap-3 mb-2">
              <div className="h-11 w-11 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                <MapPinned size={22} />
              </div>

              <div>
                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
                  Checkout
                </h1>
                <p className="text-sm text-muted-foreground mt-1">
                  Select where you want your order delivered.
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-[1fr_280px] gap-8 items-start">
            <section>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
                <div>
                  <h2 className="text-lg font-semibold">
                    Delivery Address
                  </h2>
                  <p className="text-sm text-muted-foreground">
                    Choose a saved address for your order.
                  </p>
                </div>

                <Button
                  onClick={() => setModalOpen(true)}
                  className="gap-2"
                >
                  <Plus size={17} />
                  Add New Address
                </Button>
              </div>

              {loading ? (
                <div className="qc-card p-10 flex justify-center">
                  <Loading />
                </div>
              ) : address.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {address.map((item) => (
                    <div
                      key={item._id}
                      className="qc-card p-5 flex flex-col justify-between gap-5 hover:shadow-md transition-shadow"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-3 mb-4">
                          <div className="h-10 w-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
                            <MapPin size={20} />
                          </div>

                          <Button
                            variant="ghost"
                            size="icon"
                            className="text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                            onClick={() => deleteHandler(item._id)}
                            aria-label="Delete address"
                          >
                            <Trash size={18} />
                          </Button>
                        </div>

                        <h3 className="font-semibold mb-2">
                          Delivery Address
                        </h3>

                        <p className="text-sm text-muted-foreground leading-relaxed break-words">
                          {item.address}
                        </p>

                        <p className="text-sm mt-3">
                          <span className="text-muted-foreground">
                            Phone:
                          </span>{" "}
                          <span className="font-medium">{item.phone}</span>
                        </p>
                      </div>

                      <Link
                        to={`/payment/${item._id}`}
                        className="block"
                      >
                        <Button className="w-full gap-2">
                          Deliver to this Address
                          <ArrowRight size={17} />
                        </Button>
                      </Link>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="qc-card p-10 text-center">
                  <div className="mx-auto h-16 w-16 rounded-full bg-muted flex items-center justify-center mb-4">
                    <MapPin size={28} className="text-muted-foreground" />
                  </div>

                  <h3 className="text-lg font-semibold mb-2">
                    No Addresses Yet
                  </h3>

                  <p className="text-sm text-muted-foreground mb-5">
                    Add your delivery address to continue with checkout.
                  </p>

                  <Button
                    onClick={() => setModalOpen(true)}
                    className="gap-2"
                  >
                    <Plus size={17} />
                    Add Your First Address
                  </Button>
                </div>
              )}
            </section>

            <aside className="qc-card p-5">
              <h3 className="font-semibold text-lg mb-5">
                Shopping Benefits
              </h3>

              <div className="space-y-5">
                <div className="flex items-start gap-3">
                  <div className="h-9 w-9 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
                    <Truck size={19} />
                  </div>

                  <div>
                    <p className="text-sm font-medium">
                      Reliable Delivery
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Your order will be delivered to your selected address.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="h-9 w-9 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
                    <ShieldCheck size={19} />
                  </div>

                  <div>
                    <p className="text-sm font-medium">
                      Secure Checkout
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Choose your preferred payment method on the next page.
                    </p>
                  </div>
                </div>
              </div>

              <div className="border-t border-border mt-5 pt-4">
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Please make sure your address and phone number are correct
                  before continuing.
                </p>
              </div>
            </aside>
          </div>
        </div>
      </div>

      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-xl">
              Add New Address
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <label className="text-sm font-medium">
                Full Delivery Address
              </label>

              <Input
                placeholder="House number, street, city, PIN code"
                value={newAddress.address}
                onChange={(e) =>
                  setNewAddress({
                    ...newAddress,
                    address: e.target.value,
                  })
                }
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">
                Phone Number
              </label>

              <Input
                type="tel"
                inputMode="numeric"
                maxLength={10}
                placeholder="Enter 10-digit phone number"
                value={newAddress.phone}
                onChange={(e) =>
                  setNewAddress({
                    ...newAddress,
                    phone: e.target.value.replace(/\D/g, "").slice(0, 10),
                  })
                }
              />
            </div>
          </div>

          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              onClick={() => setModalOpen(false)}
              disabled={adding}
            >
              Cancel
            </Button>

            <Button onClick={handleAddAddress} disabled={adding}>
              {adding ? "Adding..." : "Save Address"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Checkout;
