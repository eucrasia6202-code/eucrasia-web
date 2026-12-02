export const displayPrice = (p) => {
    if (p == null || p === '') return '₹0';
    const str = String(p).trim();
    
    if (str.toLowerCase().includes('request')) {
        return str;
    }
    
    if (/Rs\.?\s*(\d+)/i.test(str)) {
        return str.replace(/Rs\.?\s*(\d+)/i, (match, numStr) => {
             return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(Number(numStr));
        });
    }

    if (/[a-zA-Z]/.test(str) && !str.includes('₹')) {
        return str;
    }

    const cleaned = str.replace(/[^0-9.]/g, "");
    if (!cleaned) return str; 
    
    const num = Number(cleaned);
    if (isNaN(num)) return str;
    
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(num);
};
