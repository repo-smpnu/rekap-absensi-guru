import { useState, useEffect, useMemo } from 'react';
import { getTeachers } from '../services/teacherService';
import { supabase } from '../services/supabase';

export const useTeacherMap = () => {
    const [teachers, setTeachers] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchTeachers = async () => {
        try {
            const { data, error } = await getTeachers();
            if (error) throw error;
            setTeachers(data || []);
        } catch (err) {
            console.error('Error fetching teachers:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTeachers();

        // Realtime subscription
        const subscription = supabase
            .channel('teachers_changes')
            .on('postgres_changes', { event: '*', schema: 'public', table: 'teachers' }, () => {
                fetchTeachers();
            })
            .subscribe();

        return () => {
            subscription.unsubscribe();
        };
    }, []);

    const teacherMap = useMemo(() => {
        return teachers.reduce((acc, curr) => {
            acc[curr.id] = curr.name;
            return acc;
        }, {});
    }, [teachers]);

    const teacherKeywordsMap = useMemo(() => {
        return teachers.reduce((acc, curr) => {
            // Assume keywords are used for parsing, simplified map or just return helpers
            // Maybe name -> id map for reverse lookup
            acc[curr.name.toLowerCase()] = curr.id;
            // Also map alias/keywords to ID
            if (curr.keywords && Array.isArray(curr.keywords)) {
                curr.keywords.forEach(k => {
                    acc[k.toLowerCase()] = curr.id;
                });
            }
            return acc;
        }, {});
    }, [teachers]);

    return { teachers, teacherMap, teacherKeywordsMap, loading, refresh: fetchTeachers };
};
