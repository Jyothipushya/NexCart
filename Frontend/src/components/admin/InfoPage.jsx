
import { server } from "@/main";
import axios from "axios";
import Cookies from "js-cookie";
import React, { useEffect, useState } from "react";

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "../ui/card";

import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "../ui/chart";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Label,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import {
  CreditCard,
  Banknote,
  ShoppingBag,
  BarChart3,
  RefreshCw,
  AlertCircle,
} from "lucide-react";

import { Button } from "../ui/button";

const paymentColors = {
  online: "#3B82F6",
  cod: "#8B5CF6",
};

const InfoPage = () => {
  const [cod, setCod] = useState(0);
  const [online, setOnline] = useState(0);
  const [data, setData] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch analytics
  const fetchStats = async () => {
    setLoading(true);
    setError("");

    try {
      const { data: response } = await axios.get(
        `${server}/api/stats`,
        {
          headers: {
            token: Cookies.get("token"),
          },
        }
      );

      setCod(Number(response.cod) || 0);
      setOnline(Number(response.online) || 0);

      setData(
        Array.isArray(response.data)
          ? response.data.map((item) => ({
              ...item,
              sold: Number(item.sold) || 0,
            }))
          : []
      );
    } catch (error) {
      console.error("Statistics error:", error);

      setError(
        error.response?.data?.message ||
          "Unable to load analytics. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  // Payment calculations
  const totalPayments = cod + online;

  const onlinePercentage =
    totalPayments > 0
      ? ((online / totalPayments) * 100).toFixed(1)
      : "0.0";

  const codPercentage =
    totalPayments > 0
      ? ((cod / totalPayments) * 100).toFixed(1)
      : "0.0";

  const totalProductsSold = data.reduce(
    (total, product) => total + product.sold,
    0
  );

  const paymentData = [
    {
      method: "Online",
      users: online,
      fill: paymentColors.online,
    },
    {
      method: "Cash on Delivery",
      users: cod,
      fill: paymentColors.cod,
    },
  ];

  const paymentPercentage = [
    {
      method: "Online",
      percentage: Number(onlinePercentage),
      fill: paymentColors.online,
    },
    {
      method: "Cash on Delivery",
      percentage: Number(codPercentage),
      fill: paymentColors.cod,
    },
  ];

  const paymentChartConfig = {
    users: {
      label: "Orders",
    },
    percentage: {
      label: "Percentage",
    },
  };

  const percentageChartConfig = {
    percentage: {
      label: "Percentage",
    },
  };

  return (
    <div className="space-y-7">

      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <BarChart3 className="h-7 w-7" />
          </div>

          <div>
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Store Analytics
            </h2>

            <p className="mt-1 text-sm text-muted-foreground">
              Understand your payment trends and product performance.
            </p>
          </div>
        </div>

        <Button
          variant="outline"
          onClick={fetchStats}
          disabled={loading}
          className="gap-2 rounded-xl"
        >
          <RefreshCw
            className={`h-4 w-4 ${loading ? "animate-spin" : ""}`}
          />
          Refresh Analytics
        </Button>
      </div>

      {/* Error State */}
      {error && (
        <div className="flex flex-col gap-3 rounded-xl border border-red-500/20 bg-red-500/5 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <AlertCircle className="h-5 w-5 shrink-0 text-red-500" />
            <p className="text-sm text-red-500">{error}</p>
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={fetchStats}
          >
            Try Again
          </Button>
        </div>
      )}

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

        <Card className="rounded-2xl shadow-sm">
          <CardContent className="flex items-center justify-between p-5">
            <div>
              <p className="text-sm text-muted-foreground">
                Total Orders
              </p>

              <h3 className="mt-2 text-3xl font-bold">
                {loading ? "—" : totalPayments}
              </h3>

              <p className="mt-1 text-xs text-muted-foreground">
                Online + COD
              </p>
            </div>

            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <ShoppingBag className="h-6 w-6" />
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-2xl shadow-sm">
          <CardContent className="flex items-center justify-between p-5">
            <div>
              <p className="text-sm text-muted-foreground">
                Online Payments
              </p>

              <h3 className="mt-2 text-3xl font-bold">
                {loading ? "—" : online}
              </h3>

              <p className="mt-1 text-xs text-blue-600">
                {loading ? "—" : `${onlinePercentage}% of orders`}
              </p>
            </div>

            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-500/10 text-blue-600">
              <CreditCard className="h-6 w-6" />
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-2xl shadow-sm">
          <CardContent className="flex items-center justify-between p-5">
            <div>
              <p className="text-sm text-muted-foreground">
                Cash on Delivery
              </p>

              <h3 className="mt-2 text-3xl font-bold">
                {loading ? "—" : cod}
              </h3>

              <p className="mt-1 text-xs text-violet-600">
                {loading ? "—" : `${codPercentage}% of orders`}
              </p>
            </div>

            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-violet-500/10 text-violet-600">
              <Banknote className="h-6 w-6" />
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-2xl shadow-sm">
          <CardContent className="flex items-center justify-between p-5">
            <div>
              <p className="text-sm text-muted-foreground">
                Products Sold
              </p>

              <h3 className="mt-2 text-3xl font-bold">
                {loading ? "—" : totalProductsSold}
              </h3>

              <p className="mt-1 text-xs text-muted-foreground">
                Total units sold
              </p>
            </div>

            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-green-500/10 text-green-600">
              <BarChart3 className="h-6 w-6" />
            </div>
          </CardContent>
        </Card>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="h-[350px] animate-pulse rounded-2xl border border-border bg-muted/40"
            />
          ))}
        </div>
      ) : !error ? (
        <>
          {/* Payment Charts */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">

            {/* Payment Count */}
            <Card className="overflow-hidden rounded-2xl shadow-sm">
              <CardHeader>
                <CardTitle>
                  Payment Methods
                </CardTitle>

                <CardDescription>
                  Breakdown of online and cash-on-delivery orders.
                </CardDescription>
              </CardHeader>

              <CardContent>
                {totalPayments > 0 ? (
                  <ChartContainer
                    config={paymentChartConfig}
                    className="mx-auto aspect-square max-h-[280px]"
                  >
                    <PieChart>
                      <ChartTooltip
                        cursor={false}
                        content={
                          <ChartTooltipContent hideLabel />
                        }
                      />

                      <Pie
                        data={paymentData}
                        dataKey="users"
                        nameKey="method"
                        innerRadius={75}
                        outerRadius={110}
                        paddingAngle={4}
                        strokeWidth={3}
                      >
                        {paymentData.map((entry) => (
                          <Cell
                            key={entry.method}
                            fill={entry.fill}
                          />
                        ))}

                        <Label
                          content={({ viewBox }) => {
                            if (
                              viewBox &&
                              "cx" in viewBox &&
                              "cy" in viewBox
                            ) {
                              return (
                                <text
                                  x={viewBox.cx}
                                  y={viewBox.cy}
                                  textAnchor="middle"
                                  dominantBaseline="middle"
                                >
                                  <tspan
                                    x={viewBox.cx}
                                    y={viewBox.cy}
                                    className="fill-foreground text-2xl font-bold"
                                  >
                                    {totalPayments}
                                  </tspan>

                                  <tspan
                                    x={viewBox.cx}
                                    y={viewBox.cy + 22}
                                    className="fill-muted-foreground text-xs"
                                  >
                                    Total Orders
                                  </tspan>
                                </text>
                              );
                            }

                            return null;
                          }}
                        />
                      </Pie>
                    </PieChart>
                  </ChartContainer>
                ) : (
                  <div className="flex h-[280px] flex-col items-center justify-center text-center">
                    <CreditCard className="mb-3 h-10 w-10 text-muted-foreground" />
                    <p className="font-semibold">
                      No Payment Data
                    </p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      Payment information will appear here.
                    </p>
                  </div>
                )}
              </CardContent>

              <CardFooter className="flex flex-wrap justify-center gap-5 border-t border-border pt-5">
                <div className="flex items-center gap-2 text-sm">
                  <span className="h-3 w-3 rounded-full bg-blue-500" />
                  Online
                  <span className="font-bold">{online}</span>
                </div>

                <div className="flex items-center gap-2 text-sm">
                  <span className="h-3 w-3 rounded-full bg-violet-500" />
                  COD
                  <span className="font-bold">{cod}</span>
                </div>
              </CardFooter>
            </Card>

            {/* Payment Percentage */}
            <Card className="overflow-hidden rounded-2xl shadow-sm">
              <CardHeader>
                <CardTitle>
                  Payment Percentage
                </CardTitle>

                <CardDescription>
                  Percentage distribution of payment methods.
                </CardDescription>
              </CardHeader>

              <CardContent>
                {totalPayments > 0 ? (
                  <ChartContainer
                    config={percentageChartConfig}
                    className="mx-auto aspect-square max-h-[280px]"
                  >
                    <PieChart>
                      <ChartTooltip
                        cursor={false}
                        content={
                          <ChartTooltipContent
                            formatter={(value) => `${value}%`}
                          />
                        }
                      />

                      <Pie
                        data={paymentPercentage}
                        dataKey="percentage"
                        nameKey="method"
                        innerRadius={75}
                        outerRadius={110}
                        paddingAngle={4}
                        strokeWidth={3}
                      >
                        {paymentPercentage.map((entry) => (
                          <Cell
                            key={entry.method}
                            fill={entry.fill}
                          />
                        ))}

                        <Label
                          content={({ viewBox }) => {
                            if (
                              viewBox &&
                              "cx" in viewBox &&
                              "cy" in viewBox
                            ) {
                              return (
                                <text
                                  x={viewBox.cx}
                                  y={viewBox.cy}
                                  textAnchor="middle"
                                  dominantBaseline="middle"
                                >
                                  <tspan
                                    x={viewBox.cx}
                                    y={viewBox.cy}
                                    className="fill-foreground text-2xl font-bold"
                                  >
                                    100%
                                  </tspan>

                                  <tspan
                                    x={viewBox.cx}
                                    y={viewBox.cy + 22}
                                    className="fill-muted-foreground text-xs"
                                  >
                                    Distribution
                                  </tspan>
                                </text>
                              );
                            }

                            return null;
                          }}
                        />
                      </Pie>
                    </PieChart>
                  </ChartContainer>
                ) : (
                  <div className="flex h-[280px] flex-col items-center justify-center text-center">
                    <BarChart3 className="mb-3 h-10 w-10 text-muted-foreground" />
                    <p className="font-semibold">
                      No Percentage Data
                    </p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      Percentages will appear after orders are placed.
                    </p>
                  </div>
                )}
              </CardContent>

              <CardFooter className="flex flex-wrap justify-center gap-5 border-t border-border pt-5">
                <div className="flex items-center gap-2 text-sm">
                  <span className="h-3 w-3 rounded-full bg-blue-500" />
                  Online
                  <span className="font-bold">
                    {onlinePercentage}%
                  </span>
                </div>

                <div className="flex items-center gap-2 text-sm">
                  <span className="h-3 w-3 rounded-full bg-violet-500" />
                  COD
                  <span className="font-bold">
                    {codPercentage}%
                  </span>
                </div>
              </CardFooter>
            </Card>
          </div>

          {/* Products Sold Chart */}
          <Card className="overflow-hidden rounded-2xl shadow-sm">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <BarChart3 className="h-5 w-5" />
                </div>

                <div>
                  <CardTitle>
                    Product Performance
                  </CardTitle>

                  <CardDescription>
                    Number of units sold for each product.
                  </CardDescription>
                </div>
              </div>
            </CardHeader>

            <CardContent>
              {data.length > 0 ? (
                <div className="h-[350px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={data}
                      margin={{
                        top: 15,
                        right: 15,
                        left: 0,
                        bottom: 10,
                      }}
                    >
                      <CartesianGrid
                        strokeDasharray="3 3"
                        vertical={false}
                        className="stroke-border"
                      />

                      <XAxis
                        dataKey="name"
                        tickLine={false}
                        axisLine={false}
                        tickMargin={10}
                        tick={{ fontSize: 11 }}
                        interval={0}
                        angle={-20}
                        textAnchor="end"
                        height={65}
                      />

                      <YAxis
                        allowDecimals={false}
                        tickLine={false}
                        axisLine={false}
                        tick={{ fontSize: 12 }}
                      />

                      <Tooltip
                        cursor={{
                          fill: "rgba(148, 163, 184, 0.12)",
                        }}
                        content={({ active, payload }) => {
                          if (active && payload?.length) {
                            const product = payload[0].payload;

                            return (
                              <div className="rounded-xl border border-border bg-card p-3 shadow-lg">
                                <p className="text-sm font-semibold">
                                  {product.name}
                                </p>

                                <p className="mt-1 text-sm text-primary">
                                  Sold: {product.sold} units
                                </p>
                              </div>
                            );
                          }

                          return null;
                        }}
                      />

                      <Bar
                        dataKey="sold"
                        fill="#3B82F6"
                        radius={[7, 7, 0, 0]}
                        maxBarSize={55}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <div className="flex h-[300px] flex-col items-center justify-center text-center">
                  <ShoppingBag className="mb-3 h-10 w-10 text-muted-foreground" />

                  <p className="font-semibold">
                    No Product Sales Yet
                  </p>

                  <p className="mt-1 text-sm text-muted-foreground">
                    Product sales data will appear here when customers make purchases.
                  </p>
                </div>
              )}
            </CardContent>

            <CardFooter className="border-t border-border pt-4">
              <p className="text-xs text-muted-foreground">
                Hover over a bar to view the product name and units sold.
              </p>
            </CardFooter>
          </Card>
        </>
      ) : null}
    </div>
  );
};

export default InfoPage;
