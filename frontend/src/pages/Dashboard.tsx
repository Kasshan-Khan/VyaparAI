import { useState, useMemo, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "@/components/Navbar";
import { useAuth } from "@/lib/auth";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { motion } from "framer-motion";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Upload,
  TrendingUp,
  TrendingDown,
  FileText,
  ShieldAlert,
  IndianRupee,
  Search,
  ArrowUpDown,
  Filter,
  ShoppingCart,
  Package,
  Eye,
  Download,
  BarChart3,
  Clock,
  Brain,
} from "lucide-react";
import { toast } from "@/hooks/use-toast";

// Mock invoice data
const mockInvoices = [
  { id: "INV-001", vendor: "Reliance Industries", type: "Purchase", amount: 245000, date: "2026-02-01", status: "Verified", riskScore: 12, anomalyType: "None" },
  { id: "INV-002", vendor: "Tata Motors", type: "Sales", amount: 520000, date: "2026-02-02", status: "Pending", riskScore: 45, anomalyType: "Unusual Volume" },
  { id: "INV-003", vendor: "Infosys Ltd", type: "Purchase", amount: 180000, date: "2026-01-30", status: "Flagged", riskScore: 87, anomalyType: "Duplicate Invoice" },
  { id: "INV-004", vendor: "Wipro Technologies", type: "Sales", amount: 340000, date: "2026-01-28", status: "Verified", riskScore: 8, anomalyType: "None" },
  { id: "INV-005", vendor: "Mahindra & Mahindra", type: "Purchase", amount: 420000, date: "2026-01-25", status: "Under Review", riskScore: 62, anomalyType: "Weekend Transaction" },
  { id: "INV-006", vendor: "HCL Technologies", type: "Sales", amount: 890000, date: "2026-01-22", status: "Verified", riskScore: 5, anomalyType: "None" },
  { id: "INV-007", vendor: "Bajaj Finance", type: "Purchase", amount: 156000, date: "2026-01-20", status: "Flagged", riskScore: 91, anomalyType: "High Value Outlier" },
  { id: "INV-008", vendor: "Adani Enterprises", type: "Sales", amount: 675000, date: "2026-01-18", status: "Pending", riskScore: 38, anomalyType: "New Vendor" },
  { id: "INV-009", vendor: "Sun Pharma", type: "Purchase", amount: 298000, date: "2026-01-15", status: "Verified", riskScore: 15, anomalyType: "None" },
  { id: "INV-010", vendor: "Larsen & Toubro", type: "Sales", amount: 1120000, date: "2026-01-12", status: "Under Review", riskScore: 55, anomalyType: "Benford's Law" },
];

type SortField = "_id" | "vendor" | "amount" | "invoiceDate" | "riskScore";
type SortDir = "asc" | "desc";

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.05
    }
  }
};

const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: "easeOut" as const } }
};

const Dashboard = () => {
  const { isLoggedIn, user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isLoggedIn) {
      navigate("/login");
    }
  }, [isLoggedIn, navigate]);

  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<"All" | "Sales" | "Purchase">("All");
  const [sortField, setSortField] = useState<SortField>("invoiceDate" as any); // invoiceDate is not in strict SortField yet, need to update type or map it
  const [sortDir, setSortDir] = useState<SortDir>("desc");

  const toggleSort = (field: SortField | "_id") => {
    if (sortField === field) {
      setSortDir(sortDir === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDir("desc");
    }
  };

  const [invoices, setInvoices] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchInvoices = async () => {
    try {
      const data = await api.getInvoices();
      setInvoices(data);
    } catch (error) {
      console.error("Failed to fetch invoices:", error);
      toast({
        title: "Error fetching invoices",
        description: "Could not load invoice data.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isLoggedIn) {
      fetchInvoices();
    }
  }, [isLoggedIn]);

  const filteredInvoices = useMemo(() => {
    let data = [...invoices];

    if (typeFilter !== "All") {
      data = data.filter((inv) => inv.type === typeFilter);
    }

    if (search.trim()) {
      const q = search.toLowerCase();
      data = data.filter(
        (inv) =>
          (inv._id && inv._id.toLowerCase().includes(q)) ||
          (inv.vendor && inv.vendor.toLowerCase().includes(q)) ||
          (inv.status && inv.status.toLowerCase().includes(q))
      );
    }

    data.sort((a, b) => {
      const aVal = a[sortField];
      const bVal = b[sortField];
      if (typeof aVal === "number" && typeof bVal === "number") {
        return sortDir === "asc" ? aVal - bVal : bVal - aVal;
      }
      return sortDir === "asc"
        ? String(aVal).localeCompare(String(bVal))
        : String(bVal).localeCompare(String(aVal));
    });

    return data;
  }, [invoices, search, typeFilter, sortField, sortDir]);

  const totalSales = invoices
    .filter((i) => i.type === "Sales")
    .reduce((sum, i) => sum + (i.amount || 0), 0);
  const totalPurchases = invoices
    .filter((i) => i.type === "Purchase")
    .reduce((sum, i) => sum + (i.amount || 0), 0);
  const flaggedCount = invoices.filter((i) => (i.riskScore || 0) >= 70).length;
  const pendingCount = invoices.filter(
    (i) => i.status === "Pending" || i.status === "Under Review" || i.status === "Processing"
  ).length;

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadType, setUploadType] = useState<"Sales" | "Purchase">("Sales");
  const [selectedInvoice, setSelectedInvoice] = useState<any>(null);

  const handleUploadClick = (type: "Sales" | "Purchase") => {
    console.log("Upload clicked for:", type); // DEBUG LOG
    setUploadType(type);
    if (fileInputRef.current) {
      console.log("Triggering file input click"); // DEBUG LOG
      fileInputRef.current.click();
    } else {
      console.error("File input ref is null"); // DEBUG LOG
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    // Reset input so same files can be selected again if needed
    // Store files first because clearing value clears the file list
    const fileList = Array.from(files);
    e.target.value = "";

    toast({
      title: "Upload Started",
      description: `Uploading ${fileList.length} files as ${uploadType} Invoices...`,
    });

    let successCount = 0;
    let failCount = 0;

    // Process files sequentially to avoid overwhelming the server/browser
    for (const file of fileList) {
      try {
        toast({
          title: "Uploading...",
          description: `Processing ${file.name}...`,
        });

        await api.uploadInvoice(file, uploadType);
        successCount++;

      } catch (error: any) {
        console.error(`Failed to upload ${file.name}:`, error);
        failCount++;
        toast({
          title: "Upload Failed",
          description: `Could not upload ${file.name}: ${error.message}`,
          variant: "destructive",
        });
      }
    }

    // Final summary toast
    if (successCount > 0) {
      toast({
        title: "Upload Complete",
        description: `Successfully uploaded ${successCount} invoices.${failCount > 0 ? ` (${failCount} failed)` : ""}`,
        variant: failCount > 0 ? "default" : "default", // or success variant if available
      });
      // Refresh invoice list
      fetchInvoices();
    } else if (failCount > 0) {
      toast({
        title: "Upload Failed",
        description: "All file uploads failed.",
        variant: "destructive",
      });
    }
  };

  const getRiskBadge = (score: number) => {
    return (
      <div className="flex items-center gap-2">
        <div className="h-1.5 w-16 overflow-hidden rounded-full bg-secondary">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${score}%` }}
            transition={{ duration: 1, ease: "easeOut" }}
            className={`h-full ${score >= 70 ? 'bg-destructive' : score >= 40 ? 'bg-warning' : 'bg-success'}`}
          />
        </div>
        <span className={`text-xs font-semibold ${score >= 70 ? 'text-destructive' : score >= 40 ? 'text-warning' : 'text-success'}`}>
          {score}/100
        </span>
      </div>
    );
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "Verified":
        return <Badge variant="outline" className="border-success/30 text-success bg-success/5">Verified</Badge>;
      case "Flagged":
        return <Badge variant="outline" className="border-destructive/30 text-destructive bg-destructive/5">Flagged</Badge>;
      case "Under Review":
        return <Badge variant="outline" className="border-warning/30 text-warning bg-warning/5">Under Review</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  if (!isLoggedIn) return null;

  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      {/* Background Gradients */}
      <div className="fixed inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-primary/10 via-background to-background" />
      <div className="fixed inset-0 -z-10 bg-[radial-gradient(ellipse_at_bottom_left,_var(--tw-gradient-stops))] from-accent/5 via-background to-background" />

      <Navbar />

      <motion.main
        variants={container}
        initial="hidden"
        animate="show"
        className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8"
      >
        {/* Welcome */}
        <motion.div variants={item} className="mb-8">
          <h1 className="text-3xl font-bold text-foreground sm:text-4xl tracking-tight">
            Welcome back, {user?.ownerName || "User"}
          </h1>
          <p className="mt-1 text-muted-foreground">
            {user?.businessName} — Here's your audit overview
          </p>
        </motion.div>

        {/* Stats Cards */}
        <motion.div variants={item} className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card className="rounded-xl border border-white/10 bg-card/50 backdrop-blur-xl shadow-lg transition-all hover:scale-[1.02] hover:shadow-xl">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-semibold text-muted-foreground">Total Sales</CardTitle>
              <div className="p-2 rounded-full bg-emerald-500/10">
                <TrendingUp className="h-4 w-4 text-emerald-500" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-1 text-2xl font-bold text-foreground">
                <IndianRupee className="h-5 w-5" />
                {(totalSales / 100000).toFixed(1)}L
              </div>
              <p className="mt-1 text-xs font-medium text-emerald-500 bg-emerald-500/10 inline-block px-1.5 py-0.5 rounded">+12.5% vs last month</p>
            </CardContent>
          </Card>

          <Card className="rounded-xl border border-white/10 bg-card/50 backdrop-blur-xl shadow-lg transition-all hover:scale-[1.02] hover:shadow-xl">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-semibold text-muted-foreground">Total Purchases</CardTitle>
              <div className="p-2 rounded-full bg-cyan-500/10">
                <TrendingDown className="h-4 w-4 text-cyan-500" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-1 text-2xl font-bold text-foreground">
                <IndianRupee className="h-5 w-5" />
                {(totalPurchases / 100000).toFixed(1)}L
              </div>
              <p className="mt-1 text-xs font-medium text-muted-foreground bg-muted inline-block px-1.5 py-0.5 rounded">-3.2% vs last month</p>
            </CardContent>
          </Card>

          <Card className="rounded-xl border border-white/10 bg-card/50 backdrop-blur-xl shadow-lg transition-all hover:scale-[1.02] hover:shadow-xl">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-semibold text-muted-foreground">Flagged Invoices</CardTitle>
              <div className="p-2 rounded-full bg-red-500/10">
                <ShieldAlert className="h-4 w-4 text-red-500" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-foreground">{flaggedCount}</div>
              <p className="mt-1 text-xs font-medium text-red-500 bg-red-500/10 inline-block px-1.5 py-0.5 rounded">Requires attention</p>
            </CardContent>
          </Card>

          <Card className="rounded-xl border border-white/10 bg-card/50 backdrop-blur-xl shadow-lg transition-all hover:scale-[1.02] hover:shadow-xl">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-semibold text-muted-foreground">Pending Review</CardTitle>
              <div className="p-2 rounded-full bg-amber-500/10">
                <Clock className="h-4 w-4 text-amber-500" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-foreground">{pendingCount}</div>
              <p className="mt-1 text-xs font-medium text-amber-500 bg-amber-500/10 inline-block px-1.5 py-0.5 rounded">Awaiting verification</p>
            </CardContent>
          </Card>
        </motion.div>

        {/* AI Insights Section */}
        <motion.div variants={item} className="mb-8">
          <h2 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
            <Brain className="h-5 w-5 text-primary" />
            AI Insights
          </h2>
          <div className="grid gap-4 sm:grid-cols-3">
            {[
              { text: "Vendor X shows 32% increase in invoice value this quarter.", color: "border-l-4 border-l-cyan-500", highlight: "32% increase", highlightColor: "text-cyan-500" },
              { text: "Duplicate invoice pattern detected across 3 vendors.", color: "border-l-4 border-l-red-500", highlight: "3 vendors", highlightColor: "text-red-500" },
              { text: "High anomaly spike this month (+15% vs avg).", color: "border-l-4 border-l-amber-500", highlight: "+15%", highlightColor: "text-amber-500" }
            ].map((insight, i) => (
              <Card key={i} className={`rounded-lg bg-card border-border shadow-sm hover:shadow-md transition-shadow ${insight.color}`}>
                <CardContent className="pt-6">
                  <p className="text-sm font-medium text-foreground leading-relaxed">
                    {insight.text.split(insight.highlight)[0]}
                    <span className={`font-bold ${insight.highlightColor}`}>{insight.highlight}</span>
                    {insight.text.split(insight.highlight)[1]}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </motion.div>

        {/* Upload Section */}
        <motion.div variants={item} className="mb-8 grid gap-4 sm:grid-cols-2">
          <Card
            className="cursor-pointer border-dashed border-2 border-primary/20 bg-primary/5 transition-all hover:border-primary/50 hover:bg-primary/10 active:scale-[0.99] rounded-xl"
            onClick={() => handleUploadClick("Sales")}
          >
            <CardContent className="flex flex-col items-center justify-center py-10">
              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 shadow-inner">
                <ShoppingCart className="h-7 w-7 text-primary" />
              </div>
              <h3 className="text-lg font-semibold text-foreground">Upload Sales Invoice</h3>
              <p className="mt-1 text-sm text-muted-foreground text-center">
                Drag & drop or click to upload PDF, Excel, CSV
              </p>
              <Button className="mt-4 gap-2 rounded-full px-6" size="sm">
                <Upload className="h-4 w-4" />
                Select File
              </Button>
            </CardContent>
          </Card>

          <Card
            className="cursor-pointer border-dashed border-2 border-accent/20 bg-accent/5 transition-all hover:border-accent/50 hover:bg-accent/10 active:scale-[0.99] rounded-xl"
            onClick={() => handleUploadClick("Purchase")}
          >
            <CardContent className="flex flex-col items-center justify-center py-10">
              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-accent/10 shadow-inner">
                <Package className="h-7 w-7 text-accent" />
              </div>
              <h3 className="text-lg font-semibold text-foreground">Upload Purchase Invoice</h3>
              <p className="mt-1 text-sm text-muted-foreground text-center">
                Drag & drop or click to upload PDF, Excel, CSV
              </p>
              <Button className="mt-4 gap-2 rounded-full px-6 bg-accent text-accent-foreground hover:bg-accent/90" size="sm">
                <Upload className="h-4 w-4" />
                Select File
              </Button>
            </CardContent>
          </Card>
        </motion.div>

        {/* Invoice Table */}
        <motion.div variants={item}>
          <Card className="rounded-xl border border-white/10 bg-card/80 backdrop-blur-xl shadow-sm overflow-hidden">
            <CardHeader>
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <FileText className="h-5 w-5 text-primary" />
                    Invoice Status
                  </CardTitle>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {filteredInvoices.length} invoices found
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      placeholder="Search invoices..."
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      className="h-9 w-56 pl-9 bg-background/50"
                    />
                  </div>
                  <div className="flex items-center gap-1 rounded-md border border-border bg-muted/30 p-1">
                    <Filter className="ml-2 h-4 w-4 text-muted-foreground" />
                    {(["All", "Sales", "Purchase"] as const).map((f) => (
                      <button
                        key={f}
                        onClick={() => setTypeFilter(f)}
                        className={`rounded px-3 py-1 text-xs font-medium transition-all ${typeFilter === f
                          ? "bg-background text-foreground shadow-sm"
                          : "text-muted-foreground hover:text-foreground"
                          }`}
                      >
                        {f}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </CardHeader>
            <CardContent className="px-0">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/30 hover:bg-muted/30">
                      {["Invoice ID", "Vendor", "Customer", "Type", "Amount", "Date", "Status", "Anomaly Type", "Risk Score", "Actions"].map((head, i) => (
                        <TableHead key={i}>
                          {i < 6 || i === 8 ? (
                            <button
                              className="flex items-center gap-1 font-semibold text-foreground/80 hover:text-foreground transition-colors"
                              onClick={() => [0, 1, 3, 4, 7].includes(i) && toggleSort(
                                ["id", "vendor", "", "amount", "date", "", "", "riskScore"][i] as SortField
                              )}
                            >
                              {head} <ArrowUpDown className="h-3 w-3 opacity-50" />
                            </button>
                          ) : (
                            <span className="font-semibold text-foreground/80">{head}</span>
                          )}
                        </TableHead>
                      ))}
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredInvoices.map((inv) => (
                      <TableRow
                        key={inv._id || inv.id}
                        className={`transition-colors hover:bg-muted/30 ${inv.riskScore >= 70 ? "bg-destructive/5 hover:bg-destructive/10" : ""}`}
                      >
                        <TableCell className="font-mono text-sm font-medium">
                          {inv.invoice_id || inv.id || String(inv._id).substring(0, 8).toUpperCase()}
                        </TableCell>
                        <TableCell className="font-medium">{inv.vendor}</TableCell>
                        <TableCell className="font-medium text-muted-foreground">{inv.customer || "-"}</TableCell>
                        <TableCell>
                          <Badge variant="secondary" className="text-xs bg-muted/50">
                            {inv.type}
                          </Badge>
                        </TableCell>
                        <TableCell className="font-bold text-foreground/90">
                          ₹{inv.amount?.toLocaleString("en-IN") || 0}
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {inv.createdAt
                            ? new Date(inv.createdAt).toLocaleDateString()
                            : inv.date}
                        </TableCell>
                        <TableCell>{getStatusBadge(inv.status)}</TableCell>
                        <TableCell className="text-xs font-medium text-muted-foreground">{inv.anomalyType}</TableCell>
                        <TableCell>{getRiskBadge(inv.riskScore || 0)}</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1">
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 text-muted-foreground hover:text-foreground"
                              onClick={() =>
                                toast({ title: "View Invoice", description: `Viewing ${inv.id}` })
                              }
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 text-muted-foreground hover:text-foreground"
                              onClick={() =>
                                toast({ title: "Download", description: `Downloading ${inv.id}` })
                              }
                            >
                              <Download className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 text-muted-foreground hover:text-foreground"
                              onClick={() => setSelectedInvoice(inv)}
                            >
                              <BarChart3 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </motion.main>
      <input
        type="file"
        multiple
        ref={fileInputRef}
        className="hidden"
        accept=".pdf,.doc,.docx,.xls,.xlsx,.csv,.jpg,.jpeg,.png"
        onChange={handleFileChange}
      />

      {/* Audit Report Dialog */}
      <Dialog open={!!selectedInvoice} onOpenChange={(open) => !open && setSelectedInvoice(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <ShieldAlert className={`h-5 w-5 ${(selectedInvoice?.riskScore || 0) >= 70 ? "text-destructive" :
                (selectedInvoice?.riskScore || 0) >= 40 ? "text-warning" : "text-success"
                }`} />
              Audit Report: {selectedInvoice?.invoice_id || "Unknown Invoice"}
            </DialogTitle>
            <DialogDescription>
              Risk assessment for {selectedInvoice?.vendor}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2">
            {/* Score Display */}
            <div className="flex items-center justify-between rounded-lg border p-3 bg-muted/30">
              <span className="text-sm font-medium">Risk Score</span>
              <div className="flex items-center gap-2">
                <span className={`text-2xl font-bold ${(selectedInvoice?.riskScore || 0) >= 70 ? "text-destructive" :
                  (selectedInvoice?.riskScore || 0) >= 40 ? "text-warning" : "text-success"
                  }`}>
                  {selectedInvoice?.riskScore || 0}/100
                </span>
                <Badge variant="outline" className={`${(selectedInvoice?.riskScore || 0) >= 70 ? "border-destructive text-destructive" :
                  (selectedInvoice?.riskScore || 0) >= 40 ? "border-warning text-warning" : "border-success text-success"
                  }`}>
                  {selectedInvoice?.riskLevel || "Low"}
                </Badge>
              </div>
            </div>

            {/* Reasons */}
            <div className="space-y-2">
              <h4 className="text-sm font-semibold">Analysis</h4>
              {(selectedInvoice?.riskScore || 0) <= 30 ? (
                <div className="rounded-md bg-success/10 p-3 text-sm text-success flex items-center gap-2">
                  <div className="h-2 w-2 rounded-full bg-success" />
                  Low Risk - Everything normal
                </div>
              ) : (
                <ul className="space-y-2">
                  {selectedInvoice?.riskReasons && selectedInvoice.riskReasons.length > 0 ? (
                    selectedInvoice.riskReasons.map((reason: string, idx: number) => (
                      <li key={idx} className="rounded-md bg-destructive/5 p-2 text-sm text-destructive border border-destructive/10 flex items-start gap-2">
                        <span className="mt-1 h-1.5 w-1.5 rounded-full bg-destructive shrink-0" />
                        {reason}
                      </li>
                    ))
                  ) : (
                    <li className="text-sm text-muted-foreground">High risk detected but no specific reasons found.</li>
                  )}
                </ul>
              )}
            </div>

            {/* Breakdown if needed, or keep it simple as requested */}
          </div>

          <DialogFooter className="sm:justify-start">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setSelectedInvoice(null)}
            >
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};
export default Dashboard;
