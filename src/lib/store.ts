import { create } from 'zustand';

interface WorkflowStep {
    id: string;
    stepName: string;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    details: any;
    status: 'running' | 'completed' | 'failed';
}

interface AppState {
    workflowSteps: WorkflowStep[];
    addWorkflowStep: (step: Omit<WorkflowStep, 'id'>) => void;
    updateWorkflowStep: (id: string, updates: Partial<WorkflowStep>) => void;
    clearWorkflowSteps: () => void;
}

export const useAppStore = create<AppState>((set) => ({
    workflowSteps: [],
    addWorkflowStep: (step) =>
        set((state) => ({
            workflowSteps: [...state.workflowSteps, { ...step, id: Math.random().toString(36).substring(7) }],
        })),
    updateWorkflowStep: (id, updates) =>
        set((state) => ({
            workflowSteps: state.workflowSteps.map((s) =>
                s.id === id ? { ...s, ...updates } : s
            ),
        })),
    clearWorkflowSteps: () => set({ workflowSteps: [] }),
}));
