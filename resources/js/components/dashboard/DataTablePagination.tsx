import React from "react";
import { ChevronLeft, ChevronRight, Globe } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";

interface PaginationProps {
    total: number;
    from: number;
    to: number;
    currentPage: number;
    lastPage: number;
    perPage: number;
    onPageChange: (page: number) => void;
    onPerPageChange: (perPage: number) => void;
}

const DataTablePagination: React.FC<PaginationProps> = ({
    total,
    from,
    to,
    currentPage,
    lastPage,
    perPage,
    onPageChange,
    onPerPageChange,
}) => {
    // Generate page numbers to show
    const getPageNumbers = () => {
        const pages = [];
        const maxVisiblePages = 5;

        if (lastPage <= maxVisiblePages) {
            for (let i = 1; i <= lastPage; i++) pages.push(i);
        } else {
            // Complex logic for ellipsis (simple for now: show current and neighbors)
            let start = Math.max(1, currentPage - 2);
            let end = Math.min(lastPage, start + maxVisiblePages - 1);

            if (end === lastPage) {
                start = Math.max(1, end - maxVisiblePages + 1);
            }

            for (let i = start; i <= end; i++) pages.push(i);
        }
        return pages;
    };

    return (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 py-4 px-2 border-t mt-4">
            <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                    <Select
                        value={perPage.toString()}
                        onValueChange={(v) => onPerPageChange(parseInt(v))}
                    >
                        <SelectTrigger className="h-9 w-[110px] border-gray-200">
                            <SelectValue placeholder={perPage} />
                        </SelectTrigger>
                        <SelectContent>
                            {[10, 20, 50, 100].map((size) => (
                                <SelectItem key={size} value={size.toString()}>
                                    {size}
                                </SelectItem>
                            ))}
                            {total > 100 && (
                                <SelectItem value={total.toString()}>
                                    All ({total})
                                </SelectItem>
                            )}
                        </SelectContent>
                    </Select>
                </div>

                <div className="flex items-center gap-1.5 text-sm text-gray-500">
                    <Globe className="h-4 w-4 text-gray-400" />
                    <span>Show from {from} to {to} in </span>
                    <span className="bg-slate-700 text-white px-1.5 py-0.5 rounded text-xs font-bold leading-none min-w-[24px] inline-flex items-center justify-center">
                        {total}
                    </span>
                    <span>records</span>
                </div>
            </div>

            <div className="flex items-center gap-1">
                <Button
                    variant="ghost"
                    size="sm"
                    className="h-9 px-2 gap-1 text-gray-600 hover:text-primary transition-colors disabled:opacity-30 disabled:hover:text-gray-600"
                    onClick={() => onPageChange(currentPage - 1)}
                    disabled={currentPage === 1}
                >
                    <ChevronLeft className="h-4 w-4" />
                    <span>Previous</span>
                </Button>

                <div className="flex items-center gap-1">
                    {getPageNumbers().map((p) => (
                        <Button
                            key={p}
                            variant={p === currentPage ? "secondary" : "ghost"}
                            size="sm"
                            className={`h-9 w-9 p-0 font-medium ${p === currentPage
                                ? "bg-slate-100 text-slate-900"
                                : "text-gray-600 hover:text-primary"
                                }`}
                            onClick={() => onPageChange(p)}
                        >
                            {p}
                        </Button>
                    ))}
                    {lastPage > 5 && currentPage < lastPage - 2 && (
                        <span className="text-gray-400 px-1">...</span>
                    )}
                </div>

                <Button
                    variant="ghost"
                    size="sm"
                    className="h-9 px-2 gap-1 text-gray-600 hover:text-primary transition-colors disabled:opacity-30 disabled:hover:text-gray-600"
                    onClick={() => onPageChange(currentPage + 1)}
                    disabled={currentPage === lastPage}
                >
                    <span>Next</span>
                    <ChevronRight className="h-4 w-4" />
                </Button>
            </div>
        </div>
    );
};

export default DataTablePagination;
