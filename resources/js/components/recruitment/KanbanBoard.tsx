import { useState } from "react";
import {
    DndContext,
    DragOverlay,
    closestCorners,
    KeyboardSensor,
    PointerSensor,
    useSensor,
    useSensors,
    DragStartEvent,
    DragOverEvent,
    DragEndEvent,
} from "@dnd-kit/core";
import {
    SortableContext,
    sortableKeyboardCoordinates,
    verticalListSortingStrategy,
    useSortable
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { formatDistanceToNow } from "date-fns";

// Types
export type PipelineStage = "Applied" | "Screening" | "Interview" | "Offer" | "Hired" | "Rejected";

export interface Candidate {
    id: string;
    name: string;
    role: string;
    avatar?: string;
    applied_at: string;
    stage: PipelineStage;
    match_score?: number;
    vetting_notes?: string[];
}

interface KanbanBoardProps {
    initialCandidates: Candidate[];
    onStatusChange?: (candidateId: string, newStage: PipelineStage) => void;
}

// Sortable Item Component (Candidate Card)
const SortableCandidate = ({ candidate }: { candidate: Candidate }) => {
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging
    } = useSortable({ id: candidate.id, data: { ...candidate } });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.5 : 1,
    };

    const hasWarnings = candidate.vetting_notes && candidate.vetting_notes.length > 0;

    return (
        <div ref={setNodeRef} style={style} {...attributes} {...listeners} className="mb-3 transition-shadow">
            <Card className="cursor-grab active:cursor-grabbing bg-card/60 backdrop-blur-sm border-white/10">
                <CardContent className="p-3">
                    <div className="flex items-start justify-between">
                        <div className="flex items-center gap-2">
                            <Avatar className="h-8 w-8">
                                <AvatarImage src={candidate.avatar} />
                                <AvatarFallback>{candidate.name.substring(0, 2).toUpperCase()}</AvatarFallback>
                            </Avatar>
                            <div>
                                <p className="text-sm font-semibold leading-none">{candidate.name}</p>
                                <p className="text-xs text-muted-foreground mt-0.5">{candidate.role}</p>
                            </div>
                        </div>
                        <div className="flex flex-col items-end gap-1">
                            {candidate.match_score !== undefined && (
                                <Badge variant={candidate.match_score >= 75 ? "default" : candidate.match_score >= 50 ? "secondary" : "destructive"} className="text-[10px] h-5 px-1.5">
                                    {Math.round(candidate.match_score)}%
                                </Badge>
                            )}
                        </div>
                    </div>

                    {hasWarnings && (
                        <div className="mt-2 text-[10px] text-amber-600 bg-amber-50 rounded px-2 py-1 border border-amber-100 dark:bg-amber-900/20 dark:text-amber-400 dark:border-amber-800/50">
                            {candidate.vetting_notes![0]} {candidate.vetting_notes!.length > 1 && `+${candidate.vetting_notes!.length - 1} more`}
                        </div>
                    )}

                    <div className="mt-2 flex items-center justify-between text-xs text-muted-foreground border-t pt-2 border-border/50">
                        <span>{formatDistanceToNow(new Date(candidate.applied_at), { addSuffix: true })}</span>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
};

// Column Component
const KanbanColumn = ({ id, title, count, children }: { id: string, title: string, count: number, children: React.ReactNode }) => {
    const { setNodeRef } = useSortable({ id, data: { type: 'Column' } });

    // Use map to get color stripe
    const colors: Record<string, string> = {
        "Applied": "bg-blue-500",
        "Screening": "bg-purple-500",
        "Interview": "bg-orange-500",
        "Offer": "bg-yellow-500",
        "Hired": "bg-green-500",
        "Rejected": "bg-red-500",
    };

    return (
        <div className="flex flex-col h-full min-w-[280px] w-full bg-muted/30 rounded-xl p-2 border border-border/50">
            <div className={`p-3 mb-2 rounded-lg bg-background/50 border border-border/50 flex items-center justify-between ${id === 'Hired' ? 'border-green-500/20' : ''}`}>
                <div className="flex items-center gap-2">
                    <div className={`w-2 h-2 rounded-full ${colors[id] || 'bg-gray-500'}`} />
                    <h3 className="font-semibold text-sm">{title}</h3>
                </div>
                <Badge variant="outline" className="text-xs bg-background/50">{count}</Badge>
            </div>
            <div ref={setNodeRef} className="flex-1 overflow-y-auto px-1">
                {children}
            </div>
        </div>
    );
};


export const KanbanBoard = ({ initialCandidates, onStatusChange }: KanbanBoardProps) => {
    const [items, setItems] = useState<Candidate[]>(initialCandidates);
    const [activeId, setActiveId] = useState<string | null>(null);

    const sensors = useSensors(
        useSensor(PointerSensor),
        useSensor(KeyboardSensor, {
            coordinateGetter: sortableKeyboardCoordinates,
        })
    );

    const stages: PipelineStage[] = ["Applied", "Screening", "Interview", "Offer", "Hired", "Rejected"];

    // Helper to get items by stage
    const getItemsByStage = (stage: PipelineStage) => items.filter((item) => item.stage === stage);

    const handleDragStart = (event: DragStartEvent) => {
        setActiveId(event.active.id as string);
    };

    const handleDragOver = (event: DragOverEvent) => {
        const { active, over } = event;
        if (!over) return;

        const activeId = active.id;
        const overId = over.id;

        // Find the containers (stages)
        const activeItem = items.find(item => item.id === activeId);
        const overItem = items.find(item => item.id === overId);

        if (!activeItem) return;

        const activeStage = activeItem.stage;
        const overStage = overItem ? overItem.stage : (stages.includes(overId as PipelineStage) ? overId as PipelineStage : null);

        if (activeStage !== overStage && overStage) {
            setItems((prev) => {
                return prev.map(item =>
                    item.id === activeId ? { ...item, stage: overStage } : item
                );
            });
        }
    };

    const handleDragEnd = (event: DragEndEvent) => {
        const { active, over } = event;
        setActiveId(null);

        if (!over) return;

        const activeId = active.id;
        const overId = over.id;

        const activeItem = items.find(item => item.id === activeId);

        // If dropped over a column directly or an item in another column
        const overItem = items.find(item => item.id === overId);
        const targetStage = overItem ? overItem.stage : (stages.includes(overId as PipelineStage) ? overId as PipelineStage : null);

        if (activeItem && targetStage && activeItem.stage !== targetStage) {
            // Notify parent of change
            if (onStatusChange) onStatusChange(activeId as string, targetStage);
        }
    };

    return (
        <DndContext
            sensors={sensors}
            collisionDetection={closestCorners}
            onDragStart={handleDragStart}
            onDragOver={handleDragOver}
            onDragEnd={handleDragEnd}
        >
            <div className="flex h-[calc(100vh-220px)] gap-4 overflow-x-auto pb-4">
                {stages.map((stage) => (
                    <SortableContext
                        key={stage}
                        items={getItemsByStage(stage).map((item) => item.id)}
                        strategy={verticalListSortingStrategy}
                    >
                        <KanbanColumn id={stage} title={stage} count={getItemsByStage(stage).length}>
                            {getItemsByStage(stage).map((candidate) => (
                                <SortableCandidate key={candidate.id} candidate={candidate} />
                            ))}
                        </KanbanColumn>
                    </SortableContext>
                ))}
            </div>

            <DragOverlay>
                {activeId ? (
                    <SortableCandidate candidate={items.find(i => i.id === activeId)!} />
                ) : null}
            </DragOverlay>
        </DndContext>
    );
};
