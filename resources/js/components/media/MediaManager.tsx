import { useState, useEffect } from 'react';
import { Image, Grid3X3, List, Search, Plus, Link2, Folder, FolderHeart, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import MediaUploader from '@/components/media/MediaUploader';
import MediaCard from '@/components/media/MediaCard';
import axios from 'axios';
import { MediaItem } from '@/types/media';
import { useToast } from '@/hooks/use-toast';

interface MediaManagerProps {
    onSelect?: (media: MediaItem) => void;
    selectionMode?: boolean;
    initialSelection?: number | null; // ID of selected item
    forceMine?: boolean; // Force showing only the current user's media
}

export default function MediaManager({
    onSelect,
    selectionMode = false,
    initialSelection,
    forceMine = false
}: MediaManagerProps) {
    const [media, setMedia] = useState<MediaItem[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [typeFilter, setTypeFilter] = useState('all');
    const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
    const [isUploadOpen, setIsUploadOpen] = useState(false);
    const [isExternalOpen, setIsExternalOpen] = useState(false);
    const [externalUrl, setExternalUrl] = useState('');
    const [externalTitle, setExternalTitle] = useState('');
    const [isLinking, setIsLinking] = useState(false);
    const [selectedId, setSelectedId] = useState<number | null>(initialSelection || null);
    const [currentFolder, setCurrentFolder] = useState<'default' | 'avatars' | null>(null);
    const [page, setPage] = useState(1);
    const [pagination, setPagination] = useState({
        current_page: 1,
        last_page: 1,
        total: 0,
    });

    const fetchMedia = async (targetPage = page) => {
        // If we are at the root level and not searching, show the folders view instead of fetching
        if (currentFolder === null && !searchQuery) {
            setMedia([]);
            setIsLoading(false);
            return;
        }

        setIsLoading(true);
        try {
            const params: Record<string, any> = { page: targetPage, per_page: 24 };
            if (searchQuery) params.search = searchQuery;
            if (typeFilter !== 'all') params.type = typeFilter;
            if (forceMine) params.mine = true;
            if (currentFolder) params.collection = currentFolder;

            const response = await axios.get('/media', { params });
            setMedia(response.data.data || []);
            setPagination({
                current_page: response.data.current_page || 1,
                last_page: response.data.last_page || 1,
                total: response.data.total || 0,
            });
        } catch (error) {
            console.error('Failed to fetch media:', error);
        } finally {
            setIsLoading(false);
            if (initialSelection) setSelectedId(initialSelection);
        }
    };

    useEffect(() => {
        setPage(1);
        fetchMedia(1);
    }, [typeFilter, currentFolder]);

    useEffect(() => {
        const debounce = setTimeout(() => {
            setPage(1);
            fetchMedia(1);
        }, 300);
        return () => clearTimeout(debounce);
    }, [searchQuery]);

    const { toast } = useToast();

    const handleUploadComplete = (newMedia: MediaItem) => {
        setMedia((prev) => [newMedia, ...prev]);
        setPagination((prev) => ({ ...prev, total: prev.total + 1 }));
    };

    const handleAllUploadsComplete = (mediaItems: MediaItem[]) => {
        toast({
            title: "Upload Successful",
            description: `${mediaItems.length} file${mediaItems.length > 1 ? 's' : ''} uploaded successfully.`,
        });

        // Auto-close after a short delay to let user see "Uploaded" status in the list
        setTimeout(() => {
            setIsUploadOpen(false);
        }, 1500);
    };

    const handleDelete = (id: number) => {
        setMedia((prev) => prev.filter((m) => m.id !== id));
        setPagination((prev) => ({ ...prev, total: prev.total - 1 }));
    };

    const handlePageChange = (newPage: number) => {
        setPage(newPage);
        fetchMedia(newPage);
    };

    const handleUpdate = (updatedMedia: MediaItem) => {
        setMedia((prev) =>
            prev.map((m) => (m.id === updatedMedia.id ? updatedMedia : m))
        );
    };

    const handleLinkExternal = async () => {
        if (!externalUrl) return;
        setIsLinking(true);
        try {
            const response = await axios.post('/media/external', {
                url: externalUrl,
                title: externalTitle || undefined,
            });
            setMedia((prev) => [response.data.media, ...prev]);
            setPagination((prev) => ({ ...prev, total: prev.total + 1 }));
            setIsExternalOpen(false);
            setExternalUrl('');
            setExternalTitle('');
        } catch (error) {
            console.error('Failed to link external media:', error);
        } finally {
            setIsLinking(false);
        }
    };

    const handleItemSelect = (item: MediaItem) => {
        if (!selectionMode) return;

        setSelectedId(item.id);
        if (onSelect) {
            onSelect(item);
        }
    };

    return (
        <div className="space-y-6">
            {/* Folder Navigation Breadcrumbs */}
            {currentFolder && !searchQuery && (
                <div className="flex items-center gap-2 mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    <button onClick={() => setCurrentFolder(null)} className="hover:text-primary transition-colors flex items-center gap-1.5">
                        <ArrowLeft size={13} />
                        Folders
                    </button>
                    <span>/</span>
                    <span className="text-foreground">{currentFolder === 'default' ? 'General Library' : 'Profile Pictures'}</span>
                </div>
            )}

            {/* Header Controls */}
            <div className="flex flex-col sm:flex-row gap-4 shrink-0">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                        placeholder="Search files..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-10"
                    />
                </div>
                <div className="flex gap-2 shrink-0">
                    <Select value={typeFilter} onValueChange={setTypeFilter}>
                        <SelectTrigger className="w-[130px]">
                            <SelectValue placeholder="All" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">All Types</SelectItem>
                            <SelectItem value="images">Images</SelectItem>
                            <SelectItem value="documents">Documents</SelectItem>
                            <SelectItem value="external">External</SelectItem>
                        </SelectContent>
                    </Select>

                    <div className="flex border rounded-lg bg-background">
                        <Button
                            variant={viewMode === 'grid' ? 'secondary' : 'ghost'}
                            size="icon"
                            onClick={() => setViewMode('grid')}
                            className="h-10 w-10 px-0"
                        >
                            <Grid3X3 className="h-4 w-4" />
                        </Button>
                        <Button
                            variant={viewMode === 'list' ? 'secondary' : 'ghost'}
                            size="icon"
                            onClick={() => setViewMode('list')}
                            className="h-10 w-10 px-0"
                        >
                            <List className="h-4 w-4" />
                        </Button>
                    </div>

                    <Button onClick={() => setIsUploadOpen(true)} className="gap-2">
                        <Plus className="h-4 w-4" />
                        <span className="hidden sm:inline">Upload</span>
                    </Button>
                    <Button variant="outline" size="icon" onClick={() => setIsExternalOpen(true)} title="Link External URL">
                        <Link2 className="h-4 w-4" />
                    </Button>
                </div>
            </div>

            {/* Content Area */}
            <div className="min-h-[300px]">
                {currentFolder === null && !searchQuery ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 py-6">
                        <button
                            onClick={() => setCurrentFolder('default')}
                            className="flex flex-col items-center justify-center p-10 border-2 border-dashed rounded-3xl bg-muted/10 hover:bg-muted/20 hover:border-primary/40 transition-all group"
                        >
                            <Folder size={64} className="text-muted-foreground group-hover:text-primary transition-colors mb-4" />
                            <h3 className="text-lg font-bold text-foreground">General Library</h3>
                            <p className="text-xs text-muted-foreground mt-1">Images, documents, and other general assets</p>
                        </button>
                        <button
                            onClick={() => setCurrentFolder('avatars')}
                            className="flex flex-col items-center justify-center p-10 border-2 border-dashed rounded-3xl bg-muted/10 hover:bg-muted/20 hover:border-primary/40 transition-all group"
                        >
                            <FolderHeart size={64} className="text-muted-foreground group-hover:text-primary transition-colors mb-4" />
                            <h3 className="text-lg font-bold text-foreground">Profile Pictures</h3>
                            <p className="text-xs text-muted-foreground mt-1">User avatars and profile images</p>
                        </button>
                    </div>
                ) : isLoading ? (
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                        {Array.from({ length: 12 }).map((_, i) => (
                            <div key={i} className="aspect-square bg-muted animate-pulse rounded-xl" />
                        ))}
                    </div>
                ) : media.length === 0 ? (
                    <div className="text-center py-16 h-full flex flex-col items-center justify-center">
                        <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mb-4">
                            <Image className="h-8 w-8 text-muted-foreground" />
                        </div>
                        <h3 className="text-lg font-medium">No files yet</h3>
                        <p className="text-muted-foreground mt-1">
                            Upload files or link external URLs to get started
                        </p>
                        <Button className="mt-4" onClick={() => setIsUploadOpen(true)}>
                            <Plus className="h-4 w-4 mr-2" />
                            Upload Files
                        </Button>
                    </div>
                ) : (
                    <div
                        className={
                            viewMode === 'grid'
                                ? 'grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4'
                                : 'space-y-2'
                        }
                    >
                        {media.map((item) => (
                            <MediaCard
                                key={item.id}
                                media={item}
                                onDelete={handleDelete}
                                onUpdate={handleUpdate}
                                selectable={selectionMode}
                                selected={selectedId === item.id}
                                onSelect={() => handleItemSelect(item)}
                            />
                        ))}
                    </div>
                )}
            </div>

            {/* Pagination */}
            {pagination.last_page > 1 && (
                <div className="flex justify-center gap-2 pt-2 border-t border-border/50 shrink-0">
                    <Button
                        variant="outline"
                        onClick={() => handlePageChange(pagination.current_page - 1)}
                        disabled={pagination.current_page === 1}
                        size="sm"
                    >
                        Previous
                    </Button>
                    <span className="flex items-center px-4 text-sm text-muted-foreground">
                        Page {pagination.current_page} of {pagination.last_page}
                    </span>
                    <Button
                        variant="outline"
                        onClick={() => handlePageChange(pagination.current_page + 1)}
                        disabled={pagination.current_page === pagination.last_page}
                        size="sm"
                    >
                        Next
                    </Button>
                </div>
            )}

            {/* Upload Dialog */}
            <Dialog open={isUploadOpen} onOpenChange={setIsUploadOpen}>
                <DialogContent className="sm:max-w-lg">
                    <DialogHeader>
                        <DialogTitle>Upload Files</DialogTitle>
                    </DialogHeader>
                    <MediaUploader
                        onUploadComplete={handleUploadComplete}
                        onAllUploadsComplete={handleAllUploadsComplete}
                        collection={currentFolder || 'default'}
                    />
                </DialogContent>
            </Dialog>

            {/* External URL Dialog */}
            <Dialog open={isExternalOpen} onOpenChange={setIsExternalOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Link External Image</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        <div className="space-y-2">
                            <Label htmlFor="url">Image URL</Label>
                            <Input
                                id="url"
                                type="url"
                                value={externalUrl}
                                onChange={(e) => setExternalUrl(e.target.value)}
                                placeholder="https://example.com/image.jpg"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="title">Title (optional)</Label>
                            <Input
                                id="title"
                                value={externalTitle}
                                onChange={(e) => setExternalTitle(e.target.value)}
                                placeholder="My Image"
                            />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsExternalOpen(false)}>
                            Cancel
                        </Button>
                        <Button onClick={handleLinkExternal} disabled={!externalUrl || isLinking}>
                            {isLinking ? 'Linking...' : 'Link Image'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
