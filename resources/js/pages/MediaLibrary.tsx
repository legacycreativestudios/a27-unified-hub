import DashboardLayout from '@/components/dashboard/DashboardLayout';
import MediaManager from '@/components/media/MediaManager';
import { useAuth } from '@/contexts/AuthContext';

export default function MediaLibrary() {
    const { isAdmin, isStaff } = useAuth();

    return (
        <DashboardLayout>
            <div className="px-4 md:px-6 py-6 h-[calc(100vh-4rem)] flex flex-col max-w-7xl mx-auto">
                <div className="mb-6 shrink-0">
                    <h1 className="text-2xl font-bold tracking-tight">
                        {(isAdmin || isStaff) ? 'Media Library' : 'My Media'}
                    </h1>
                    <p className="text-muted-foreground">
                        {(isAdmin || isStaff) ? 'Manage all files and assets on the platform.' : 'Manage your personal files and assets.'}
                    </p>
                </div>

                <div className="flex-1 bg-card border border-border/50 rounded-xl p-4 overflow-hidden shadow-sm">
                    <MediaManager forceMine={!isAdmin && !isStaff} />
                </div>
            </div>
        </DashboardLayout>
    );
}
