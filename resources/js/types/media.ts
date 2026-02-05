export interface MediaItem {
    id: number;
    path: string;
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

export interface MediaPickerConfig {
    open: boolean;
    onSelect: (media: MediaItem | MediaItem[]) => void;
    multiple?: boolean;
    collection?: string;
    accept?: 'all' | 'images' | 'documents';
}
