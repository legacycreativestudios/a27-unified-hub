import { useState, useEffect, useMemo } from 'react';
import { Search, Folder, FolderHeart, ArrowLeft } from 'lucide-react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter,
} from '@/components/ui/dialog';
import MediaUploader from './MediaUploader';
import MediaCard from './MediaCard';
import axios from 'axios';
import { useToast } from '@/hooks/use-toast';
import { MediaItem } from '@/types/media';

interface MediaPickerModalProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onSelect: (media: MediaItem | MediaItem[]) => void;
    multiple?: boolean;
    collection?: string;
    accept?: 'all' | 'images' | 'documents';
    showOnlyMine?: boolean;
}

export default function MediaPickerModal({
    open,
    onOpenChange,
    onSelect,
    multiple = false,
    collection = 'default',
    accept = 'all',
    showOnlyMine = false,
}: MediaPickerModalProps) {
    const queryClient = useQueryClient();
    const [searchQuery, setSearchQuery] = useState('');
    const [debouncedSearch, setDebouncedSearch] = useState('');
    const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
    const [activeTab, setActiveTab] = useState<'library' | 'upload'>('library');
    const [currentFolder, setCurrentFolder] = useState<'default' | 'avatars' | null>(null);
    const [page, setPage] = useState(1);

    // Debounce search query
    useEffect(() => {
        const timer = setTimeout(() => setDebouncedSearch(searchQuery), 300);
        return () => clearTimeout(timer);
    }, [searchQuery]);

    const { data: mediaResponse, isLoading } = useQuery<{ data: MediaItem[], last_page: number }>({
        queryKey: ['media', { search: debouncedSearch, type: accept, mine: showOnlyMine, folder: currentFolder, page }],
        queryFn: async () => {
            if (currentFolder === null && !debouncedSearch) {
                return { data: [], last_page: 1 };
            }

            const params: Record<string, any> = { per_page: 30, page };
            if (debouncedSearch) params.search = debouncedSearch;
            if (accept !== 'all') params.type = accept;
            if (showOnlyMine) params.mine = true;
            if (currentFolder) params.collection = currentFolder;

            const response = await axios.get('/media', { params });
            return response.data;
        },
        enabled: open,
        staleTime: 5 * 60 * 1000, // Cache for 5 minutes
    });

    // Reset page when search or folder changes
    useEffect(() => {
        setPage(1);
    }, [debouncedSearch, accept, showOnlyMine, currentFolder]);

    const media = useMemo(() => mediaResponse?.data || [], [mediaResponse]);

    useEffect(() => {
        if (open) {
            setSelectedIds(new Set());
            setActiveTab('library');
            setCurrentFolder(collection === 'avatars' ? 'avatars' : null);
            setPage(1);
        }
    }, [open, collection]);

    const handleSelect = (item: MediaItem) => {
        if (multiple) {
            setSelectedIds((prev) => {
                const next = new Set(prev);
                if (next.has(item.id)) {
                    next.delete(item.id);
                } else {
                    next.add(item.id);
                }
                return next;
            });
        } else {
            onSelect(item);
            onOpenChange(false);
        }
    };

    const handleConfirm = () => {
        const selectedMedia = media.filter((m: MediaItem) => selectedIds.has(m.id));
        onSelect(selectedMedia);
        onOpenChange(false);
    };

    const { toast } = useToast();

    const handleUploadComplete = (newMedia: MediaItem) => {
        // Invalidate query to refresh library with new item
        queryClient.invalidateQueries({ queryKey: ['media'] });
        
        if (!multiple) {
            onSelect(newMedia);
            onOpenChange(false);
        } else {
            setSelectedIds((prev) => new Set(prev).add(newMedia.id));
        }
    };

    const handleAllUploadsComplete = (mediaItems: MediaItem[]) => {
        if (multiple) {
            toast({
                title: "Upload Successful",
                description: `${mediaItems.length} file${mediaItems.length > 1 ? 's' : ''} uploaded and selected.`,
            });
            // Switch back to library tab so user can see their selection
            setActiveTab('library');
        } else {
            toast({
                title: "Upload Successful",
                description: "File uploaded and selected successfully.",
            });
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-3xl max-h-[85vh] flex flex-col">
                <DialogHeader>
                    <DialogTitle>Select Media</DialogTitle>
                </DialogHeader>

                <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as any)} className="flex-1 flex flex-col min-h-0">
                    <TabsList className="shrink-0">
                        <TabsTrigger value="library">Media Library</TabsTrigger>
                        <TabsTrigger value="upload">Upload New</TabsTrigger>
                    </TabsList>

                    <TabsContent value="library" className="flex-1 flex flex-col min-h-0 mt-4">
                        {/* Folder Navigation Breadcrumbs */}
                        {currentFolder && !searchQuery && (
                            <div className="flex items-center gap-2 mb-2 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground font-heading">
                                <button onClick={() => setCurrentFolder(null)} className="hover:text-primary transition-colors flex items-center gap-1.5">
                                    <ArrowLeft size={12} />
                                    Folders
                                </button>
                                <span>/</span>
                                <span className="text-foreground">{currentFolder === 'default' ? 'General Library' : 'Profile Pictures'}</span>
                            </div>
                        )}

                        {/* Search */}
                        <div className="relative mb-4 shrink-0">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            <Input
                                placeholder="Search files..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="pl-10"
                            />
                        </div>

                        {/* Media Grid */}
                        <div className="flex-1 overflow-y-auto min-h-0">
                            {currentFolder === null && !searchQuery ? (
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-4">
                                    <button
                                        onClick={() => setCurrentFolder('default')}
                                        className="flex flex-col items-center justify-center p-6 border-2 border-dashed rounded-2xl bg-muted/10 hover:bg-muted/20 hover:border-primary/45 transition-all group"
                                    >
                                        <Folder size={48} className="text-muted-foreground group-hover:text-primary transition-colors mb-2" />
                                        <h4 className="text-sm font-bold text-foreground">General Library</h4>
                                        <p className="text-[10px] text-muted-foreground mt-0.5">General media uploads</p>
                                    </button>
                                    <button
                                        onClick={() => setCurrentFolder('avatars')}
                                        className="flex flex-col items-center justify-center p-6 border-2 border-dashed rounded-2xl bg-muted/10 hover:bg-muted/20 hover:border-primary/45 transition-all group"
                                    >
                                        <FolderHeart size={48} className="text-muted-foreground group-hover:text-primary transition-colors mb-2" />
                                        <h4 className="text-sm font-bold text-foreground">Profile Pictures</h4>
                                        <p className="text-[10px] text-muted-foreground mt-0.5">User profile pictures</p>
                                    </button>
                                </div>
                            ) : isLoading ? (
                                <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3">
                                    {Array.from({ length: 12 }).map((_, i) => (
                                        <div key={i} className="aspect-square bg-muted animate-pulse rounded-lg" />
                                    ))}
                                </div>
                            ) : media.length === 0 ? (
                                <div className="text-center py-12 text-muted-foreground">
                                    No files found. Upload some files first.
                                </div>
                            ) : (
                                <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3">
                                    {media.map((item: MediaItem) => (
                                        <MediaCard
                                            key={item.id}
                                            media={item}
                                            selectable
                                            selected={selectedIds.has(item.id)}
                                            onSelect={handleSelect}
                                        />
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Pagination */}
                        {mediaResponse?.last_page && mediaResponse.last_page > 1 && (
                            <div className="flex justify-center gap-2 pt-4 border-t border-border/50 shrink-0 mt-2">
                                <Button
                                    variant="outline"
                                    onClick={() => setPage(p => Math.max(1, p - 1))}
                                    disabled={page === 1}
                                    size="sm"
                                >
                                    Previous
                                </Button>
                                <span className="flex items-center px-4 text-sm text-muted-foreground">
                                    Page {page} of {mediaResponse.last_page}
                                </span>
                                <Button
                                    variant="outline"
                                    onClick={() => setPage(p => Math.min(mediaResponse.last_page, p + 1))}
                                    disabled={page === mediaResponse.last_page}
                                    size="sm"
                                >
                                    Next
                                </Button>
                            </div>
                        )}
                    </TabsContent>

                    <TabsContent value="upload" className="flex-1 mt-4">
                        <MediaUploader
                            collection={currentFolder || collection}
                            onUploadComplete={handleUploadComplete}
                            onAllUploadsComplete={handleAllUploadsComplete}
                        />
                    </TabsContent>
                </Tabs>

                {/* Footer with selection info */}
                {multiple && (
                    <DialogFooter className="mt-4 shrink-0">
                        <div className="flex items-center justify-between w-full">
                            <span className="text-sm text-muted-foreground">
                                {selectedIds.size} selected
                            </span>
                            <div className="flex gap-2">
                                <Button variant="outline" onClick={() => onOpenChange(false)}>
                                    Cancel
                                </Button>
                                <Button onClick={handleConfirm} disabled={selectedIds.size === 0}>
                                    Select {selectedIds.size > 0 && `(${selectedIds.size})`}
                                </Button>
                            </div>
                        </div>
                    </DialogFooter>
                )}
            </DialogContent>
        </Dialog>
    );
}
