// ตัวอย่างฟังก์ชันที่ดึงมาทดสอบ (ในงานจริงควร export จาก app.js)
function escapeHTML(str) {
    if (!str) return '';
    return str.replace(/[&<>"']/g, function(match) {
        const masks = {
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#x27;'
        };
        return masks[match];
    });
}

// 🧪 เริ่มต้นการเขียน Test Cases
describe('Security: escapeHTML function', () => {
    test('ควรแปลงเครื่องหมาย < และ > เป็น HTML Entities', () => {
        const input = '<script>alert("XSS")</script>';
        const expected = '&lt;script&gt;alert(&quot;XSS&quot;)&lt;/script&gt;';
        expect(escapeHTML(input)).toBe(expected);
    });

    test('ควรคืนค่าเป็นค่าว่างหากรับค่า null หรือ undefined', () => {
        expect(escapeHTML(null)).toBe('');
        expect(escapeHTML(undefined)).toBe('');
    });
});

describe('Logic: Filter Logic', () => {
    const mockPets = [
        { petName: 'ทองหยิบ', petType: 'แมว' },
        { petName: 'ด่าง', petType: 'สุนัข' }
    ];

    test('ควรกรองข้อมูลเฉพาะประเภทที่เลือก', () => {
        const result = mockPets.filter(p => p.petType === 'แมว');
        expect(result).toHaveLength(1);
        expect(result[0].petName).toBe('ทองหยิบ');
    });
});