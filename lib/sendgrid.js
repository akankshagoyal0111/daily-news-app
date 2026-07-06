const sgMail = require('@sendgrid/mail');

sgMail.setApiKey(process.env.SENDGRID_API_KEY);

function generateEmailHTML(newsMap) {
  const categories = Object.keys(newsMap);
  const emojiMap = {
    'Politics': '📰',
    'Sports': '⚽',
    'Geopolitical': '🌐',
    'International': '🌍',
    'General': '📢',
    'GCC': '🏢'
  };

  let articlesHTML = '';

  categories.forEach(category => {
    const articles = newsMap[category] || [];
    if (articles.length === 0) return;

    articlesHTML += `
      <div style="margin-bottom: 28px;">
        <h2 style="font-size: 16px; font-weight: 700; color: #0369A1; margin: 0 0 12px 0; border-bottom: 2px solid #E0F2FE; padding-bottom: 8px;">${emojiMap[category]} ${category}</h2>
    `;

    articles.forEach(article => {
      articlesHTML += `
        <div style="margin-bottom: 16px;">
          <h3 style="font-size: 14px; font-weight: 600; color: #0F172A; margin: 0 0 4px 0;">${article.title}</h3>
          <p style="font-size: 13px; color: #64748B; margin: 0; line-height: 1.5;">${article.description || 'No description available'}</p>
          <p style="font-size: 12px; color: #94A3B8; margin: 4px 0 0 0;">Source: ${article.source}</p>
          <a href="${article.url}" style="font-size: 12px; color: #00D4FF; text-decoration: none; font-weight: 500;">Read more →</a>
        </div>
      `;
    });

    articlesHTML += '</div>';
  });

  const emailHTML = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <style>
        body { font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; margin: 0; padding: 0; }
        a { color: #00D4FF; text-decoration: none; }
      </style>
    </head>
    <body>
      <div style="max-width: 600px; margin: 0 auto; background: white;">
        <!-- Header -->
        <div style="background: linear-gradient(135deg, #0F172A 0%, #1E3A5F 100%); padding: 32px 24px; text-align: center; color: white;">
          <h1 style="font-family: 'Plus Jakarta Sans', sans-serif; font-size: 28px; font-weight: 700; margin: 0; color: #00D4FF;">Daily News Digest</h1>
          <p style="margin: 8px 0 0 0; font-size: 14px; color: #D1E7F7;">${new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
        </div>
        
        <!-- Body -->
        <div style="padding: 32px 24px;">
          <p style="margin: 0 0 24px 0; color: #0F172A; font-size: 14px; line-height: 1.6;">Hi there,</p>
          
          ${articlesHTML}
          
          <!-- Footer -->
          <div style="border-top: 1px solid #E2E8F0; padding-top: 20px; margin-top: 20px;">
            <p style="font-size: 12px; color: #64748B; margin: 0 0 8px 0;">You're receiving this because you subscribed to our daily news digest.</p>
            <div style="display: flex; gap: 16px; font-size: 12px;">
              <a href="${process.env.APP_URL}/dashboard" style="color: #0369A1;">Manage Preferences</a>
              <a href="${process.env.APP_URL}" style="color: #0369A1;">Visit App</a>
            </div>
          </div>
        </div>
      </div>
    </body>
    </html>
  `;

  return emailHTML;
}

async function sendNewsDigest(recipientEmail, newsMap) {
  try {
    const htmlContent = generateEmailHTML(newsMap);

    const msg = {
      to: recipientEmail,
      from: process.env.SENDGRID_FROM_EMAIL || 'noreply@dailynewsapp.com',
      subject: `Your Daily News Digest - ${new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`,
      html: htmlContent
    };

    await sgMail.send(msg);
    console.log(`Email sent to ${recipientEmail}`);
    return { success: true, message: 'Email sent successfully' };
  } catch (error) {
    console.error('SendGrid error:', error);
    throw error;
  }
}

module.exports = {
  sendNewsDigest,
  generateEmailHTML
};
