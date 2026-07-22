export const SITE_PAGES: Record<string, string> = {
  home: '/',
  'home page': '/',
  'go home': '/',
  'go back': '/',
  'back to home': '/',
  'back': '/',
  'back to home page': '/',

  donation: '/pricing',
  'donate page': '/pricing',
  "donate now": '/pricing',
  'donate today': '/pricing',
  'payment page': '/pricing',
  'payment option': '/pricing',
  'bank transfer': '/pricing',
  'credit card': '/pricing',
  'paypal': '/pricing',
  'where to donate': '/pricing',
  'donate': '/pricing',
  'donations': '/pricing',
  'donate here': '/pricing',
  'donate money': '/pricing',
  'donate to you': '/pricing',
  'donate to ngo': '/pricing',
  'how to donate': '/pricing',
  'want to donate': '/pricing',
  'i want to donate': '/pricing',
  'can i donate': '/pricing',
  'where can i donate': '/pricing',
  'where do i donate': '/pricing',
  'give': '/pricing',
  'give money': '/pricing',
  'give a donation': '/pricing',
  pricing: '/pricing',

  'full payment options': '/payment-gateway',
  'admin payment gateway': '/payment-gateway',
  payments: '/payment-gateway',

  admin: '/admin',
  'admin page': '/admin',
  'admin panel': '/admin',
  'admin dashboard': '/admin',
  'dashboard': '/admin',
  'dashboard page': '/admin',
  'dashboard panel': '/admin',
  'dashboard admin': '/admin',

  contact: '/contact',
  'contact page': '/contact',
  'contact us': '/contact',
  'contact support': '/contact',
  'contact help': '/contact',
  'contact team': '/contact',
  'contact us page': '/contact',
  'contact us panel': '/contact',
  'contact us dashboard': '/contact',
  'contact us admin': '/contact',

  'sign up': '/member-dashboard',
  signup: '/member-dashboard',
  register: '/member-dashboard',
  join: '/member-dashboard',
  add: '/member-dashboard',
  "create account": '/create-account',
  'create an account': '/create-account',
  'create a new account': '/create-account',
  'ngo signup': '/join-ngo',
  'ngo register': '/join-ngo',
  'create an ngo account': '/join-ngo',
  'create a new ngo account': '/join-ngo',
  'register ngo': '/join-ngo',
  'register an ngo': '/join-ngo',
  joinngo: '/join-ngo',
  'join ngo': '/join-ngo',
  'add ngo': '/join-ngo',
  'add an ngo': '/join-ngo',
  'join the ngo': '/join-ngo',

  
  privacy: '/privacy',
  'privacy policy': '/privacy',
  'privacy page': '/privacy',
  'privacy policy page': '/privacy',
  'privacy policy panel': '/privacy',
  'privacy policy dashboard': '/privacy',
  'privacy policy admin': '/privacy',
  'privacy policy of the ngo': '/privacy',
  'privacy policy of the organization': '/privacy',
   'privacy policy of the organization page': '/privacy',
   'privacy policy of the organization panel': '/privacy',
   'privacy policy of the organization dashboard': '/privacy',
  'privacy policy of the organization admin': '/privacy',
  'payment privacy policy': '/privacy',
  'payment privacy policy page': '/privacy',
  'payment privacy policy panel': '/privacy',
  'payment privacy policy dashboard': '/privacy',
  'payment privacy policy admin': '/privacy'
};

const TIMEZONES: Record<string, string> = {
  tokyo: 'Asia/Tokyo',
  japan: 'Asia/Tokyo',
  london: 'Europe/London',
  uk: 'Europe/London',
  'new york': 'America/New_York',
  nyc: 'America/New_York',
  'los angeles': 'America/Los_Angeles',
  la: 'America/Los_Angeles',
  paris: 'Europe/Paris',
  berlin: 'Europe/Berlin',
  dubai: 'Asia/Dubai',
  delhi: 'Asia/Kolkata',
  mumbai: 'Asia/Kolkata',
  india: 'Asia/Kolkata',
  sydney: 'Australia/Sydney',
  singapore: 'Asia/Singapore',
  beijing: 'Asia/Shanghai',
  moscow: 'Europe/Moscow',
};

export type AssistantAction =
  | { type: 'navigate'; path: string; label: string }
  | { type: 'openLink'; url: string }
  | { type: 'theme'; mode: 'light' | 'dark' | 'toggle' }
  | { type: 'task-add'; kind: 'reminder' | 'note'; text: string; when: string | null }
  | { type: 'task-list'; kind?: 'reminder' | 'note' }
  | { type: 'task-done'; query: string }
  | { type: 'task-delete'; query: string }
  | { type: 'none' };

export interface ParsedCommand {
  reply: string;
  action: AssistantAction;
}

function matchSitePage(text: string): { label: string; path: string } | null {
  const found = Object.entries(SITE_PAGES)
    .sort((a, b) => b[0].length - a[0].length) // longest key first
    .find(([name]) => text.includes(name));
  return found ? { label: found[0], path: found[1] } : null;
}

function safeEval(expression: string): number | null {
  try {
    const sanitized = expression.replace(/[^0-9.+\-*/()%\s]/g, '');
    if (!sanitized.trim()) return null;
    const result = Function(`"use strict"; return (${sanitized})`)();
    return typeof result === 'number' && Number.isFinite(result) ? result : null;
  } catch {
    return null;
  }
}

function wordsToExpression(text: string): string {
  return text
    .replace(/percent of/gi, '/100*')
    .replace(/%\s*of/gi, '/100*')
    .replace(/tip on/gi, '*')
    .replace(/percent/gi, '/100')
    .replace(/%/g, '/100')
    .replace(/plus/gi, '+')
    .replace(/minus/gi, '-')
    .replace(/times|multiplied by/gi, '*')
    .replace(/divided by/gi, '/')
    .replace(/\bof\b/gi, '*');
}

export function parseCommand(raw: string): ParsedCommand {
  const text = raw.trim();
  const lower = text.toLowerCase();

  // --- Greeting / help -----------------------------------------------
  if (/^(hi|hello|hey|good morning|good evening|good afternoon|welcome|my name is|what is your name|how are you|what are you|what do you do|what is it)\b/.test(lower)) {
    return {
      reply:
        "Hi, I'm Aria.,Arbaz Khan Designed me, and I can do maths, tell you the time, open pages on this site, manage reminders and notes, search the web, or switch the theme. What would you like to do?",
      action: { type: 'none' },
    };
  }

  if (/what can you do|help me|i need your help|^help$/.test(lower)) {
    return {
      reply:
        'I can: calculate maths, tell the date/time, navigate this site, add or list reminders and notes, search the web, and switch light/dark mode.',
      action: { type: 'none' },
    };
  }

  // --- Theme -----------------------------------------------------------
  if (/dark mode/.test(lower)) {
    return { reply: 'Switching to dark mode.', action: { type: 'theme', mode: 'dark' } };
  }


  if (/light mode/.test(lower)) {
    return { reply: 'Switching to light mode.', action: { type: 'theme', mode: 'light' } };
  }



  if (/toggle (the )?theme|switch theme/.test(lower)) {
    return { reply: 'Toggling the theme.', action: { type: 'theme', mode: 'toggle' } };
  }

  // --- Date / time -------------------------------------------------------
  if (/what(.s| is) the time|time|show time |tell me time |show the time|date |show the date|current time|what time is it|what(.s| is) the date|today.s date/.test(lower)) {
    const tzEntry = Object.entries(TIMEZONES).find(([name]) => lower.includes(name));
    const timeZone = tzEntry?.[1];
    const formatted = new Intl.DateTimeFormat('en-US', {
      dateStyle: 'full',
      timeStyle: 'short',
      timeZone,
    }).format(new Date());
    const where = tzEntry ? ` in ${tzEntry[0]}` : '';
    return {
      reply: `It's ${formatted}${where}.`,
      action: { type: 'none' },
    };
  }

  // --- Navigation --------------------------------------------------------
  if (/^(go to|go|open|take me to|show me|navigate to)\b/.test(lower) || /\bpage\b/.test(lower)) {
    const page = matchSitePage(lower);
    if (page) {
      return {
        reply: `Opening ${page.label}.`,
        action: { type: 'navigate', path: page.path, label: page.label },
      };
    }
  }
  // Bare page name mentions, e.g. "pricing" or "contact"
  const bargePage = matchSitePage(lower);
  if (bargePage && lower.split(' ').length <= 4) {
    return {
      reply: `Opening ${bargePage.label}.`,
      action: { type: 'navigate', path: bargePage.path, label: bargePage.label },
    };
  }

  // --- Web search / open link --------------------------------------------
  const searchMatch = lower.match(/(?:search(?: the web)? for|google)\s+(.+)/);
  if (searchMatch) {
    const query = searchMatch[1].trim();
    return {
      reply: `Searching the web for "${query}".`,
      action: {
        type: 'openLink',
        url: `https://www.google.com/search?q=${encodeURIComponent(query)}`,
      },
    };
  }
  const openUrlMatch = lower.match(/^open\s+([a-z0-9-]+\.[a-z]{2,}\S*)/);
  if (openUrlMatch) {
    const url = openUrlMatch[1];
    return {
      reply: `Opening ${url}.`,
      action: { type: 'openLink', url: url.startsWith('http') ? url : `https://${url}` },
    };
  }

  // --- Reminders -----------------------------------------------------------
  const reminderAdd = text.match(
    /(?:remind me to|set a reminder to |reminder|add reminder|remind me|add a reminder to|create a reminder to)\s+(.+)/i
  );
  if (reminderAdd) {
    let body = reminderAdd[1].trim();
    let when: string | null = null;
    const whenMatch = body.match(/\b(at|on)\s+(.+)$/i);
    if (whenMatch) {
      when = whenMatch[2].trim();
      body = body.slice(0, whenMatch.index).trim();
    }
    return {
      reply: when
        ? `Reminder saved: "${body}" — ${when}.`
        : `Reminder saved: "${body}".`,
      action: { type: 'task-add', kind: 'reminder', text: body, when },
    };
  }

  if (/(my reminders|list reminders|show (my )?reminders|what are my reminders)/.test(lower)) {
    return {
      reply: 'Here are your reminders.',
      action: { type: 'task-list', kind: 'reminder' },
    };
  }

  // --- Notes -----------------------------------------------------------------
  const noteAdd = text.match(/(?:take a note|add a note|note that|note down)\s+(.+)/i);
  if (noteAdd) {
    const body = noteAdd[1].trim();
    return {
      reply: `Note saved: "${body}".`,
      action: { type: 'task-add', kind: 'note', text: body, when: null },
    };
  }

  if (/(my notes|list notes|show (my )?notes)/.test(lower)) {
    return {
      reply: 'Here are your notes.',
      action: { type: 'task-list', kind: 'note' },
    };
  }

  // --- Mark done / delete ------------------------------------------------------
  const doneMatch = text.match(
    /(?:mark|complete)\s+(.+?)\s*(?:as done)?$|^done with\s+(.+)/i
  );
  if (doneMatch && /done|complete/.test(lower)) {
    const query = (doneMatch[1] || doneMatch[2] || '').replace(/as done$/i, '').trim();
    if (query) {
      return {
        reply: `Marking "${query}" as done.`,
        action: { type: 'task-done', query },
      };
    }
  }

  const deleteMatch = text.match(/(?:delete|remove)\s+(?:reminder|note|task)?\s*(.+)/i);
  if (deleteMatch) {
    const query = deleteMatch[1].trim();
    return {
      reply: `Deleting "${query}".`,
      action: { type: 'task-delete', query },
    };
  }

  // --- Calculations --------------------------------------------------------
  if (/calculate|what is|compute|[\d]\s*%|\bplus\b|\bminus\b|\btimes\b|\bdivided by\b|[+\-*/]/.test(lower) &&
      /\d/.test(lower)) {
    const expr = wordsToExpression(lower.replace(/calculate|what is|compute/g, ''));
    const result = safeEval(expr);
    if (result !== null) {
      return {
        reply: `That's ${roundClean(result)}.`,
        action: { type: 'none' },
      };
    }
  }

  // --- Fallback --------------------------------------------------------------
  return {
    reply:
      "I didn't quite catch a task in that. Try things like \"calculate 15% of 200\", \"open pricing\", \"remind me to call John at 5pm\", \"take a note buy milk\", or \"what time is it\".",
    action: { type: 'none' },
  };
}

function roundClean(n: number): number {
  return Math.round(n * 1000) / 1000;
}
