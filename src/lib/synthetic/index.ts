import { faker } from '@faker-js/faker';
import { ScenarioProvider } from '../ai/scenario-provider';

// Types to match Prisma models partially for generation
interface GeneratedRisk {
    riskId: string;
    description: string;
    likelihood: number;
    impact: number;
    status: 'OPEN' | 'MITIGATED' | 'ACCEPTED';
}

interface GeneratedControl {
    controlId: string;
    title: string;
    description: string;
    status: 'DRAFT' | 'IMPLEMENTED' | 'REVIEW';
}

interface GeneratedEvidence {
    title: string;
    fileName: string;
    fileSize: number;
    fileUrl: string;
    fileHash: string;
}

export const synthetic = {
    risk: {
        generate: (count: number = 1): GeneratedRisk[] => {
            return Array.from({ length: count }).map(() => ({
                riskId: `R-${faker.number.int({ min: 100, max: 999 })}`,
                description: faker.company.buzzPhrase(),
                likelihood: faker.number.int({ min: 1, max: 5 }),
                impact: faker.number.int({ min: 1, max: 5 }),
                status: faker.helpers.arrayElement(['OPEN', 'MITIGATED', 'ACCEPTED']),
            }));
        },
    },

    control: {
        generate: (count: number = 1, frameworkPrefix: string = 'AC'): GeneratedControl[] => {
            return Array.from({ length: count }).map(() => ({
                controlId: `${frameworkPrefix}-${faker.number.int({ min: 1, max: 99 }).toString().padStart(2, '0')}`,
                title: faker.company.catchPhrase(),
                description: faker.lorem.paragraph(),
                status: faker.helpers.arrayElement(['DRAFT', 'IMPLEMENTED', 'REVIEW']),
            }));
        },
    },

    evidence: {
        generate: (count: number = 1): GeneratedEvidence[] => {
            return Array.from({ length: count }).map(() => {
                const ext = faker.helpers.arrayElement(['pdf', 'docx', 'png', 'txt']);
                return {
                    title: faker.system.fileName(),
                    fileName: `${faker.system.commonFileName()}.${ext}`,
                    fileSize: faker.number.int({ min: 1024, max: 1024 * 1024 * 5 }), // 1KB-5MB
                    fileUrl: faker.image.url(),
                    fileHash: faker.string.alphanumeric(32),
                };
            });
        },
    },

    user: {
        generate: (count: number = 1) => {
            return Array.from({ length: count }).map(() => ({
                email: faker.internet.email(),
                fullName: faker.person.fullName(),
                role: faker.helpers.arrayElement(['ADMIN', 'USER', 'AUDITOR']),
            }));
        }
    },

    scenario: {
        generate: async (type: 'RANSOMWARE' | 'INSIDER_THREAT' | 'AUDIT_PREP') => {
            return await ScenarioProvider.generateScenario(type);
        }
    }
};
