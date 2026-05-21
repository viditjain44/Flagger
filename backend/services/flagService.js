const axios = require('axios');
const { Conversation, ConversationV2 } = require('../models/Conversation');
const { Message, MessageV2 } = require('../models/Message');
const Flag = require('../models/Flag');

// Track progress in memory
let analysisStatus = {
  running: false,
  total: 0,
  processed: 0,
  flagged: 0,
  lastRun: null
};

// Sleep helper
const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

// Build a readable conversation thread for the prompt
const buildConversationThread = (messages) => {
  return messages.map((msg, index) => {
    if (msg.messageType === 'event') {
      const eventType = msg.metadata?.eventType || 'unknown';
      return `[event ${index}] user interaction: ${eventType}`;
    }
    return `[${index}] [${msg.sender}] ${msg.text}`;
  }).join('\n');
};

// Call Groq API with retry on rate limit
const callGroq = async (conversationThread, retries = 3) => {
  const systemPrompt = `You are a conversation quality analyst. Analyze the following customer support conversation and identify messages that have quality issues.

Flag only genuine problems. A false positive is as bad as a miss.

Flag labels to use:
- CONTEXT_IGNORED: Agent ignored user's updated context or confirmation
- UNANSWERED_QUESTION: User's actual question was never addressed
- IRRELEVANT_PRODUCT: Product recommendation unrelated to user's query
- LOOP: Agent repeated the same response 2+ times without progress
- UNHELPFUL_DEFLECTION: Agent redirected instead of actually helping

Return ONLY a valid JSON object in this exact format with no extra text:
{
  "flags": [
    {
      "flaggedMessageIndex": <number>,
      "label": "<FLAG_LABEL>",
      "explanation": "<one or two sentences describing exactly what went wrong>"
    }
  ]
}

If there are no issues, return: { "flags": [] }`;

  try {
    const response = await axios.post(
      'https://api.groq.com/openai/v1/chat/completions',
      {
        model: 'llama-3.3-70b-versatile',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: `Analyze this conversation:\n\n${conversationThread}` }
        ],
        temperature: 0,
        max_tokens: 1000
      },
      {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${process.env.GROK_API_KEY}`
        }
      }
    );

    const content = response.data.choices[0].message.content;
    const clean = content.replace(/```json|```/g, '').trim();
    const parsed = JSON.parse(clean);
    return parsed.flags || [];

  } catch (err) {
    // Handle rate limit error with retry
    if (err.response?.data?.error?.code === 'rate_limit_exceeded' && retries > 0) {
      // Extract wait time from error message or default to 60 seconds
      const message = err.response?.data?.error?.message || '';
      const match = message.match(/try again in (\d+(\.\d+)?)s/);
      const waitTime = match ? Math.ceil(parseFloat(match[1])) * 1000 + 2000 : 60000;

      console.log(`Rate limit hit. Waiting ${waitTime / 1000}s before retry... (${retries} retries left)`);
      await sleep(waitTime);
      return callGroq(conversationThread, retries - 1);
    }
    throw err;
  }
};

// Main analysis runner
const runAnalysis = async (dataset = 'v1', widgetId = null) => {
  const ConvModel = dataset === 'v2' ? ConversationV2 : Conversation;
  const MsgModel = dataset === 'v2' ? MessageV2 : Message;

  analysisStatus.running = true;
  analysisStatus.processed = 0;
  analysisStatus.flagged = 0;

  try {
    const alreadyFlagged = await Flag.distinct('conversationId', { dataset });

    const filter = {};
    if (widgetId) filter.widgetId = widgetId;

    const conversations = await ConvModel.find(filter);
    analysisStatus.total = conversations.length;

    console.log(`Starting analysis for dataset ${dataset}: ${conversations.length} conversations`);

    // Process ONE at a time to avoid rate limits
    for (let i = 0; i < conversations.length; i++) {
      const conv = conversations[i];

      try {
        // Skip already analyzed
        if (alreadyFlagged.includes(conv._id)) {
          console.log(`Skipping already analyzed: ${conv._id}`);
          analysisStatus.processed++;
          continue;
        }

        const messages = await MsgModel.find({
          conversationId: conv._id
        }).sort({ timestamp: 1 });

        // Skip very short conversations
        const textMessages = messages.filter(m => m.messageType === 'text');
        if (textMessages.length <= 2) {
          analysisStatus.processed++;
          continue;
        }

        const thread = buildConversationThread(messages);
        const flags = await callGroq(thread);

        if (flags.length > 0) {
          const flagDocs = flags.map(flag => ({
            conversationId: conv._id,
            widgetId: conv.widgetId,
            dataset,
            flaggedMessageIndex: flag.flaggedMessageIndex,
            label: flag.label,
            explanation: flag.explanation,
            conversationContext: thread
          }));

          await Flag.insertMany(flagDocs);
          analysisStatus.flagged += flags.length;
          console.log(`✓ Flagged ${flags.length} issues in conversation ${conv._id}`);
        } else {
          console.log(`✓ No issues in conversation ${conv._id}`);
        }

        analysisStatus.processed++;

        // Wait 5 seconds between each conversation to stay under rate limit
        await sleep(5000);

        if (analysisStatus.processed % 10 === 0) {
          console.log(`Progress: ${analysisStatus.processed}/${analysisStatus.total} | Flags so far: ${analysisStatus.flagged}`);
        }

      } catch (err) {
        console.error(`Error processing conversation ${conv._id}:`, err.response?.data || err.message);
        analysisStatus.processed++;
        // Wait before continuing after error
        await sleep(5000);
      }
    }

  } finally {
    analysisStatus.running = false;
    analysisStatus.lastRun = new Date();
    console.log(`\nAnalysis complete!`);
    console.log(`Processed: ${analysisStatus.processed}/${analysisStatus.total}`);
    console.log(`Total Flags: ${analysisStatus.flagged}`);
  }
};

const getAnalysisStatus = async () => {
  const totalFlags = await Flag.countDocuments({ dismissed: false });
  return { ...analysisStatus, totalFlags };
};

module.exports = { runAnalysis, getAnalysisStatus };