import { create } from 'zustand';

import { Filter } from '../features/tasks/model';

interface FilterState {
    search: string;
    status: Filter;
    setSearch: (search: string) => void;
    setStatus: (status: Filter) => void;
}

export const useFilters = create<FilterState>(set => ({
    search: '',
    status: 'all',

    setSearch: search => set({
        search
    }),

    setStatus: status => set({
        status
    })
}));
