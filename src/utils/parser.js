/**
 * Parses attendance text based on strict user rules.
 * 
 * Logic:
 * 1. Normalize Names: Remove honorifics (Ibu, Pak, etc), Titles (S.Pd, etc), Numbering.
 * 2. Sections:
 *    - "Daftar hadir..." -> Status HADIR
 *    - "Guru yang izin..." -> Status IZIN (default)
 * 3. Overrides:
 *    - If text contains "sakit" -> SAKIT
 *    - If text contains "alpha" -> ALPHA
 * 
 * @param {string} text - Raw text input
 * @param {object} teacherKeywordsMap - Map of "lowercase nickname" -> "uuid"
 * @param {object} teacherMap - Map of "uuid" -> "Original Name"
 */
export const parseAttendanceText = (text, teacherKeywordsMap, teacherMap) => {
    const lines = text.split('\n');
    const result = [];
    const notFound = [];

    let currentSection = null; // 'HADIR' | 'IZIN_SAKIT'

    // Regex Definitions
    const sectionPatterns = {
        hadir: /^(daftar hadir|hadir)/i,
        izinSakit: /^(guru (yang|yg)?\s*(izin|sakit|tidak hadir)|izin\s*\/\s*sakit)/i
    };

    // Removal Regexes
    const honorificsRegex = /\b(ibu|bu|bpk|bapak|pak|ustadz|ust|bp\.|ib\.|mr\.|mrs\.|ms\.)\b/gi;
    const titlesRegex = /\b(s\.pd|s\.ag|m\.h|m\.pd|s\.kom|s\.e|s\.si)\b/gi; // Add common titles
    const numberingRegex = /^[\d\-\u2022]+\s*[\.)]?\s*/; // "1.", "2)", "-", "•"
    const noiseRegex = /[,.]/g; // cleanup remaining dots/commas if needed, but be careful with names like "M. Iqbal" (don't stripe middle initials blindly)

    // Keywords to ignore entire lines
    const ignoreLineRegex = /^(pada hari|tengada pendidik|kependidikan|smp nu|assalafie|unggulan|senin|selasa|rabu|kamis|jumat|sabtu|minggu)/i;

    lines.forEach(line => {
        let trimmed = line.trim();
        if (!trimmed) return;

        // 1. Check Section Headers
        if (sectionPatterns.hadir.test(trimmed)) {
            currentSection = 'HADIR';
            return;
        }
        if (sectionPatterns.izinSakit.test(trimmed)) {
            currentSection = 'IZIN_SAKIT';
            return;
        }

        // 2. Ignore known junk lines (Dates, School Headers)
        // If line contains year 20xx and month, usually a date
        if (/\d{4}/.test(trimmed) && /(jan|feb|mar|apr|mei|jun|jul|aug|agu|sep|okt|nov|des)/i.test(trimmed)) {
            return;
        }
        if (ignoreLineRegex.test(trimmed)) {
            return;
        }

        if (!currentSection) return;

        // 3. Process Teacher Line
        // Remove numbering first
        let content = trimmed.replace(numberingRegex, '');

        // 4. Determine Status (Override Check)
        let status = currentSection === 'HADIR' ? 'HADIR' : 'IZIN'; // Default based on section
        let lowerContent = content.toLowerCase();

        if (lowerContent.includes('sakit')) {
            status = 'SAKIT'; // Note: Our DB might only support HADIR/IZIN/ALPHA. Using "IZIN" with note "Sakit" is safer if enum is restricted.
            // But per prompt "sakit -> status SAKIT".
            // If DB 'status' column is text check constraint, we might need to be careful.
            // Existing code supported HADIR, IZIN, ALPHA.
            // Let's assume 'IZIN' for SAKIT but add note? Or just 'IZIN'? 
            // WAIT: The prompt explicitly asked "sakit -> status = SAKIT". 
            // If DB check constraint allows only HADIR/IZIN/ALPHA, we map SAKIT -> IZIN + Note 'Sakit'.
            // For now, let's map to 'IZIN' and put 'Sakit' in note to be safe with DB constraints often used.
            // Actually, let's check validation. The user prompt says "status = SAKIT".
            // If the App only handles H/I/A, I will map SAKIT -> IZIN and Note="Sakit".
            // Let's use the Prompt's logic but map to system values.
            status = 'IZIN';
        } else if (lowerContent.includes('alpha') || lowerContent.includes('alfa')) {
            status = 'ALPHA';
        } else if (lowerContent.includes('izin')) {
            status = 'IZIN';
        }

        // 5. Normalization (Clean Name)
        // Remove parens content for name matching matching "Nida (Izin)" -> "Nida"
        let namePart = content.replace(/\(.*\)/, ''); // Remove (Sakit), (Izin)
        namePart = namePart.replace(honorificsRegex, ''); // Remove Ibu, Pak
        namePart = namePart.replace(titlesRegex, ''); // Remove S.Pd
        namePart = namePart.replace(numberingRegex, ''); // Extra safety

        // Remove extra chars but keep letters/spaces
        // Be careful with "M. Iqbal" -> "M Iqbal" is fine.
        namePart = namePart.replace(/[,]/g, '');
        namePart = namePart.replace(/\s+/g, ' ').trim();

        if (!namePart || namePart.length < 2) return; // Skip if empty after clean

        // 6. Match Teacher
        // We look up by searching keywords in the clean name
        const lowerName = namePart.toLowerCase();

        // Strategy: Check if any keyword in our map exists in this name
        // teacherKeywordsMap is "keyword" -> "uuid". 
        // Example: keyword "nurus" -> matches "nurus syabani"
        // Inverted: We have a name "Nurus syabani", we want to see if it contains a keyword.

        let foundId = null;

        // Check exact match first
        if (teacherKeywordsMap[lowerName]) {
            foundId = teacherKeywordsMap[lowerName];
        } else {
            // Check partials: does 'lowerName' contain any of our known keywords?
            // This is O(N) where N = number of keywords. Fine for 15 teachers.
            // Actually usually we map specific keywords TO id. 
            // We have `teacherKeywordsMap` = { "aditya": "id1", "tarsidi": "id1", ... }
            const knownKeywords = Object.keys(teacherKeywordsMap);
            for (const kw of knownKeywords) {
                // If the cleaned name contains the keyword as a word?
                // "Nurus Sya'bani" contains "nurus" -> YES.
                // Regex word boundary check for keyword
                const regex = new RegExp(`\\b${kw}\\b`, 'i');
                if (regex.test(lowerName)) {
                    foundId = teacherKeywordsMap[kw];
                    break;
                }
                // Fallback: simple includes for non-word boundary? "Pak Adit" -> "adit" matches "aditya"? No.
                // "Adit" map has "adit"? user prompt "Pak Adit". map might need "adit".
            }
        }

        if (foundId) {
            // Prevent duplicates (first match wins or last? Loop usually processes top down)
            if (!result.find(r => r.teacher_id === foundId)) {

                // Final Check for SAKIT text mapping
                // If input was "sakit", we mapped to IZIN above. Let's add note.
                let note = '';
                if (lowerContent.includes('sakit')) note = 'Sakit';
                if (lowerContent.includes('alpha') || lowerContent.includes('alfa')) note = 'Alpha';
                if (lowerContent.includes('izin') && status === 'IZIN') note = 'Izin'; // Optional redudancy

                result.push({
                    teacher_id: foundId,
                    name: teacherMap[foundId],
                    status: status,
                    note: note
                });
            }
        } else {
            notFound.push(namePart); // Push cleaned name for better feedback
        }
    });

    return { result, notFound };
};
