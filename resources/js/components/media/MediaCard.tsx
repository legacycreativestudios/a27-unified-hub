import { useState } from 'react';
import { Trash2, Edit2, ExternalLink, Download, MoreVertical, Image, FileText, File } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
    DialogFooter,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import axios from 'axios';

interface MediaItem {
    id: number;
    filename: string;
    original_name: string;
    url: string;
    thumbnail_url: string;
    mime_type: string;
    size: number;
    alt_text: string | null;
    title: string | null;
    description: string | null;
    is_external: boolean;
    is_image: boolean;
    created_at: string;
}

interface MediaCardProps {
    media: MediaItem;
    onSelect?: (media: MediaItem) => void;
    onDelete?: (id: number) => void;
    onUpdate?: (media: MediaItem) => void;
    selectable?: boolean;
    selected?: boolean;
}

export default function MediaCard({
    media,
    onSelect,
    onDelete,
    onUpdate,
    selectable = false,
    selected = false,
}: MediaCardProps) {
    const [isEditOpen, setIsEditOpen] = useState(false);
    const [isDeleteOpen, setIsDeleteOpen] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [editForm, setEditForm] = useState({
        title: media.title || '',
        alt_text: media.alt_text || '',
        description: media.description || '',
    });

    const formatSize = (bytes: number) => {
        if (bytes === 0) return '0 B';
        const k = 1024;
        const sizes = ['B', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
    };

    const getFileIcon = () => {
        if (media.is_image) {
            return <Image className="h-12 w-12 text-blue-400" />;
        }
        if (media.mime_type.includes('pdf')) {
            return <FileText className="h-12 w-12 text-red-400" />;
        }
        return <File className="h-12 w-12 text-gray-400" />;
    };

    const handleCardClick = () => {
        if (selectable && onSelect) {
            onSelect(media);
        }
    };

    const handleDelete = async () => {
        setIsDeleting(true);
        try {
            await axios.delete(`/media/${media.id}`);
            onDelete?.(media.id);
            setIsDeleteOpen(false);
        } catch (error) {
            console.error('Failed to delete media:', error);
        } finally {
            setIsDeleting(false);
        }
    };

    const handleSave = async () => {
        setIsSaving(true);
        try {
            const response = await axios.put(`/media/${media.id}`, editForm);
            onUpdate?.(response.data.media);
            setIsEditOpen(false);
        } catch (error) {
            console.error('Failed to update media:', error);
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <>
            <div
                className={`
                    group relative rounded-xl border bg-card overflow-hidden
                    transition-all duration-200
                    ${selectable ? 'cursor-pointer hover:border-primary' : ''}
                    ${selected ? 'ring-2 ring-primary border-primary' : 'border-border'}
                `}
                onClick={handleCardClick}
            >
                {/* Thumbnail / Preview */}
                <div className="aspect-square bg-muted flex items-center justify-center overflow-hidden">
                    {media.is_image ? (
                        <img
                            src={media.url}
                            alt={media.alt_text || media.title || media.filename}
                            className="w-full h-full object-cover"
                            loading="lazy"
                        />
                    ) : (
                        getFileIcon()
                    )}
                </div>

                {/* External indicator */}
                {media.is_external && (
                    <div className="absolute top-2 left-2 bg-black/60 text-white text-xs px-2 py-1 rounded flex items-center gap-1">
                        <ExternalLink className="h-3 w-3" />
                        External
                    </div>
                )}

                {/* Selection checkbox */}
                {selectable && (
                    <div className={`
                        absolute top-2 right-2 h-5 w-5 rounded-full border-2
                        flex items-center justify-center transition-colors
                        ${selected ? 'bg-primary border-primary' : 'bg-white/80 border-gray-300'}
                    `}>
                        {selected && (
                            <svg className="h-3 w-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                            </svg>
                        )}
                    </div>
                )}

                {/* Actions menu (when not selectable) */}
                {!selectable && (
                    <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button variant="secondary" size="icon" className="h-8 w-8">
                                    <MoreVertical className="h-4 w-4" />
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                                <DropdownMenuItem onClick={() => setIsEditOpen(true)}>
                                    <Edit2 className="h-4 w-4 mr-2" />
                                    Edit Details
                                </DropdownMenuItem>
                                <DropdownMenuItem asChild>
                                    <a href={media.url} target="_blank" rel="noopener noreferrer">
                                        <Download className="h-4 w-4 mr-2" />
                                        {media.is_external ? 'Open' : 'Download'}
                                    </a>
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                    className="text-red-600"
                                    onClick={() => setIsDeleteOpen(true)}
                                >
                                    <Trash2 className="h-4 w-4 mr-2" />
                                    Delete
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </div>
                )}

                {/* File info */}
                <div className="p-3">
                    <p className="text-sm font-medium truncate" title={media.original_name}>
                        {media.title || media.original_name}
                    </p>
                    <p className="text-xs text-muted-foreground">{formatSize(media.size)}</p>
                </div>
            </div>

            {/* Edit Dialog */}
            <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Edit Media Details</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        <div className="space-y-2">
                            <Label htmlFor="title">Title</Label>
                            <Input
                                id="title"
                                value={editForm.title}
                                onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="alt_text">Alt Text</Label>
                            <Input
                                id="alt_text"
                                value={editForm.alt_text}
                                onChange={(e) => setEditForm({ ...editForm, alt_text: e.target.value })}
                                placeholder="Describe this image for accessibility"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="description">Description</Label>
                            <Textarea
                                id="description"
                                value={editForm.description}
                                onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                                rows={3}
                            />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsEditOpen(false)}>
                            Cancel
                        </Button>
                        <Button onClick={handleSave} disabled={isSaving}>
                            {isSaving ? 'Saving...' : 'Save Changes'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Delete Confirmation */}
            <Dialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Delete Media</DialogTitle>
                        <DialogDescription>
                            Are you sure you want to delete "{media.title || media.original_name}"? This action cannot be undone.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsDeleteOpen(false)}>
                            Cancel
                        </Button>
                        <Button variant="destructive" onClick={handleDelete} disabled={isDeleting}>
                            {isDeleting ? 'Deleting...' : 'Delete'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
}
