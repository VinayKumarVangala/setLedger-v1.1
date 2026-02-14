import { v4 as uuidv4 } from 'uuid';

export class UserIDGenerator {
    /**
     * Generates a new Organization ID.
     * Format: ORG-<8hex>
     */
    static generateOrgId(): string {
        const uuid = uuidv4();
        const hex = uuid.split('-')[0];
        return `ORG-${hex}`;
    }

    /**
     * Generates a new Member ID based on Organization ID and sequence number.
     * Format: ORG-<8hex>-U-<6dig>
     * @param orgId The organization ID
     * @param sequence The atomic sequence number for the user in the org
     */
    static generateMemberId(orgId: string, sequence: number): string {
        if (!/^ORG-[0-9a-f]{8}$/i.test(orgId)) {
            throw new Error('Invalid Organization ID format');
        }
        const sequenceStr = sequence.toString().padStart(6, '0');
        return `${orgId}-U-${sequenceStr}`;
    }

    /**
     * Parses a User ID into its component parts.
     * @param userId The User ID to parse
     */
    static parseUserId(userId: string): { orgId: string; memberSequence: number; isValid: boolean } {
        const regex = /^(ORG-[0-9a-f]{8})-U-(\d{6})$/i;
        const match = userId.match(regex);

        if (!match) {
            return { orgId: '', memberSequence: 0, isValid: false };
        }

        const [, orgId, sequenceStr] = match;
        const memberSequence = parseInt(sequenceStr, 10);

        return { orgId, memberSequence, isValid: true };
    }
}
