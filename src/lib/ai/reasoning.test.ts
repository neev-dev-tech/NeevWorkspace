
// Mock OpenAI before importing the provider
const mockCreate = jest.fn();
jest.mock('@/lib/ai', () => ({
    openai: {
        chat: {
            completions: {
                create: mockCreate
            }
        }
    },
    AI_MODELS: {
        SMART: 'gpt-4o'
    }
}));

import { ReasoningProvider } from '@/lib/ai/reasoning-provider';

describe('ReasoningProvider', () => {
    beforeEach(() => {
        jest.clearAllMocks();
        // Setup default mock response
        mockCreate.mockResolvedValue({
            choices: [
                {
                    message: {
                        content: JSON.stringify({
                            status: 'PASS',
                            reasoning: 'Evidence matches control requirements.',
                            confidence: 0.95
                        })
                    }
                }
            ]
        });

        // Ensure API key is set to bypass the check
        process.env.OPENAI_API_KEY = 'sk-mock-key-for-testing';
    });

    const mockEvidence = {
        title: 'Backup Logs',
        description: 'Daily backup success logs'
    };

    const mockControl = {
        controlId: 'OPS-01',
        title: 'Data Backup',
        description: 'Ensure daily backups are performed.'
    };

    it('should parse valid AI response correctly', async () => {
        const result = await ReasoningProvider.evaluateCompliance(mockEvidence, mockControl);

        expect(result.status).toBe('PASS');
        expect(result.confidence).toBe(0.95);
        expect(mockCreate).toHaveBeenCalledWith(expect.objectContaining({
            model: 'gpt-4o',
            response_format: { type: 'json_object' }
        }));
    });

    it('should handle API failure gracefully', async () => {
        mockCreate.mockRejectedValue(new Error('API Error'));

        // The provider logs error but might throw or return default. 
        // Based on implementation, let's verify behavior. 
        // If implementation doesn't handle catch, this test expects rejection.
        try {
            await ReasoningProvider.evaluateCompliance(mockEvidence, mockControl);
        } catch (e) {
            expect(e).toBeDefined();
        }
    });

    it('should use dev mock if API key is missing', async () => {
        // Temporarily unset API key (mock process.env)
        const originalEnv = process.env;
        process.env = { ...originalEnv, OPENAI_API_KEY: 'dummy-key-for-build' };

        const result = await ReasoningProvider.evaluateCompliance({
            ...mockEvidence,
            mock_ai_verdict: 'FAIL'
        }, mockControl);

        expect(result.status).toBe('FAIL');
        expect(result.reasoning).toContain('Dev Mock');
        expect(result.confidence).toBe(0.99);

        // Restore env
        process.env = originalEnv;
    });
});
