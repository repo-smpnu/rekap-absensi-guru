import { supabase } from './supabase';

export const getTeachers = async () => {
    const { data, error } = await supabase
        .from('teachers')
        .select('*')
        .order('name');
    return { data, error };
};

export const addTeacher = async (teacher) => {
    const { data, error } = await supabase
        .from('teachers')
        .insert(teacher)
        .select();
    return { data, error };
};

export const updateTeacher = async (id, teacher) => {
    const { data, error } = await supabase
        .from('teachers')
        .update(teacher)
        .eq('id', id)
        .select();
    return { data, error };
};

export const deleteTeacher = async (id) => {
    // Check references first? Cascade will handle it based on schema
    const { error } = await supabase
        .from('teachers')
        .delete()
        .eq('id', id);
    return { error };
};
