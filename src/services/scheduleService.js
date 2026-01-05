import { supabase } from './supabase';

export const getSchedules = async () => {
    const { data, error } = await supabase
        .from('schedules')
        .select(`
      *,
      teachers (name)
    `)
        .order('day')
        .order('periods');
    return { data, error };
};

export const getSchedulesByDay = async (day) => {
    const { data, error } = await supabase
        .from('schedules')
        .select(`
      *,
      teachers (name)
    `)
        .ilike('day', day) // Case insensitive match
        .order('periods');
    return { data, error };
};

export const addSchedule = async (schedule) => {
    const { data, error } = await supabase
        .from('schedules')
        .insert(schedule)
        .select();
    return { data, error };
};

export const deleteSchedule = async (id) => {
    const { error } = await supabase
        .from('schedules')
        .delete()
        .eq('id', id);
    return { error };
};

export const updateSchedule = async (id, schedule) => {
    const { data, error } = await supabase
        .from('schedules')
        .update(schedule)
        .eq('id', id)
        .select();
    return { data, error };
};
