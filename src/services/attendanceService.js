import { supabase } from './supabase';

export const getAttendances = async ({ month, year, teacherId, page = 0, limit = 50, search = '' }) => {
    // If searching by teacher name, we need an inner join to filter attendances by the related teacher's name.
    // Otherwise, a standard left join (implied by default or explicit) is fine.

    // Construct select query
    let selectQuery = `
      *,
      teachers (name)
    `;

    if (search) {
        // Use !inner to filter the parent (attendances) based on the child (teachers) condition
        selectQuery = `
            *,
            teachers!inner (name)
        `;
    }

    let query = supabase
        .from('attendances')
        .select(selectQuery, { count: 'exact' });

    // Filter by date range (Month/Year)
    if (month && year) {
        const startDate = new Date(year, month - 1, 1).toISOString().split('T')[0];
        const endDate = new Date(year, month, 0).toISOString().split('T')[0];
        query = query.gte('date', startDate).lte('date', endDate);
    }

    // Filter by Teacher
    if (teacherId) {
        query = query.eq('teacher_id', teacherId);
    }

    // Search by Teacher Name
    if (search) {
        query = query.ilike('teachers.name', `%${search}%`);
    }

    const from = page * limit;
    const to = from + limit - 1;

    query = query
        .range(from, to)
        .order('date', { ascending: false });

    const { data, count, error } = await query;
    return { data, count, error };
};

export const submitAttendance = async (attendanceData) => {
    // attendanceData: { date, day, teacher_id, status, note }
    // Upsert based on (date, teacher_id) if constraint exists.
    // We didn't explicitly create a constraint in schema.sql but we should have. 
    // RLS allows insert.

    // Note: 'upsert' works if there is a PRIMARY KEY or UNIQUE constraint.
    // We need to ensure uniqueness.

    const { data, error } = await supabase
        .from('attendances')
        .upsert(attendanceData, { onConflict: 'date, teacher_id' }); // Assuming we add this constraint or logic

    return { data, error };
};

export const getMonthlyRekapData = async (month, year) => {
    // Fetch all for the month to calculate stats
    // Optimization: use RPC if available, or just fetch lightweight fields
    const startDate = new Date(year, month - 1, 1).toISOString().split('T')[0];
    const endDate = new Date(year, month, 0).toISOString().split('T')[0];

    const { data, error } = await supabase
        .from('attendances')
        .select('id, teacher_id, status, date, note, teachers(name)')
        .gte('date', startDate)
        .lte('date', endDate);

    return { data, error };
};

export const getDailyAttendance = async (dateStr) => {
    // dateStr format: YYYY-MM-DD
    const { data, error } = await supabase
        .from('attendances')
        .select('teacher_id, status, note, teachers(name)')
        .eq('date', dateStr);
    return { data, error };
};
