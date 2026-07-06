require('dotenv').config();
const { fetchNewsForTopics } = require('../../lib/newsapi');
const { sendNewsDigest } = require('../../lib/sendgrid');
const { getAllActiveSubscriptions } = require('../../lib/supabase');

// Allowed topics
const TOPICS = ['Politics', 'Sports', 'Geopolitical', 'International', 'General', 'GCC'];

module.exports = async (req, res) => {
  // Verify cron secret
  if (req.query.secret !== process.env.CRON_SECRET) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    console.log('Starting daily digest send...');

    // For now, send to admin email only
    const adminEmail = process.env.ADMIN_EMAIL;
    const topics = TOPICS; // Send all topics to admin

    console.log(`Fetching news for topics: ${topics.join(', ')}`);
    const newsMap = await fetchNewsForTopics(topics);

    console.log(`Sending digest to ${adminEmail}`);
    await sendNewsDigest(adminEmail, newsMap);

    return res.status(200).json({
      success: true,
      message: `Digest sent to ${adminEmail}`,
      topicsSent: Object.keys(newsMap).filter(t => newsMap[t].length > 0)
    });
  } catch (error) {
    console.error('Error sending digest:', error);
    return res.status(500).json({
      error: 'Failed to send digest',
      details: error.message
    });
  }
};
