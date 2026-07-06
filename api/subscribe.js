require('dotenv').config();
const { createSubscription, getSubscription } = require('../../lib/supabase');

const TOPICS = ['Politics', 'Sports', 'Geopolitical', 'International', 'General', 'GCC'];

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,PATCH,DELETE,POST,PUT');
  res.setHeader('Access-Control-Allow-Headers', 'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { email, topics } = req.body;

    if (!email || !Array.isArray(topics)) {
      return res.status(400).json({ error: 'Invalid email or topics' });
    }

    // Validate topics
    const validTopics = topics.filter(t => TOPICS.includes(t));
    if (validTopics.length === 0) {
      return res.status(400).json({ error: 'At least one valid topic required' });
    }

    // Check if already subscribed
    const existing = await getSubscription(email);
    if (existing) {
      return res.status(400).json({ error: 'Email already subscribed' });
    }

    // Create subscription
    await createSubscription(email, validTopics);

    return res.status(201).json({
      success: true,
      message: 'Subscription created successfully',
      email,
      topics: validTopics
    });
  } catch (error) {
    console.error('Subscribe error:', error);
    return res.status(500).json({
      error: 'Subscription failed',
      details: error.message
    });
  }
};
