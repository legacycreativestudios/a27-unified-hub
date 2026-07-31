
import MediaManager from '@/components/media/MediaManager';
import { useAuth } from '@/contexts/AuthContext';

export default function MediaLibrary() {
    const { isAdmin, isStaff } = useAuth();

    return (
        
            <div className="space-y-6 max-w-7xl mx-auto">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">
                        {(isAdmin || isStaff) ? 'Media Library' : 'My Media'}
                    </h1>
                    <p className="text-muted-foreground">
                        {(isAdmin || isStaff) ? 'Manage all files and assets on the platform.' : 'Manage your personal files and assets.'}
                    </p>
                </div>

                <MediaManager forceMine={!isAdmin && !isStaff} />
            </div>
        
    );
}
