import { useState, useEffect } from "react";
import axios from "axios";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus, Edit, Trash, Check } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useConfirm } from "@/hooks/useConfirm";



const AdminPackages = () => {
    const [packages, setPackages] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const { alert } = useConfirm();

    useEffect(() => {
        const fetchPackages = async () => {
            setIsLoading(true);
            try {
                // Settings endpoint contains job_packages
                const { data } = await axios.get("/admin/settings");
                setPackages(data.job_packages || []);
            } catch (error) {
                console.error("Failed to fetch packages", error);
            } finally {
                setIsLoading(false);
            }
        };

        fetchPackages();
    }, []);

    // Placeholder for create handler till backend supports it dynamically
    const handleCreate = () => {
        alert({
            title: "Feature Coming Soon",
            description: "This feature requires backend implementation for dynamic package creation.",
            confirmText: "Close",
        });
    };

    return (
        <DashboardLayout>
            <div className="p-6 space-y-6">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">Job Packages</h1>
                        <p className="text-muted-foreground">Manage pricing and subscription plans for employers.</p>
                    </div>
                    {/* Re-enable when dynamic creation is supported */}
                    <Button onClick={handleCreate} variant="outline">
                        <Plus className="mr-2 h-4 w-4" /> Create Package (Coming Soon)
                    </Button>
                </div>

                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {isLoading ? (
                        <div className="col-span-full text-center py-10 text-muted-foreground">
                            Loading packages...
                        </div>
                    ) : packages.length === 0 ? (
                        <div className="col-span-full text-center py-10 text-muted-foreground">
                            No packages found.
                        </div>
                    ) : (
                        packages.map((pkg) => (
                            <Card key={pkg.id} className="flex flex-col">
                                <CardHeader>
                                    <div className="flex justify-between items-start">
                                        <CardTitle className="text-xl">{pkg.name}</CardTitle>
                                        {(pkg.featured || pkg.active) && (
                                            <Badge className="bg-green-500/10 text-green-600 border-green-200" variant="outline">
                                                Active
                                            </Badge>
                                        )}
                                    </div>
                                    <CardDescription>Duration: {pkg.duration_days} Days</CardDescription>
                                </CardHeader>
                                <CardContent className="flex-1">
                                    <div className="text-3xl font-bold mb-4">
                                        ₦{pkg.price.toLocaleString()}
                                    </div>
                                    <ul className="space-y-2 text-sm text-muted-foreground">
                                        {/* Since backend currently returns basic structure, we manually map features or assume them based on package id/name */}
                                        <li className="flex items-center">
                                            <Check className="h-4 w-4 mr-2 text-primary" />
                                            {pkg.duration_days} Days Visibility
                                        </li>
                                        {pkg.featured && (
                                            <li className="flex items-center">
                                                <Check className="h-4 w-4 mr-2 text-primary" />
                                                Featured Badge
                                            </li>
                                        )}
                                        <li className="flex items-center">
                                            <Check className="h-4 w-4 mr-2 text-primary" />
                                            Standard Support
                                        </li>
                                    </ul>
                                </CardContent>
                                <CardFooter className="border-t bg-muted/20 p-4 gap-2">
                                    <Button variant="outline" className="w-full" disabled>
                                        <Edit className="h-4 w-4 mr-2" /> Edit
                                    </Button>
                                    <Button variant="ghost" size="icon" className="text-destructive hover:bg-destructive/10" disabled>
                                        <Trash className="h-4 w-4" />
                                    </Button>
                                </CardFooter>
                            </Card>
                        ))
                    )}
                </div>
            </div>
        </DashboardLayout>
    );
};

export default AdminPackages;
