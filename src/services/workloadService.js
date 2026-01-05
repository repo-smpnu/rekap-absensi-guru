import { supabase } from './supabase';

/**
 * Parses the periods string (e.g., "1-2") to return the number of JPs.
 * @param {string} periods - The periods string (e.g., "1", "1-2", "1-3").
 * @returns {number} The calculated JP.
 */
export const calculateJpFromPeriods = (periods) => {
    if (!periods) return 0;

    // Handle ranges like "1-2"
    if (periods.includes('-')) {
        const parts = periods.split('-').map(p => parseInt(p.trim()));
        if (parts.length === 2 && !isNaN(parts[0]) && !isNaN(parts[1])) {
            return Math.abs(parts[1] - parts[0]) + 1;
        }
    }

    // Handle single numbers or fallback
    // If comma separated "1,2", length is 2? Logic: "1" = 1JP.
    // Spec says: "1" = 1 JP. "1-2" = 2 JP.
    // We'll treat a single valid number as 1 JP.
    const num = parseInt(periods);
    return isNaN(num) ? 0 : 1;
};

/**
 * Data structure for Teacher Workload
 * @typedef {Object} WorkloadResult
 * @property {string} teacher - Teacher Name
 * @property {string} subjects - Teacher Subjects
 * @property {Object} daily_breakdown - Keyed by Day (Senin, Selasa...)
 * @property {number} total_jp_week - Total JP per week
 * @property {number} total_jp_month - Total JP per month (x4)
 */

/**
 * Fetches schedules and calculates workload for all teachers or a specific one.
 * @param {string} [teacherId] - Optional teacher ID to filter.
 * @param {number} [weeksInMonth=4] - Multiplier for monthly total.
 * @returns {Promise<{ data: WorkloadResult[], error: any }>}
 */
export const getTeacherWorkload = async (teacherId, weeksInMonth = 4) => {
    let query = supabase
        .from('schedules')
        .select(`
            id,
            day,
            class,
            subject,
            periods,
            teacher_id,
            teachers (
                id,
                name,
                subjects
            )
        `);

    if (teacherId) {
        query = query.eq('teacher_id', teacherId);
    }

    const { data: schedules, error } = await query;

    if (error) {
        console.error("Error fetching schedules for workload:", error);
        return { data: [], error };
    }

    // Process data
    const teacherMap = {};

    schedules.forEach(schedule => {
        // Teacher Data
        const tId = schedule.teacher_id;
        const tName = schedule.teachers?.name || 'Unknown';
        const tSubjects = schedule.teachers?.subjects || '-';

        if (!teacherMap[tId]) {
            teacherMap[tId] = {
                teacher: tName,
                subjects: tSubjects,
                daily_breakdown: {
                    Sn: 0, Sl: 0, Rb: 0, Km: 0, Jm: 0, Sb: 0, Mg: 0 // Short keys or full names? Spec uses "Senin".
                },
                // Let's use full names for clarity/spec compliance "Senin"
                breakdown: {
                    Senin: 0, Selasa: 0, Rabu: 0, Kamis: 0, Jumat: 0, Sabtu: 0, Minggu: 0
                },
                details_by_day: {
                    Senin: [], Selasa: [], Rabu: [], Kamis: [], Jumat: [], Sabtu: [], Minggu: []
                },
                total_jp_week: 0,
                total_jp_month: 0,
                weeks_in_month: weeksInMonth
            };
        }

        // Calculate JP
        const jp = calculateJpFromPeriods(schedule.periods);

        // Add to daily total
        const day = schedule.day; // Assumes "Senin", "Selasa" etc match exactly
        if (teacherMap[tId].breakdown[day] !== undefined) {
            teacherMap[tId].breakdown[day] += jp;
            teacherMap[tId].details_by_day[day].push({
                subject: schedule.subject,
                class: schedule.class,
                jp: jp,
                periods: schedule.periods
            });
        }

        teacherMap[tId].total_jp_week += jp;
    });

    // Finalize Monthly
    const results = Object.values(teacherMap).map(Record => {
        Record.total_jp_month = Record.total_jp_week * weeksInMonth;
        return Record;
    });

    return { data: results, error: null };
};
