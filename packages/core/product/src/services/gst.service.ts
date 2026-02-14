export class GstService {
    /**
     * Validate HSN Code (Harmonized System of Nomenclature)
     * Validates 4, 6, or 8 digit HSN codes.
     */
    validateHsn(hsn: string): boolean {
        const hsnRegex = /^\d{4}(\d{2})?(\d{2})?$/;
        return hsnRegex.test(hsn);
    }

    /**
     * Validate SAC Code (Services Accounting Code)
     * Validates 6 digit SAC codes (Services usually start with 99).
     */
    validateSac(sac: string): boolean {
        const sacRegex = /^99\d{4}$/;
        return sacRegex.test(sac);
    }

    /**
     * Calculate exact GST amount based on rate and price.
     * Note: This assumes price is exclusive of tax.
     */
    calculateTaxAmount(price: number, rate: number): number {
        return parseFloat(((price * rate) / 100).toFixed(2));
    }

    /**
       * Determine GST split (CGST/SGST vs IGST) based on location.
       * This is simplified; assumes we pass state codes or similar context.
       */
    calculateGstSplit(taxAmount: number, isInterState: boolean): { cgst: number; sgst: number; igst: number } {
        if (isInterState) {
            return { cgst: 0, sgst: 0, igst: taxAmount };
        }
        const halfTax = parseFloat((taxAmount / 2).toFixed(2));
        // Handle floating point oddities if total isn't even split? 
        // Typically, we just split. Rounding might apply.
        return { cgst: halfTax, sgst: halfTax, igst: 0 };
    }
}
