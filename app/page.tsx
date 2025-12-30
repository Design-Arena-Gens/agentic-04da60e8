'use client';

import { useState, useEffect } from 'react';

interface Post {
  content: string;
  article: {
    title: string;
    url: string;
    source: string;
  };
}

interface AgentResult {
  success: boolean;
  articlesFound: number;
  postsGenerated: number;
  postsPublished: number;
  posts: Post[];
  publishedUrls: string[];
  error?: string;
}

export default function Home() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  const [result, setResult] = useState<AgentResult | null>(null);
  const [config, setConfig] = useState({
    interests: 'AI, Machine Learning, Cybersecurity, SaaS, Startups, Software Development',
    hoursToLookBack: 12,
    maxPostsPerCycle: 2,
    autoPost: false,
  });
  const [authUrl, setAuthUrl] = useState('');

  useEffect(() => {
    checkAuth();
    fetchAuthUrl();
  }, []);

  const checkAuth = async () => {
    try {
      const response = await fetch('/api/auth/status');
      const data = await response.json();
      setIsAuthenticated(data.authenticated);
    } catch (error) {
      console.error('Error checking auth:', error);
    }
  };

  const fetchAuthUrl = async () => {
    try {
      const response = await fetch('/api/linkedin/auth-url');
      const data = await response.json();
      setAuthUrl(data.url);
    } catch (error) {
      console.error('Error fetching auth URL:', error);
    }
  };

  const runAgent = async () => {
    setIsRunning(true);
    setResult(null);

    try {
      const response = await fetch('/api/agent/run', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          interests: config.interests.split(',').map(s => s.trim()),
          hoursToLookBack: config.hoursToLookBack,
          maxPostsPerCycle: config.maxPostsPerCycle,
          autoPost: config.autoPost,
        }),
      });

      const data = await response.json();
      setResult(data);
    } catch (error) {
      console.error('Error running agent:', error);
      setResult({
        success: false,
        articlesFound: 0,
        postsGenerated: 0,
        postsPublished: 0,
        posts: [],
        publishedUrls: [],
        error: 'Failed to run agent',
      });
    } finally {
      setIsRunning(false);
    }
  };

  const publishPost = async (postIndex: number) => {
    if (!result || !result.posts[postIndex]) return;

    try {
      const response = await fetch('/api/linkedin/post', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          content: result.posts[postIndex].content,
        }),
      });

      const data = await response.json();

      if (data.success) {
        alert(`Post published successfully!\n\nView at: ${data.url}`);
      } else {
        alert(`Failed to publish post: ${data.error}`);
      }
    } catch (error) {
      console.error('Error publishing post:', error);
      alert('Failed to publish post');
    }
  };

  return (
    <div className="container" style={{ paddingTop: '40px' }}>
      <div className="card">
        <h1 style={{ fontSize: '32px', fontWeight: 'bold', marginBottom: '12px', color: '#0a66c2' }}>
          🤖 LinkedIn Tech News AI Agent
        </h1>
        <p style={{ color: '#666', marginBottom: '24px' }}>
          Automatically discover, curate, and post tech news to your LinkedIn profile every 6 hours.
        </p>

        {!isAuthenticated && (
          <div style={{ background: '#fff3cd', border: '1px solid #ffc107', borderRadius: '8px', padding: '16px', marginBottom: '24px' }}>
            <h3 style={{ marginBottom: '8px', color: '#856404' }}>⚠️ LinkedIn Authentication Required</h3>
            <p style={{ marginBottom: '12px', color: '#856404' }}>
              You need to connect your LinkedIn account to publish posts automatically.
            </p>
            {authUrl && (
              <a href={authUrl} className="button">
                Connect LinkedIn Account
              </a>
            )}
          </div>
        )}

        <div style={{ marginBottom: '24px' }}>
          <h2 style={{ fontSize: '20px', fontWeight: '600', marginBottom: '16px' }}>⚙️ Configuration</h2>

          <div style={{ marginBottom: '16px' }}>
            <label className="label">Interests (comma-separated)</label>
            <input
              type="text"
              className="input"
              value={config.interests}
              onChange={(e) => setConfig({ ...config, interests: e.target.value })}
              placeholder="AI, Machine Learning, Cybersecurity..."
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
            <div>
              <label className="label">Hours to Look Back</label>
              <input
                type="number"
                className="input"
                value={config.hoursToLookBack}
                onChange={(e) => setConfig({ ...config, hoursToLookBack: parseInt(e.target.value) })}
                min="1"
                max="24"
              />
            </div>

            <div>
              <label className="label">Max Posts per Cycle</label>
              <input
                type="number"
                className="input"
                value={config.maxPostsPerCycle}
                onChange={(e) => setConfig({ ...config, maxPostsPerCycle: parseInt(e.target.value) })}
                min="1"
                max="5"
              />
            </div>
          </div>

          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={config.autoPost}
                onChange={(e) => setConfig({ ...config, autoPost: e.target.checked })}
                style={{ marginRight: '8px', width: '20px', height: '20px' }}
                disabled={!isAuthenticated}
              />
              <span className="label" style={{ margin: 0 }}>
                Auto-post to LinkedIn {!isAuthenticated && '(requires authentication)'}
              </span>
            </label>
          </div>

          <button
            className="button"
            onClick={runAgent}
            disabled={isRunning}
            style={{ width: '100%' }}
          >
            {isRunning ? (
              <>
                <span className="loading" style={{ marginRight: '8px' }}></span>
                Running Agent...
              </>
            ) : (
              '🚀 Run Agent Now'
            )}
          </button>
        </div>

        {result && (
          <div style={{ marginTop: '24px' }}>
            <h2 style={{ fontSize: '20px', fontWeight: '600', marginBottom: '16px' }}>📊 Results</h2>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px', marginBottom: '24px' }}>
              <div className="card" style={{ textAlign: 'center', padding: '16px' }}>
                <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#0a66c2' }}>
                  {result.articlesFound}
                </div>
                <div style={{ color: '#666', fontSize: '14px' }}>Articles Found</div>
              </div>

              <div className="card" style={{ textAlign: 'center', padding: '16px' }}>
                <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#28a745' }}>
                  {result.postsGenerated}
                </div>
                <div style={{ color: '#666', fontSize: '14px' }}>Posts Generated</div>
              </div>

              <div className="card" style={{ textAlign: 'center', padding: '16px' }}>
                <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#17a2b8' }}>
                  {result.postsPublished}
                </div>
                <div style={{ color: '#666', fontSize: '14px' }}>Posts Published</div>
              </div>
            </div>

            {result.error && (
              <div className="badge badge-error" style={{ display: 'block', padding: '12px' }}>
                ❌ Error: {result.error}
              </div>
            )}

            {result.posts && result.posts.length > 0 && (
              <div>
                <h3 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '16px' }}>
                  📝 Generated Posts
                </h3>

                {result.posts.map((post, index) => (
                  <div key={index} className="card" style={{ marginBottom: '16px' }}>
                    <div style={{ marginBottom: '12px' }}>
                      <span className="badge">Post {index + 1}</span>
                      <span className="badge badge-success">{post.article.source}</span>
                    </div>

                    <div className="post-preview">{post.content}</div>

                    <div style={{ marginTop: '12px', paddingTop: '12px', borderTop: '1px solid #eee' }}>
                      <div style={{ fontSize: '14px', color: '#666', marginBottom: '8px' }}>
                        <strong>Source Article:</strong> {post.article.title}
                      </div>
                      <a
                        href={post.article.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{ color: '#0a66c2', fontSize: '14px', textDecoration: 'underline' }}
                      >
                        View Original Article →
                      </a>
                    </div>

                    {isAuthenticated && !config.autoPost && (
                      <button
                        className="button"
                        onClick={() => publishPost(index)}
                        style={{ marginTop: '12px' }}
                      >
                        Publish to LinkedIn
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}

            {result.publishedUrls && result.publishedUrls.length > 0 && (
              <div style={{ marginTop: '24px' }}>
                <h3 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '16px' }}>
                  ✅ Published Posts
                </h3>
                {result.publishedUrls.map((url, index) => (
                  <div key={index} style={{ marginBottom: '8px' }}>
                    <a
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ color: '#0a66c2', textDecoration: 'underline' }}
                    >
                      Post {index + 1} - View on LinkedIn →
                    </a>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      <div className="card">
        <h2 style={{ fontSize: '20px', fontWeight: '600', marginBottom: '16px' }}>📅 Automated Scheduling</h2>
        <p style={{ color: '#666', marginBottom: '12px' }}>
          The agent runs automatically every 6 hours using Vercel Cron Jobs:
        </p>
        <ul style={{ marginLeft: '20px', color: '#666', lineHeight: '1.8' }}>
          <li>6:00 AM - Morning news cycle</li>
          <li>12:00 PM - Midday updates</li>
          <li>6:00 PM - Evening briefing</li>
          <li>12:00 AM - Late night tech drops</li>
        </ul>
        <p style={{ color: '#666', marginTop: '12px', fontSize: '14px' }}>
          Configure the schedule in <code>vercel.json</code>
        </p>
      </div>

      <div className="card">
        <h2 style={{ fontSize: '20px', fontWeight: '600', marginBottom: '16px' }}>🔧 Setup Instructions</h2>
        <ol style={{ marginLeft: '20px', color: '#666', lineHeight: '1.8' }}>
          <li>
            <strong>Set Environment Variables:</strong>
            <ul style={{ marginLeft: '20px', marginTop: '8px' }}>
              <li><code>OPENAI_API_KEY</code> - Your OpenAI API key</li>
              <li><code>LINKEDIN_CLIENT_ID</code> - LinkedIn OAuth app client ID</li>
              <li><code>LINKEDIN_CLIENT_SECRET</code> - LinkedIn OAuth app secret</li>
              <li><code>LINKEDIN_REDIRECT_URI</code> - Callback URL (this app URL + /api/linkedin/callback)</li>
            </ul>
          </li>
          <li style={{ marginTop: '12px' }}>
            <strong>Create LinkedIn App:</strong> Visit{' '}
            <a href="https://www.linkedin.com/developers/apps" target="_blank" rel="noopener noreferrer" style={{ color: '#0a66c2', textDecoration: 'underline' }}>
              LinkedIn Developers
            </a>{' '}
            and create an OAuth 2.0 app with <code>w_member_social</code> permission
          </li>
          <li style={{ marginTop: '12px' }}>
            <strong>Connect LinkedIn:</strong> Click the "Connect LinkedIn Account" button above
          </li>
          <li style={{ marginTop: '12px' }}>
            <strong>Run Agent:</strong> Click "Run Agent Now" to test, or wait for the scheduled cron job
          </li>
        </ol>
      </div>
    </div>
  );
}
