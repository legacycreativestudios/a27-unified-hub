import { useState, useEffect } from "react";
import {
    Download,
    Upload,
    FileText,
    Database,
    AlertCircle,
    CheckCircle2,
    ChevronDown,
    ChevronUp,
    Info,
    Search,
    Loader2
} from "lucide-react";
import AdminSettingsLayout from "@/components/admin/AdminSettingsLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
    DialogFooter
} from "@/components/ui/dialog";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow
} from "@/components/ui/table";
import axios from "axios";
import { toast } from "sonner";
import { Progress } from "@/components/ui/progress";

interface DataModule {
    id: string;
    name: string;
    description: string;
    headers: Record<string, string>;
}

const AdminDataManagement = () => {
    const [modules, setModules] = useState<DataModule[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState("");
    const [showGuide, setShowGuide] = useState(false);

    // Import State
    const [selectedModule, setSelectedModule] = useState<DataModule | null>(null);
    const [importFile, setImportFile] = useState<File | null>(null);
    const [isImporting, setIsImporting] = useState(false);
    const [isDryRun, setIsDryRun] = useState(false);
    const [importResult, setImportResult] = useState<any>(null);

    // Batch Import State
    const [batchProgress, setBatchProgress] = useState({ current: 0, total: 0, success: 0, failed: 0 });
    const [isBatching, setIsBatching] = useState(false);


    useEffect(() => {
        fetchModules();
    }, []);

    const fetchModules = async () => {
        try {
            const response = await axios.get("/admin/data/modules");
            setModules(response.data.modules);
        } catch (error) {
            toast.error("Failed to load data modules");
        } finally {
            setLoading(false);
        }
    };

    const handleExport = async (moduleId: string) => {
        try {
            toast.loading(`Preparing ${moduleId} export...`, { id: 'export-toast' });
            const response = await axios.get(`/admin/data/export/${moduleId}`, {
                responseType: 'blob',
            });

            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `${moduleId}_export_${new Date().toISOString().split('T')[0]}.csv`);
            document.body.appendChild(link);
            link.click();
            link.parentNode?.removeChild(link);
            window.URL.revokeObjectURL(url);

            toast.success("Export downloaded successfully", { id: 'export-toast' });
        } catch (error) {
            toast.error("Failed to export data", { id: 'export-toast' });
        }
    };

    const parseCSV = (file: File): Promise<any[]> => {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = (e) => {
                const text = e.target?.result as string;
                if (!text) return resolve([]);

                // Simple parser handling basic CSV structure
                const lines = text.split(/\r?\n/).filter(line => line.trim() !== '');
                if (lines.length < 2) return resolve([]);

                // Extract headers
                const headers = lines[0].split(',').map(h => h.trim().replace(/^"|"$/g, ''));
                const result = [];

                for (let i = 1; i < lines.length; i++) {
                    // This naive split works for simple CSVs. Complex CSVs with quoted commas might need a stronger parser,
                    // but this suffices for standard user data export/import.
                    const currentline = lines[i].split(',');

                    if (currentline.length >= headers.length) {
                        const obj: any = {};
                        for (let j = 0; j < headers.length; j++) {
                            // Map header to value, clean quotes
                            obj[headers[j]] = (currentline[j] || '').trim().replace(/^"|"$/g, '');
                        }
                        result.push(obj);
                    }
                }
                resolve(result);
            };
            reader.onerror = (error) => reject(error);
            reader.readAsText(file);
        });
    };

    const handleImport = async () => {
        if (!selectedModule || !importFile) return;

        setIsImporting(true);
        setImportResult(null);
        setIsBatching(true);
        setBatchProgress({ current: 0, total: 0, success: 0, failed: 0 });

        try {
            // 1. Client-Side Parsing
            const data = await parseCSV(importFile);

            if (data.length === 0) {
                toast.error("CSV file is empty or invalid");
                setIsImporting(false);
                setIsBatching(false);
                return;
            }

            const BATCH_SIZE = 20; // Reduced from 50 to be safer with timeouts
            const totalRecords = data.length;

            let successCount = 0;
            let failureCount = 0;
            let allErrors: any[] = [];

            setBatchProgress({ current: 0, total: totalRecords, success: 0, failed: 0 });

            // 2. Batch Processing Loop
            for (let i = 0; i < data.length; i += BATCH_SIZE) {
                const batch = data.slice(i, i + BATCH_SIZE);

                // Reconstruct CSV for the API
                const headerRow = Object.keys(batch[0]).join(',');
                const bodyRows = batch.map(row => Object.values(row).join(',')).join('\n');
                const batchCSV = `${headerRow}\n${bodyRows}`;
                const batchBlob = new Blob([batchCSV], { type: "text/csv" });

                const formData = new FormData();
                formData.append("file", batchBlob, "batch.csv");
                formData.append("dry_run", isDryRun ? "1" : "0");

                const response = await axios.post(`/admin/data/import/${selectedModule.id}`, formData);

                const result = response.data;
                successCount += result.summary.success_count;
                failureCount += result.summary.failure_count;

                if (result.errors) {
                    // Update row numbers to match original file
                    const offsetErrors = result.errors.map((e: any) => ({
                        ...e,
                        row: (parseInt(e.row) || 0) + i
                    }));
                    allErrors = [...allErrors, ...offsetErrors];
                }

                // Update Progress
                setBatchProgress(prev => ({
                    ...prev,
                    current: Math.min(i + BATCH_SIZE, totalRecords),
                    success: successCount,
                    failed: failureCount
                }));

                // Small delay to allow UI updates
                await new Promise(r => setTimeout(r, 50));
            }

            // 3. Finalize
            const finalResult = {
                message: isDryRun ? "Validation complete" : "Import complete",
                summary: {
                    total_count: totalRecords,
                    success_count: successCount,
                    failure_count: failureCount
                },
                errors: allErrors
            };

            setImportResult(finalResult);

            if (failureCount === 0) {
                toast.success(`Processed ${totalRecords} records successfully.`);
                if (!isDryRun) {
                    setImportFile(null);
                }
            } else {
                toast.warning(`Finished with ${failureCount} errors.`);
            }

        } catch (error: any) {
            console.error(error);
            let errorMessage = error.response?.data?.message || error.response?.data?.error || error.message || "Import failed";

            // Append details if available (e.g. "The file field is required")
            if (error.response?.data?.details) {
                const details = error.response.data.details;
                if (typeof details === 'object') {
                    // unexpected format, maybe join values
                    errorMessage += ": " + Object.values(details).flat().join(', ');
                } else {
                    errorMessage += ": " + details;
                }
            }

            toast.error(errorMessage);
        } finally {
            setIsImporting(false);
            setIsBatching(false);
        }
    };

    const filteredModules = modules.filter(m =>
        m.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        m.description.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <AdminSettingsLayout
            title="Data Management"
            description="Bulk export and import system data across all modules."
        >
            <div className="space-y-6">
                {/* Quick Guide */}
                <Card className="border-primary/20 bg-primary/5">
                    <CardHeader
                        className="cursor-pointer py-4 flex flex-row items-center justify-between"
                        onClick={() => setShowGuide(!showGuide)}
                    >
                        <div className="flex items-center gap-2">
                            <Info className="h-5 w-5 text-primary" />
                            <CardTitle className="text-base">Data Structuring Guide</CardTitle>
                        </div>
                        {showGuide ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                    </CardHeader>
                    {showGuide && (
                        <CardContent className="pt-0 space-y-4 text-sm animate-in fade-in slide-in-from-top-2">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <h3 className="font-semibold text-primary flex items-center gap-2">
                                        <CheckCircle2 className="h-4 w-4" /> Import Rules
                                    </h3>
                                    <ul className="list-disc pl-5 space-y-1 text-muted-foreground">
                                        <li>Use <code className="font-bold text-foreground">Email</code> or <code className="font-bold text-foreground">ID</code> columns for record matching.</li>
                                        <li>Dates should follow <code className="bg-muted px-1 rounded">YYYY-MM-DD</code> format.</li>
                                        <li>Boolean values should be <code className="bg-muted px-1 rounded">0</code> (No) or <code className="bg-muted px-1 rounded">1</code> (Yes).</li>
                                        <li>Maximum file size is <code className="font-bold text-foreground">10MB</code>.</li>
                                    </ul>
                                </div>
                                <div className="space-y-2">
                                    <h3 className="font-semibold text-amber-600 flex items-center gap-2">
                                        <AlertCircle className="h-4 w-4" /> Quality Control
                                    </h3>
                                    <ul className="list-disc pl-5 space-y-1 text-muted-foreground">
                                        <li>Use <code className="font-bold text-foreground">Validate Only</code> (Dry Run) mode before committing data.</li>
                                        <li>Malformed CSV files will be rejected with specific row errors.</li>
                                        <li>Empty rows or missing required fields will be reported in the summary.</li>
                                    </ul>
                                </div>
                            </div>
                        </CardContent>
                    )}
                </Card>

                {/* Toolbar */}
                <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
                    <div className="relative w-full md:w-96">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                            placeholder="Search modules..."
                            className="pl-10"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Badge variant="outline" className="font-normal">{modules.length} Modules Available</Badge>
                    </div>
                </div>

                {/* Modules Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {loading ? (
                        Array(6).fill(0).map((_, i) => (
                            <Card key={i} className="animate-pulse h-48 bg-muted/20" />
                        ))
                    ) : filteredModules.length > 0 ? (
                        filteredModules.map((module) => (
                            <Card key={module.id} className="group hover:border-primary/40 transition-all hover:shadow-lg">
                                <CardHeader>
                                    <div className="flex items-center justify-between mb-2">
                                        <div className="h-10 w-10 rounded-lg bg-primary/5 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-colors">
                                            <FileText size={20} />
                                        </div>
                                        <Dialog>
                                            <DialogTrigger asChild>
                                                <Button variant="ghost" size="sm" className="h-8 text-xs">
                                                    <Info size={14} className="mr-1" /> View Format
                                                </Button>
                                            </DialogTrigger>
                                            <DialogContent className="max-w-2xl">
                                                <DialogHeader>
                                                    <DialogTitle>{module.name} CSV Structure</DialogTitle>
                                                    <DialogDescription>
                                                        Ensure your CSV matches these headers exactly for successful imports.
                                                    </DialogDescription>
                                                </DialogHeader>
                                                <Table>
                                                    <TableHeader>
                                                        <TableRow>
                                                            <TableHead>Column Label (CSV Header)</TableHead>
                                                            <TableHead>Description</TableHead>
                                                        </TableRow>
                                                    </TableHeader>
                                                    <TableBody>
                                                        {Object.entries(module.headers).map(([key, label]) => (
                                                            <TableRow key={key}>
                                                                <TableCell className="font-mono text-xs">{label}</TableCell>
                                                                <TableCell className="text-xs text-muted-foreground">
                                                                    {key === 'id' ? 'Primary key' : 'Field data'}
                                                                </TableCell>
                                                            </TableRow>
                                                        ))}
                                                    </TableBody>
                                                </Table>
                                            </DialogContent>
                                        </Dialog>
                                    </div>
                                    <CardTitle className="text-lg">{module.name}</CardTitle>
                                    <CardDescription>{module.description}</CardDescription>
                                </CardHeader>
                                <CardFooter className="gap-2 pt-2">
                                    <Button
                                        variant="outline"
                                        className="flex-1"
                                        onClick={() => handleExport(module.id)}
                                    >
                                        <Download className="mr-2 h-4 w-4" /> Export
                                    </Button>
                                    <Dialog
                                        open={selectedModule?.id === module.id}
                                        onOpenChange={(open) => {
                                            if (!open) {
                                                setImportResult(null);
                                                setImportFile(null);
                                            }
                                            setSelectedModule(open ? module : null);
                                        }}
                                    >
                                        <DialogTrigger asChild>
                                            <Button className="flex-1">
                                                <Upload className="mr-2 h-4 w-4" /> Import
                                            </Button>
                                        </DialogTrigger>
                                        <DialogContent>
                                            <DialogHeader>
                                                <DialogTitle>Import Data: {module.name}</DialogTitle>
                                                <DialogDescription>
                                                    Select a CSV file to {isDryRun ? 'validate' : 'import'} system records.
                                                </DialogDescription>
                                            </DialogHeader>

                                            {!importResult ? (
                                                <div className="space-y-4 py-4">
                                                    <div className="flex items-center justify-between p-3 border rounded-lg bg-muted/50">
                                                        <div className="space-y-0.5">
                                                            <Label className="text-sm font-medium">Dry Run (Validate Only)</Label>
                                                            <p className="text-xs text-muted-foreground">Test the file for errors without saving data.</p>
                                                        </div>
                                                        <Switch
                                                            checked={isDryRun}
                                                            onCheckedChange={setIsDryRun}
                                                        />
                                                    </div>

                                                    <div className="grid w-full items-center gap-1.5">
                                                        <Label htmlFor={`csv_file_${module.id}`} className="text-xs font-semibold uppercase text-muted-foreground space-y-1">
                                                            CSV File
                                                        </Label>
                                                        <div
                                                            className={`
                                                                border-2 border-dashed rounded-xl p-8 flex flex-col items-center justify-center gap-2
                                                                ${importFile ? 'border-primary bg-primary/5' : 'border-muted-foreground/20'}
                                                                hover:border-primary/50 transition-all cursor-pointer relative
                                                            `}
                                                            onClick={() => document.getElementById(`csv_file_${module.id}`)?.click()}
                                                        >
                                                            <Upload className={`h-8 w-8 ${importFile ? 'text-primary' : 'text-muted-foreground'}`} />
                                                            {importFile ? (
                                                                <div className="text-center">
                                                                    <p className="font-medium text-sm">{importFile.name}</p>
                                                                    <p className="text-xs text-muted-foreground">{(importFile.size / 1024).toFixed(1)} KB</p>
                                                                </div>
                                                            ) : (
                                                                <p className="text-xs text-muted-foreground">Click or drop CSV file here</p>
                                                            )}
                                                            <Input
                                                                id={`csv_file_${module.id}`}
                                                                type="file"
                                                                accept=".csv"
                                                                className="hidden"
                                                                onChange={(e) => setImportFile(e.target.files?.[0] || null)}
                                                            />
                                                        </div>
                                                    </div>
                                                </div>
                                            ) : (
                                                <div className="space-y-4 py-4">
                                                    <div className="grid grid-cols-3 gap-2">
                                                        <div className="p-3 border rounded-lg bg-green-50 dark:bg-green-950/20 text-center">
                                                            <p className="text-xs text-green-600 dark:text-green-400 font-medium">Success</p>
                                                            <p className="text-xl font-bold">{importResult.summary.success_count}</p>
                                                        </div>
                                                        <div className="p-3 border rounded-lg bg-red-50 dark:bg-red-950/20 text-center">
                                                            <p className="text-xs text-red-600 dark:text-red-400 font-medium">Failed</p>
                                                            <p className="text-xl font-bold">{importResult.summary.failure_count}</p>
                                                        </div>
                                                        <div className="p-3 border rounded-lg bg-muted text-center">
                                                            <p className="text-xs text-muted-foreground font-medium">Total</p>
                                                            <p className="text-xl font-bold">{importResult.summary.total_count}</p>
                                                        </div>
                                                    </div>

                                                    {importResult.errors.length > 0 && (
                                                        <div className="space-y-2">
                                                            <Label className="text-xs font-semibold text-destructive uppercase tracking-wider">Error Details</Label>
                                                            <ScrollArea className="h-[200px] w-full rounded-md border p-4 bg-muted/30">
                                                                <div className="space-y-3">
                                                                    {importResult.errors.map((err: any, idx: number) => (
                                                                        <div key={idx} className="text-xs border-b pb-2 last:border-0">
                                                                            <span className="font-bold text-red-500 mr-2">Row {err.row}:</span>
                                                                            <span className="text-muted-foreground">{err.message}</span>
                                                                            <div className="mt-1 opacity-50 italic truncate">
                                                                                Data: {JSON.stringify(err.data).substring(0, 50)}...
                                                                            </div>
                                                                        </div>
                                                                    ))}
                                                                </div>
                                                            </ScrollArea>
                                                        </div>
                                                    )}

                                                    <Alert className="bg-primary/5 border-primary/20">
                                                        <Info className="h-4 w-4 text-primary" />
                                                        <AlertTitle className="text-xs font-semibold">Summary</AlertTitle>
                                                        <AlertDescription className="text-[10px] opacity-80">
                                                            {importResult.message}
                                                        </AlertDescription>
                                                    </Alert>
                                                </div>
                                            )}

                                            <DialogFooter className="gap-2 sm:gap-0 block">
                                                {isBatching && batchProgress.total > 0 && !importResult ? (
                                                    <div className="w-full space-y-2 py-2">
                                                        <div className="flex justify-between text-xs text-muted-foreground">
                                                            <span>Processing batches...</span>
                                                            <span>{Math.round((batchProgress.current / batchProgress.total) * 100)}%</span>
                                                        </div>
                                                        <Progress value={(batchProgress.current / batchProgress.total) * 100} className="h-2" />
                                                        <p className="text-xs text-center text-muted-foreground">
                                                            Processed {batchProgress.current} of {batchProgress.total} records
                                                            {batchProgress.failed > 0 && <span className="text-red-500 ml-2">({batchProgress.failed} errors)</span>}
                                                        </p>
                                                    </div>
                                                ) : importResult ? (
                                                    <Button className="w-full" onClick={() => {
                                                        setImportResult(null);
                                                        setImportFile(null);
                                                        setSelectedModule(null);
                                                        setIsBatching(false);
                                                        setBatchProgress({ current: 0, total: 0, success: 0, failed: 0 });
                                                    }}>
                                                        Finish
                                                    </Button>
                                                ) : (
                                                    <div className="flex w-full gap-2">
                                                        <Button variant="ghost" className="flex-1" onClick={() => setSelectedModule(null)}>Cancel</Button>
                                                        <Button className="flex-1" onClick={handleImport} disabled={!importFile || isImporting}>
                                                            {isImporting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                                            {isDryRun ? 'Validate Only' : 'Start Import'}
                                                        </Button>
                                                    </div>
                                                )}
                                            </DialogFooter>
                                        </DialogContent>
                                    </Dialog>
                                </CardFooter>
                            </Card>
                        ))
                    ) : (
                        <div className="col-span-full py-20 flex flex-col items-center justify-center text-muted-foreground border-2 border-dashed rounded-xl">
                            <Database size={48} className="mb-4 opacity-10" />
                            <p className="text-lg font-medium">No results found</p>
                            <p className="text-sm opacity-60">Try searching for something else</p>
                        </div>
                    )}
                </div>
            </div>
        </AdminSettingsLayout>
    );
};

export default AdminDataManagement;
