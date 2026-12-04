
require('dotenv').config();

const express = require('express');
const http = require('http');
const cors = require('cors');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const bots = require('./bots');

const missingConfig = ['MONGODB_URI', 'JWT_SECRET', 'GEMINI_API_KEY']
    .filter((name) => !process.env[name]);

if (missingConfig.length) {
    console.error(
        `Missing required environment variables: ${missingConfig.join(', ')}`
    );
    process.exit(1);
}

const User = mongoose.model(
    'User',
    new mongoose.Schema(
        {
            name: { type: String, required: true },
            email: { type: String, unique: true, required: true },
            passwordHash: { type: String, required: true },
            avatarUrl: { type: String, default: '' }
        },
        { timestamps: true }
    )
);

const Chat = mongoose.model(
    'Conversation',
    new mongoose.Schema(
        {
            user: {
                type: mongoose.Schema.Types.ObjectId,
                ref: 'User',
                index: true
            },
            botId: String,
            title: { type: String, default: 'New conversation' },
            messages: [
                {
                    role: String,
                    content: String,
                    createdAt: { type: Date, default: Date.now }
                }
            ]
        },
        { timestamps: true }
    )
);

const frontend =
    process.env.FRONTEND_URL ||
    process.env.CLIENT_URL ||
    'http://localhost:3000';
const allowedOrigins = frontend
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
const corsOptions = {
    origin(origin, callback) {
        if (!origin || allowedOrigins.includes(origin)) {
            callback(null, true);
        } else {
            callback(new Error('Origin not allowed'));
        }
    }
};

app.use(cors(corsOptions));
app.use(express.json({ limit: '1mb' }));

const io = new Server(server, {
    cors: corsOptions
});

// Gemini client is loaded when the first AI request arrives.
let geminiClient = null;

async function getGeminiClient() {
    if (!process.env.GEMINI_API_KEY) {
        throw new Error('GEMINI_API_KEY is missing from backend .env');
    }

    if (!geminiClient) {
        const { GoogleGenAI } = await import('@google/genai');

        geminiClient = new GoogleGenAI({
            apiKey: process.env.GEMINI_API_KEY
        });
    }

    return geminiClient;
}

// Generate a reply using Google Gemini.


async function generateGeminiReply(bot, history) {
  const ai = await getGeminiClient();

  const botName = bot.name || 'Super AI Assistant';
  const category = bot.category || bot.id || 'general topics';

  const systemInstruction = `
${bot.systemPrompt || `You are ${botName}, a specialist in ${category}.`}

Your specialist category is ${category}.
Only answer questions related to ${category}.
If a question is unrelated, politely explain your specialization.
Be concise, helpful, and accurate.
For medical or financial topics, provide general education only.
`;

  const contents = history.map((item) => ({
    role: item.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: item.content }]
  }));

  const config = {
    systemInstruction,
    maxOutputTokens: 512
  };

  let result = null;

 const models = [
  process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite',
  'gemini-3.8-flash'
];

  for (const model of models) {
    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        console.log(`Trying Gemini model: ${model}`);

        result = await ai.models.generateContent({
          model,
          contents,
          config
        });

        console.log(`Gemini responded using ${model}`);
        break;

      } catch (error) {
        console.error(
          `Gemini error (${model}, attempt ${attempt}):`,
          error.message
        );

        if (error.status !== 503 && error.status !== 429) {
          throw error;
        }

        if (attempt < 2) {
          await new Promise(resolve =>
            setTimeout(resolve, 1500 * attempt)
          );
        }
      }
    }

    if (result) {
      break;
    }
  }

  if (!result) {
    throw new Error(
      'Gemini models are temporarily unavailable. Please try again.'
    );
  }

  const answer = result.text;

  if (!answer || !answer.trim()) {
    throw new Error('Gemini returned an empty response.');
  }

  return answer.trim();
}


function token(id) {
    return jwt.sign(
        { id },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );
}

function auth(req, res, next) {
    try {
        const h = req.headers.authorization || '';

        req.uid = jwt.verify(
            h.replace(/^Bearer /, ''),
            process.env.JWT_SECRET
        ).id;

        next();
    } catch {
        return res.status(401).json({
            message: 'Please sign in again.'
        });
    }
}

io.use((socket, next) => {
    try {
        socket.uid = jwt.verify(
            socket.handshake.auth.token,
            process.env.JWT_SECRET
        ).id;

        next();
    } catch {
        next(new Error('Unauthorized'));
    }
});

io.on('connection', (socket) => {
    socket.join('user:' + socket.uid);
});

// Health check
app.get('/api/health', (req, res) => {
    res.json({ ok: true });
});

// Register
app.post('/api/auth/register', async (req, res) => {
    try {
        const { name, email, password } = req.body;

        if (
            !name ||
            !email ||
            !password ||
            password.length < 8
        ) {
            return res.status(400).json({
                message: 'Enter name, email, and a password of at least 8 characters.'
            });
        }

        const normalizedEmail = email.toLowerCase().trim();

        if (await User.findOne({ email: normalizedEmail })) {
            return res.status(409).json({
                message: 'Email already registered.'
            });
        }

        const user = await User.create({
            name,
            email: normalizedEmail,
            passwordHash: await bcrypt.hash(password, 12)
        });

        res.status(201).json({
            token: token(user.id),
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                avatarUrl: user.avatarUrl
            }
        });
    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: 'Registration failed.'
        });
    }
});

// Login
app.post('/api/auth/login', async (req, res) => {
    try {
        const user = await User.findOne({
            email: String(req.body.email || '').toLowerCase().trim()
        });

        if (
            !user ||
            !await bcrypt.compare(
                req.body.password || '',
                user.passwordHash
            )
        ) {
            return res.status(401).json({
                message: 'Email or password is incorrect.'
            });
        }

        res.json({
            token: token(user.id),
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                avatarUrl: user.avatarUrl
            }
        });
    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: 'Login failed.'
        });
    }
});

// Current user
app.get('/api/auth/me', auth, async (req, res) => {
    const user = await User.findById(req.uid);

    if (!user) {
        return res.status(404).json({
            message: 'User not found.'
        });
    }

    res.json({
        user: {
            id: user.id,
            name: user.name,
            email: user.email,
            avatarUrl: user.avatarUrl
        }
    });
});

// Update profile
app.patch('/api/auth/profile', auth, async (req, res) => {
    const user = await User.findByIdAndUpdate(
        req.uid,
        {
            name: String(req.body.name || '').trim().slice(0, 80),
            avatarUrl: String(req.body.avatarUrl || '').slice(0, 500)
        },
        { new: true }
    );

    if (!user) {
        return res.status(404).json({
            message: 'User not found.'
        });
    }

    res.json({
        user: {
            id: user.id,
            name: user.name,
            email: user.email,
            avatarUrl: user.avatarUrl
        }
    });
});

// Change password
app.patch('/api/auth/password', auth, async (req, res) => {
    const user = await User.findById(req.uid);

    if (
        !user ||
        !await bcrypt.compare(
            req.body.currentPassword || '',
            user.passwordHash
        )
    ) {
        return res.status(400).json({
            message: 'Current password is incorrect.'
        });
    }

    if (
        !req.body.newPassword ||
        req.body.newPassword.length < 8
    ) {
        return res.status(400).json({
            message: 'New password must be at least 8 characters.'
        });
    }

    user.passwordHash = await bcrypt.hash(
        req.body.newPassword,
        12
    );

    await user.save();

    res.json({ message: 'Password updated.' });
});

// List bots
app.get('/api/bots', auth, (req, res) => {
    res.json({ bots });
});

// List conversations
app.get('/api/conversations', auth, async (req, res) => {
    const conversations = await Chat.find({
        user: req.uid
    })
        .select('botId title updatedAt')
        .sort({ updatedAt: -1 });

    res.json({ conversations });
});

// Create conversation
app.post('/api/conversations', auth, async (req, res) => {
    if (!bots.some((bot) => bot.id === req.body.botId)) {
        return res.status(400).json({
            message: 'Unknown bot.'
        });
    }

    const conversation = await Chat.create({
        user: req.uid,
        botId: req.body.botId
    });

    res.status(201).json({ conversation });
});

// Get conversation
app.get('/api/conversations/:id', auth, async (req, res) => {
    const conversation = await Chat.findOne({
        _id: req.params.id,
        user: req.uid
    });

    if (!conversation) {
        return res.status(404).json({
            message: 'Conversation not found.'
        });
    }

    res.json({ conversation });
});

// Delete conversation
app.delete('/api/conversations/:id', auth, async (req, res) => {
    const result = await Chat.deleteOne({
        _id: req.params.id,
        user: req.uid
    });

    if (!result.deletedCount) {
        return res.status(404).json({
            message: 'Conversation not found.'
        });
    }

    res.json({ ok: true });
});

// Chat using Gemini
app.post('/api/chat', auth, async (req, res) => {
    try {
        const text = String(req.body.message || '').trim();

        if (!text) {
            return res.status(400).json({
                message: 'Enter a message.'
            });
        }

        if (text.length > 6000) {
            return res.status(400).json({
                message: 'Message is too long.'
            });
        }

        const conversation = await Chat.findOne({
            _id: req.body.conversationId,
            user: req.uid
        });

        if (!conversation) {
            return res.status(404).json({
                message: 'Conversation not found.'
            });
        }

        const bot = bots.find(
            (item) => item.id === conversation.botId
        );

        if (!bot) {
            return res.status(400).json({
                message: 'Bot not found.'
            });
        }

        console.log('Selected bot:', bot);

        conversation.messages.push({
            role: 'user',
            content: text
        });

        if (conversation.title === 'New conversation') {
            conversation.title = text.slice(0, 48);
        }

        const history = conversation.messages
            .slice(-6)
            .map((item) => ({
                role: item.role,
                content: item.content
            }));

        // Ask Gemini for the specialist bot's reply.
        const answer = await generateGeminiReply(bot, history);

        conversation.messages.push({
            role: 'assistant',
            content: answer
        });

        await conversation.save();

        const payload = {
            conversationId: conversation.id,
            botId: bot.id,
            userMessage:
                conversation.messages[conversation.messages.length - 2],
            assistantMessage:
                conversation.messages[conversation.messages.length - 1]
        };

        io.to('user:' + req.uid).emit('chat:updated', payload);

        res.json(payload);
    } catch (error) {
        console.error('Gemini API error:', error);

        res.status(500).json({
            message: 'Gemini reply failed. Check your Gemini API key, model, and usage limits.',
            error: process.env.NODE_ENV === 'development'
                ? error.message
                : undefined
        });
    }
});

// Connect MongoDB and start server
mongoose.connect(process.env.MONGODB_URI)
    .then(() => {
        server.listen(process.env.PORT || 5000, () => {
            console.log('Super AI API running');
            console.log('AI provider: Google Gemini');
        });
    })
    .catch((error) => {
        console.error('MongoDB connection failed:', error.message);
        process.exit(1);
    });
