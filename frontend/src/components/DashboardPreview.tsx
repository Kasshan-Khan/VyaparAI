import { useRef, useEffect, useState } from "react";
import {
    TrendingUp,
    TrendingDown,
    AlertCircle,
    Clock,
    Search,
    FileText,
    ShoppingCart,
    Package,
    Upload,
    MoreHorizontal,
    Eye,
    Download,
    BarChart3
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { motion } from "framer-motion";
import { useTheme } from "./theme-provider";

// Exact data from the screenshot
const invoiceData = [
    { id: "INV-002", vendor: "Tata Motors", type: "Sales", amount: "₹5,20,000", date: "2026-02-02", status: "Pending", anomaly: "Unusual Volume", score: 45, color: "orange" },
    { id: "INV-001", vendor: "Reliance Industries", type: "Purchase", amount: "₹2,45,000", date: "2026-02-01", status: "Verified", anomaly: "None", score: 12, color: "green" },
    { id: "INV-003", vendor: "Infosys Ltd", type: "Purchase", amount: "₹1,80,000", date: "2026-01-30", status: "Flagged", anomaly: "Duplicate Invoice", score: 87, color: "red" },
    { id: "INV-004", vendor: "Wipro Technologies", type: "Sales", amount: "₹3,40,000", date: "2026-01-28", status: "Verified", anomaly: "None", score: 8, color: "green" },
    { id: "INV-005", vendor: "Mahindra & Mahindra", type: "Purchase", amount: "₹4,20,000", date: "2026-01-25", status: "Under Review", anomaly: "Weekend Transaction", score: 62, color: "orange" },
    { id: "INV-006", vendor: "HCL Technologies", type: "Sales", amount: "₹8,90,000", date: "2026-01-22", status: "Verified", anomaly: "None", score: 5, color: "green" },
    { id: "INV-007", vendor: "Bajaj Finance", type: "Purchase", amount: "₹1,56,000", date: "2026-01-20", status: "Flagged", anomaly: "High Value Outlier", score: 91, color: "red" },
    { id: "INV-008", vendor: "Adani Enterprises", type: "Sales", amount: "₹6,75,000", date: "2026-01-18", status: "Pending", anomaly: "New Vendor", score: 38, color: "green" },
];

const DashboardPreview = () => {
    const { theme } = useTheme();
    const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
    const containerRef = useRef<HTMLDivElement>(null);

    const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
        if (containerRef.current) {
            const rect = containerRef.current.getBoundingClientRect();
            setMousePosition({
                x: e.clientX - rect.left,
                y: e.clientY - rect.top,
            });
        }
    };

    // Duplicate data for seamless loop
    const duplicatedInvoices = [...invoiceData, ...invoiceData, ...invoiceData];

    return (
        <div
            className="relative w-full max-w-5xl mx-auto font-sans min-h-[500px] flex items-center justify-center p-4 md:p-0"
        >

            {/* --- MAIN BACK LAYER (Dashboard Overview) --- */}
            <div
                ref={containerRef}
                onMouseMove={handleMouseMove}
                className={`relative z-10 w-full overflow-hidden rounded-xl border-2 border-primary/20 shadow-2xl transition-all duration-300 pb-[280px] group ${theme === 'dark' ? 'bg-gradient-to-br from-slate-900 to-slate-950' : 'bg-gradient-to-br from-slate-50 to-slate-100'}`}
            >
                {/* Interactive Background Layer */}
                <div
                    className="absolute inset-0 pointer-events-none transition-opacity duration-300"
                    style={{
                        background: theme === 'dark'
                            ? `radial-gradient(600px circle at ${mousePosition.x}px ${mousePosition.y}px, rgba(56, 189, 248, 0.1), transparent 40%)`
                            : `radial-gradient(600px circle at ${mousePosition.x}px ${mousePosition.y}px, rgba(14, 165, 233, 0.08), transparent 40%)`
                    }}
                />

                {/* Grid Pattern Overlay */}
                <div
                    className="absolute inset-0 pointer-events-none opacity-[0.03] dark:opacity-[0.05]"
                    style={{
                        backgroundImage: `url("data:image/svg+xml,%3Csvg width='20' height='20' viewBox='0 0 20 20' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='%239C92AC' fill-opacity='0.4' fill-rule='evenodd'%3E%3Ccircle cx='3' cy='3' r='3'/%3E%3Ccircle cx='13' cy='13' r='3'/%3E%3C/g%3E%3C/svg%3E")`,
                    }}
                />

                {/* Dashboard Header */}
                <div className={`relative px-6 py-6 border-b ${theme === 'dark' ? 'border-slate-800 bg-[#0f1014]/80 backdrop-blur-sm' : 'border-slate-100 bg-white/80 backdrop-blur-sm'}`}>
                    <div className="flex items-center justify-between">
                        <div>
                            <h2 className={`text-2xl font-bold ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>Welcome back, User</h2>
                            <p className="text-sm text-muted-foreground mt-1">nsr corp — Here's your audit overview</p>
                        </div>
                        <div className={`hidden md:flex h-9 items-center gap-2 rounded-md border px-3 text-sm text-muted-foreground ${theme === 'dark' ? 'bg-slate-900 border-slate-700' : 'bg-white border-slate-200 shadow-sm'}`}>
                            <Search className="h-4 w-4" />
                            <span>Search...</span>
                        </div>
                    </div>
                </div>

                <div className="p-6 space-y-6">
                    {/* Stats Cards */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <Card className="border-none shadow-sm bg-card/40 backdrop-blur-sm hover:bg-card/60 transition-colors">
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 p-4">
                                <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Total Sales</span>
                                <div className="h-6 w-6 rounded-full bg-emerald-500/10 flex items-center justify-center">
                                    <TrendingUp className="h-3.5 w-3.5 text-emerald-500" />
                                </div>
                            </CardHeader>
                            <CardContent className="p-4 pt-0">
                                <div className="text-2xl font-bold">₹ 35.5L</div>
                                <Badge variant="secondary" className="mt-2 bg-emerald-500/10 text-emerald-600 hover:bg-emerald-500/20 shadow-none rounded-sm px-1.5 py-0 text-[10px] font-medium">
                                    +12.5% vs last month
                                </Badge>
                            </CardContent>
                        </Card>

                        <Card className="border-none shadow-sm bg-card/40 backdrop-blur-sm hover:bg-card/60 transition-colors">
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 p-4">
                                <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Total Purchases</span>
                                <div className="h-6 w-6 rounded-full bg-cyan-500/10 flex items-center justify-center">
                                    <TrendingDown className="h-3.5 w-3.5 text-cyan-500" />
                                </div>
                            </CardHeader>
                            <CardContent className="p-4 pt-0">
                                <div className="text-2xl font-bold">₹ 13.0L</div>
                                <Badge variant="secondary" className="mt-2 bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-400 shadow-none rounded-sm px-1.5 py-0 text-[10px] font-medium">
                                    -3.2% vs last month
                                </Badge>
                            </CardContent>
                        </Card>

                        <Card className="border-none shadow-sm bg-card/40 backdrop-blur-sm hidden md:block hover:bg-card/60 transition-colors">
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 p-4">
                                <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Flagged Invoices</span>
                                <div className="h-6 w-6 rounded-full bg-red-500/10 flex items-center justify-center">
                                    <AlertCircle className="h-3.5 w-3.5 text-red-500" />
                                </div>
                            </CardHeader>
                            <CardContent className="p-4 pt-0">
                                <div className="text-2xl font-bold">2</div>
                                <Badge variant="secondary" className="mt-2 bg-red-500/10 text-red-600 hover:bg-red-500/20 shadow-none rounded-sm px-1.5 py-0 text-[10px] font-medium">
                                    Requires attention
                                </Badge>
                            </CardContent>
                        </Card>

                        <Card className="border-none shadow-sm bg-card/40 backdrop-blur-sm hidden md:block hover:bg-card/60 transition-colors">
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 p-4">
                                <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Pending Review</span>
                                <div className="h-6 w-6 rounded-full bg-amber-500/10 flex items-center justify-center">
                                    <Clock className="h-3.5 w-3.5 text-amber-500" />
                                </div>
                            </CardHeader>
                            <CardContent className="p-4 pt-0">
                                <div className="text-2xl font-bold">4</div>
                                <Badge variant="secondary" className="mt-2 bg-amber-500/10 text-amber-600 hover:bg-amber-500/20 shadow-none rounded-sm px-1.5 py-0 text-[10px] font-medium">
                                    Awaiting verification
                                </Badge>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Upload Section */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-4">
                        {/* Sales Upload */}
                        <div className={`rounded-xl border-dashed border-2 flex flex-col items-center justify-center p-8 text-center transition-colors hover:bg-accent/5 hover:border-blue-500/30 ${theme === 'dark' ? 'border-slate-700 bg-slate-900/30' : 'border-slate-200 bg-slate-50/50'}`}>
                            <div className="h-10 w-10 rounded-lg bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                                <ShoppingCart className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                            </div>
                            <h3 className="text-sm font-semibold text-foreground">Upload Sales Invoice</h3>
                            <div className="h-8 px-4 mt-3 rounded-md bg-[#0F3D64] text-white text-xs font-medium flex items-center gap-2 cursor-pointer hover:bg-[#0F3D64]/90 transition-colors shadow-sm">
                                <Upload className="h-3 w-3" />
                                <span className="hidden sm:inline">Select File</span>
                                <span className="sm:hidden">Upload</span>
                            </div>
                        </div>

                        {/* Purchase Upload */}
                        <div className={`rounded-xl border-dashed border-2 flex flex-col items-center justify-center p-8 text-center transition-colors hover:bg-accent/5 hover:border-cyan-500/30 ${theme === 'dark' ? 'border-slate-700 bg-slate-900/30' : 'border-slate-200 bg-slate-50/50'}`}>
                            <div className="h-10 w-10 rounded-lg bg-cyan-100 dark:bg-cyan-900/30 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                                <Package className="h-5 w-5 text-cyan-600 dark:text-cyan-400" />
                            </div>
                            <h3 className="text-sm font-semibold text-foreground">Upload Purchase Invoice</h3>
                            <div className="h-8 px-4 mt-3 rounded-md bg-[#00B5E2] text-white text-xs font-medium flex items-center gap-2 cursor-pointer hover:bg-[#00B5E2]/90 transition-colors shadow-sm">
                                <Upload className="h-3 w-3" />
                                <span className="hidden sm:inline">Select File</span>
                                <span className="sm:hidden">Upload</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>


            {/* --- FRONT LAYER (Floating "Live Data" Card) --- */}
            {/* Positioned INSIDE the main dashboard area, bottom-left */}
            <motion.div
                initial={{ y: 50, opacity: 0, scale: 0.95 }}
                animate={{ y: 0, opacity: 1, scale: 1 }}
                transition={{ delay: 0.5, duration: 0.6 }}
                className={`absolute bottom-6 left-6 right-6 md:bottom-8 md:left-8 md:right-8 z-20 rounded-xl border shadow-2xl backdrop-blur-md overflow-hidden flex flex-col ${theme === 'dark' ? 'bg-[#1e293b]/95 border-slate-700' : 'bg-white/95 border-slate-200'}`}
                style={{ height: '300px' }}
            >
                {/* Header */}
                <div className="px-4 py-3 border-b border-border/50 flex items-center justify-between bg-accent/5 backdrop-blur-sm z-30 relative md:px-6">
                    <div className="flex items-center gap-3">
                        <div className="p-1.5 rounded-md bg-primary/10">
                            <FileText className="h-4 w-4 text-primary" />
                        </div>
                        <div>
                            <h3 className="font-bold text-sm text-foreground leading-none">Live Analysis Feed</h3>
                            <p className="text-[10px] text-muted-foreground mt-0.5 hidden sm:block">Real-time fraud detection stream</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="flex items-center gap-1.5 px-2 py-1 rounded-full bg-red-500/10 border border-red-500/20">
                            <span className="relative flex h-1.5 w-1.5">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-500 opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-red-500"></span>
                            </span>
                            <span className="text-[10px] font-bold text-red-600 uppercase tracking-wider">Live</span>
                        </div>
                    </div>
                </div>

                {/* Main Table Content */}
                <div className="flex-1 relative overflow-hidden flex flex-col font-sans">

                    {/* Table Header - Sticky */}
                    <div className={`grid grid-cols-[0.8fr_1.5fr_0.8fr_1fr_1fr_1fr_1.5fr_1.5fr_1fr] gap-2 px-4 py-2 text-[10px] uppercase tracking-wider font-bold text-muted-foreground border-b z-20 md:px-6 items-center ${theme === 'dark' ? 'bg-[#1e293b] border-slate-800' : 'bg-slate-50 border-slate-100'}`}>
                        <div className="flex items-center gap-1">Invoice ID <TrendingDown className="w-3 h-3 opacity-50" /></div>
                        <div className="flex items-center gap-1">Vendor <TrendingDown className="w-3 h-3 opacity-50" /></div>
                        <div className="flex items-center gap-1">Type <TrendingDown className="w-3 h-3 opacity-50" /></div>
                        <div className="flex items-center gap-1">Amount <TrendingDown className="w-3 h-3 opacity-50" /></div>
                        <div className="flex items-center gap-1">Date <TrendingDown className="w-3 h-3 opacity-50" /></div>
                        <div>Status</div>
                        <div>Anomaly Type</div>
                        <div className="flex items-center gap-1">Risk Score <TrendingDown className="w-3 h-3 opacity-50" /></div>
                        <div className="text-center">Actions</div>
                    </div>

                    {/* Gradient Masks for Scroll */}
                    <div className="absolute top-[33px] left-0 right-0 h-6 bg-gradient-to-b from-background/10 to-transparent z-10 pointer-events-none" />
                    <div className="absolute bottom-0 left-0 right-0 h-10 bg-gradient-to-t from-background via-background/80 to-transparent z-10 pointer-events-none" />

                    {/* Scrolling Rows */}
                    <motion.div
                        animate={{ y: [0, -480] }} // Adjusted for taller rows if needed
                        transition={{
                            duration: 30, // Slower scroll to be readable
                            repeat: Infinity,
                            ease: "linear"
                        }}
                        className="w-full"
                    >
                        {duplicatedInvoices.map((inv, i) => (
                            <div key={i} className={`grid grid-cols-[0.8fr_1.5fr_0.8fr_1fr_1fr_1fr_1.5fr_1.5fr_1fr] gap-2 px-4 py-3 items-center border-b border-border/40 hover:bg-accent/5 transition-colors text-xs md:px-6 ${inv.status === 'Flagged' ? 'bg-red-500/5' : ''}`}>
                                {/* ID */}
                                <div className="font-mono text-muted-foreground font-medium">{inv.id}</div>

                                {/* Vendor */}
                                <div className="font-bold text-foreground truncate">{inv.vendor}</div>

                                {/* Type */}
                                <div>
                                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${inv.type === 'Sales' ? 'bg-blue-50 text-blue-700 border-blue-100 dark:bg-blue-900/20 dark:text-blue-400 dark:border-blue-800' : 'bg-indigo-50 text-indigo-700 border-indigo-100 dark:bg-indigo-900/20 dark:text-indigo-400 dark:border-indigo-800'}`}>
                                        {inv.type}
                                    </span>
                                </div>

                                {/* Amount */}
                                <div className="font-bold text-foreground">{inv.amount}</div>

                                {/* Date */}
                                <div className="text-muted-foreground">{inv.date}</div>

                                {/* Status */}
                                <div className="flex items-center">
                                    <Badge variant="outline" className={`h-5 px-2 text-[10px] border font-medium whitespace-nowrap ${inv.status === 'Verified' ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-900/20 dark:text-emerald-400 dark:border-emerald-800' :
                                            inv.status === 'Flagged' ? 'bg-red-50 text-red-700 border-red-200 dark:bg-red-900/20 dark:text-red-400 dark:border-red-800' :
                                                inv.status === 'Under Review' ? 'bg-orange-50 text-orange-700 border-orange-200 dark:bg-orange-900/20 dark:text-orange-400 dark:border-orange-800' :
                                                    'bg-slate-50 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700'
                                        }`}>
                                        {inv.status}
                                    </Badge>
                                </div>

                                {/* Anomaly */}
                                <div className="text-muted-foreground truncate" title={inv.anomaly}>{inv.anomaly}</div>

                                {/* Risk Score */}
                                <div className="flex items-center gap-2">
                                    <div className="flex-1 h-1.5 bg-secondary rounded-full overflow-hidden min-w-[40px]">
                                        <div
                                            className={`h-full rounded-full ${inv.score > 80 ? 'bg-red-500' :
                                                    inv.score > 40 ? 'bg-orange-500' :
                                                        'bg-emerald-500'
                                                }`}
                                            style={{ width: `${inv.score}%` }}
                                        />
                                    </div>
                                    <span className={`text-[10px] font-bold ${inv.score > 80 ? 'text-red-600' :
                                            inv.score > 40 ? 'text-orange-600' :
                                                'text-emerald-600'
                                        }`}>{inv.score}/100</span>
                                </div>

                                {/* Actions */}
                                <div className="flex justify-center gap-1.5 text-muted-foreground">
                                    <Eye className="w-3.5 h-3.5 hover:text-primary cursor-pointer transition-colors" />
                                    <Download className="w-3.5 h-3.5 hover:text-primary cursor-pointer transition-colors" />
                                    <BarChart3 className="w-3.5 h-3.5 hover:text-primary cursor-pointer transition-colors" />
                                </div>
                            </div>
                        ))}
                    </motion.div>
                </div>
            </motion.div>

        </div>
    );
};

export default DashboardPreview;
