import { useState, useEffect } from 'react';
import axios from 'axios';

type Option = {
    id: number;
    name: string;
    slug: string;
    type?: string; // For skills
};

export const useMasterData = (types: string[] = []) => {
    const [data, setData] = useState<Record<string, Option[]>>({});
    const [loading, setLoading] = useState(true);

    const fetchAll = async () => {
        setLoading(true);
        const promises = types.map(type =>
            axios.get(`/attributes/${type}`).then(res => ({ type, data: res.data }))
        );

        try {
            const results = await Promise.all(promises);
            const newData: Record<string, Option[]> = {};
            results.forEach(({ type, data }) => {
                newData[type] = data;
            });
            setData(newData);
        } catch (error) {
            console.error("Failed to fetch master data", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (types.length > 0) {
            fetchAll();
        }
    }, [JSON.stringify(types)]);

    return { data, loading, refetch: fetchAll };
};
