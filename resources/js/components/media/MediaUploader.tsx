import { useState, useCallback, useEffect } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, X, FileImage, File, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import axios from 'axios';

interface MediaUploaderProps {
    onUploadComplete?: (media: any) => void;
    onAllUploadsComplete?: (mediaItems: any[]) => void;
    onError?: (error: string) => void;
    collection?: string;
    maxFiles?: number;
    accept?: Record<string, string[]>;
}

interface UploadingFile {
    file: File;
    progress: number;
    error?: string;
    isProcessing?: boolean;
}

export default function MediaUploader({
    onUploadComplete,
    onAllUploadsComplete,
    onError,
    collection = 'default',
    maxFiles = 10,
    accept: propAccept,
}: MediaUploaderProps) {
    const [uploadingFiles, setUploadingFiles] = useState<UploadingFile[]>([]);
    const [isUploading, setIsUploading] = useState(false);
    const [config, setConfig] = useState<{ maxSize: number; accept: Record<string, string[]> } | null>(null);

    useEffect(() => {
        const fetchConfig = async () => {
            try {
                const { data } = await axios.get('/public/config');
                const maxSize = (parseInt(data.max_file_size) || 10240) * 1024;

                // Parse allowed_file_types string into react-dropzone object format
                const allowedTypes = data.allowed_file_types || 'image/*,application/pdf';
                const acceptObj: Record<string, string[]> = {};
                allowedTypes.split(',').forEach((type: string) => {
                    acceptObj[type.trim()] = [];
                });

                setConfig({
                    maxSize,
                    accept: propAccept || acceptObj
                });
            } catch (error) {
                console.error("Failed to fetch upload config", error);
                // Fallback to defaults
                setConfig({
                    maxSize: 10 * 1024 * 1024,
                    accept: propAccept || {
                        'image/*': ['.png', '.jpg', '.jpeg', '.gif', '.webp', '.svg'],
                        'application/pdf': ['.pdf'],
                    }
                });
            }
        };

        fetchConfig();
    }, [propAccept]);


    const onDrop = useCallback(async (acceptedFiles: File[]) => {
        if (acceptedFiles.length === 0) return;

        const filesToUpload = acceptedFiles.slice(0, maxFiles);
        setUploadingFiles(filesToUpload.map((file) => ({ file, progress: 0 })));
        setIsUploading(true);

        const uploadResults: any[] = [];
        const promises = filesToUpload.map(async (file, index) => {
            try {
                const formData = new FormData();
                formData.append('file', file);
                formData.append('collection', collection);

                const response = await axios.post('/media', formData, {
                    headers: { 'Content-Type': 'multipart/form-data' },
                    onUploadProgress: (progressEvent) => {
                        const percentCompleted = Math.round(
                            (progressEvent.loaded * 100) / (progressEvent.total || 1)
                        );
                        setUploadingFiles((prev) => {
                            const updated = [...prev];
                            updated[index] = {
                                ...updated[index],
                                progress: percentCompleted,
                                isProcessing: percentCompleted === 100
                            };
                            return updated;
                        });
                    },
                });

                uploadResults.push(response.data.media);
                onUploadComplete?.(response.data.media);
                return true;
            } catch (error: any) {
                let errorMsg = 'Upload failed';

                if (error.response?.data?.errors) {
                    const validationErrors = error.response.data.errors;
                    errorMsg = Object.values(validationErrors).flat().join(', ');
                } else if (error.response?.data?.message) {
                    errorMsg = error.response.data.message;
                }

                setUploadingFiles((prev) => {
                    const updated = [...prev];
                    updated[index] = { ...updated[index], error: errorMsg, isProcessing: false };
                    return updated;
                });
                onError?.(errorMsg);
                return false;
            }
        });

        await Promise.all(promises);

        setIsUploading(false);
        if (uploadResults.length > 0) {
            onAllUploadsComplete?.(uploadResults);
        }

        // Clear completed uploads after a delay
        setTimeout(() => {
            setUploadingFiles((prev) => prev.filter((f) => f.error));
        }, 2000);
    }, [collection, maxFiles, onUploadComplete, onAllUploadsComplete, onError]);

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop,
        accept: config?.accept,
        maxSize: config?.maxSize,
        maxFiles,
        disabled: isUploading || !config,
    });

    const removeFile = (index: number) => {
        setUploadingFiles((prev) => prev.filter((_, i) => i !== index));
    };

    const getFileIcon = (file: File) => {
        if (file.type.startsWith('image/')) {
            return <FileImage className="h-5 w-5 text-blue-500" />;
        }
        return <File className="h-5 w-5 text-gray-500" />;
    };

    const formatSize = (bytes: number) => {
        const kb = bytes / 1024;
        if (kb >= 1024) return `${(kb / 1024).toFixed(0)}MB`;
        return `${kb.toFixed(0)}KB`;
    };

    return (
        <div className="space-y-4">
            <div
                {...getRootProps()}
                className={`
                    border-2 border-dashed rounded-xl p-8 text-center cursor-pointer
                    transition-colors duration-200
                    ${isDragActive ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/20'}
                    ${isUploading || !config ? 'opacity-50 cursor-not-allowed' : ''}
                `}
            >
                <input {...getInputProps()} />
                <div className="flex flex-col items-center gap-2">
                    <div className="p-3 bg-primary/10 rounded-full">
                        <Upload className="h-6 w-6 text-primary" />
                    </div>
                    {isDragActive ? (
                        <p className="text-primary font-medium">Drop files here...</p>
                    ) : (
                        <>
                            <p className="font-medium">Drag & drop files here</p>
                            <p className="text-sm text-muted-foreground">or click to browse</p>
                        </>
                    )}
                    <p className="text-xs text-muted-foreground mt-2">
                        Max size: {config ? formatSize(config.maxSize) : '...'}
                    </p>
                </div>
            </div>

            {/* Upload Progress */}
            {uploadingFiles.length > 0 && (
                <div className="space-y-2">
                    {uploadingFiles.map((item, index) => (
                        <div
                            key={index}
                            className="flex items-center gap-3 p-3 bg-card rounded-lg border border-border"
                        >
                            {getFileIcon(item.file)}
                            <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium truncate">{item.file.name}</p>
                                {item.error ? (
                                    <p className="text-xs text-red-500">{item.error} </p>
                                ) : item.isProcessing ? (
                                    <p className="text-xs text-blue-500 flex items-center gap-1">
                                        <Loader2 className="h-3 w-3 animate-spin" />
                                        Processing...
                                    </p>
                                ) : item.progress < 100 ? (
                                    <Progress value={item.progress} className="h-1 mt-1" />
                                ) : (
                                    <p className="text-xs text-green-500">Uploaded</p>
                                )}
                            </div>
                            {item.progress < 100 && !item.error ? (
                                <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                            ) : (
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-8 w-8"
                                    onClick={() => removeFile(index)}
                                >
                                    <X className="h-4 w-4" />
                                </Button>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
