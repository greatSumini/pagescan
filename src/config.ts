export const CONFIG = {
  BROWSER: {
    HEADLESS: false,
    VIEWPORT: {
      width: 1920,
      height: 1080,
    },
    WAIT_UNTIL: 'networkidle0' as const,
  },

  OUTPUT: {
    DIR: 'output',
  },

  OPTIMIZATION: {
    TEXT_MAX_LENGTH: 100,
    TEXT_TRUNCATE_EDGE: 50,
  },

  META_TAGS_TO_KEEP: ['viewport', 'charset'],
} as const;
