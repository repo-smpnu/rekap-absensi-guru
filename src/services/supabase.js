import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

const isConfigured = supabaseUrl && supabaseAnonKey;

if (!isConfigured) {
    console.error('Supabase Config Missing. Please check .env file.');
}

// Export safe client or a mock that returns errors
export const supabase = isConfigured
    ? createClient(supabaseUrl, supabaseAnonKey)
    : {
        from: () => ({
            select: () => Promise.resolve({ data: null, error: { message: 'Supabase URL/Key missing. Cek config.' } }),
            insert: () => Promise.resolve({ data: null, error: { message: 'Supabase URL/Key missing. Cek config.' } }),
            update: () => Promise.resolve({ data: null, error: { message: 'Supabase URL/Key missing. Cek config.' } }),
            delete: () => Promise.resolve({ data: null, error: { message: 'Supabase URL/Key missing. Cek config.' } }),
            upsert: () => Promise.resolve({ data: null, error: { message: 'Supabase URL/Key missing. Cek config.' } }),
        }),
        channel: () => ({
            on: () => ({ subscribe: () => ({ unsubscribe: () => { } }) }),
        })
    };
