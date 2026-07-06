const axios = require('axios');

const NEWSAPI_KEY = process.env.NEWSAPI_KEY;
const NEWSAPI_URL = 'https://newsapi.org/v2';

const categoryMapping = {
  'Politics': 'politics',
  'Sports': 'sports',
  'Geopolitical': 'world',
  'International': 'world',
  'General': 'general',
  'GCC': 'business' // Using business for GCC-related news
};

async function fetchNewsByCategory(category, limit = 5) {
  try {
    const query = category === 'GCC' ? 'Global Capability Centre OR GCC' : category;
    
    const response = await axios.get(`${NEWSAPI_URL}/everything`, {
      q: query,
      sortBy: 'publishedAt',
      language: 'en',
      pageSize: limit,
      apiKey: NEWSAPI_KEY
    });

    return (response.data.articles || []).map(article => ({
      title: article.title,
      description: article.description,
      url: article.url,
      source: article.source.name,
      image: article.urlToImage,
      publishedAt: article.publishedAt
    }));
  } catch (error) {
    console.error(`Error fetching news for ${category}:`, error.message);
    return [];
  }
}

async function fetchNewsForTopics(topics) {
  const newsMap = {};
  
  for (const topic of topics) {
    newsMap[topic] = await fetchNewsByCategory(topic, 3);
  }
  
  return newsMap;
}

module.exports = {
  fetchNewsByCategory,
  fetchNewsForTopics
};
