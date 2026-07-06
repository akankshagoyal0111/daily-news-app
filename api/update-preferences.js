require('dotenv').config();
const { updateSubscription, getSubscription } = require('../../lib/supabase');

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

    // Check subscription exists
    const existing = await getSubscription(email);
    if (!existing) {
      return res.status(404).json({ error: 'Subscription not found' });
    }

    // Validate topics
    const validTopics = topics.filter(t => TOPICS.includes(t));
    if (validTopics.length === 0) {
      return res.status(400).json({ error: 'At least one valid topic required' });
    }

    // Update subscription
    await updateSubscription(email, validTopics);

    return res.status(200).json({
      success: true,
      message: 'Preferences updated successfully',
      email,
      topics: validTopics
    });
  } catch (error) {
    console.error('Update preferences error:', error);
    return res.status(500).json({
      error: 'Update failed',
      details: error.message
    });
  }
};
