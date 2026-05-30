import type OpenAI from 'openai';
import { aiMessagesUkr } from './aiMessagesUkr';

export const ACTIVE_WEIGHT_THRESHOLD = 0.3;
export const DORMANT_WEIGHT_THRESHOLD = 0.05;
export const WEIGHT_DECAY_K = 0.05;
export const INITIAL_OBSERVATION_WEIGHT = 1;
export const MAX_OBSERVATION_WEIGHT = 1;
export const OBSERVATION_WEIGHT_BOOST = 0.3;
export const ACTIVE_OBSERVATIONS_LIMIT = 10;
export const MAX_COMMENT_TOKENS = 500;
export const MIN_TAG_WORD_LENGTH = 2;
export const MAX_DESCRIPTION_TAGS = 3;
export const ONE_DAY_MS = 24 * 60 * 60 * 1000;
export const SAVE_OBSERVATIONS_TOOL_NAME = 'save_observations';

export const SAVE_OBSERVATIONS_TOOL: OpenAI.Chat.Completions.ChatCompletionTool = {
  type: 'function',
  function: {
    name: SAVE_OBSERVATIONS_TOOL_NAME,
    description: aiMessagesUkr.observationsTool.description,
    parameters: {
      type: 'object',
      properties: {
        observations: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              tag: { type: 'string', description: aiMessagesUkr.observationsTool.tag },
              summary: { type: 'string', description: aiMessagesUkr.observationsTool.summary },
              action: {
                type: 'string',
                enum: ['create', 'update', 'ignore'],
                description: aiMessagesUkr.observationsTool.action,
              },
            },
            required: ['tag', 'summary', 'action'],
          },
        },
      },
      required: ['observations'],
    },
  },
};
