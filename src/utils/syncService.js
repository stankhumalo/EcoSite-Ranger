const SERVER_ENDPOINT = 'https://jsonplaceholder.typicode.com/posts';

export const syncReportsToServer = async (reports, isOnline) => {
  if (!isOnline) {
    throw new Error('Device is offline. Cannot sync to server.');
  }

  const pendingReports = reports.filter((r) => r.syncStatus !== 'Synced');
  if (pendingReports.length === 0) {
    return { syncedCount: 0, updatedReports: reports };
  }

  const response = await fetch(SERVER_ENDPOINT, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      app: 'EcoSite Ranger',
      exportedAt: new Date().toISOString(),
      count: pendingReports.length,
      incidents: pendingReports,
    }),
  });

  if (!response.ok) {
    throw new Error(`Server responded with status ${response.status}`);
  }

  const updatedReports = reports.map((r) => ({
    ...r,
    syncStatus: 'Synced',
  }));

  return {
    syncedCount: pendingReports.length,
    updatedReports,
  };
};

export const fetchRemoteAdvisories = async (isOnline) => {
  if (!isOnline) {
    throw new Error('Cannot fetch advisories while offline.');
  }

  const response = await fetch(`${SERVER_ENDPOINT}?_limit=2`);
  if (!response.ok) {
    throw new Error(`Server returned ${response.status}`);
  }

  const posts = await response.json();
  return posts.map((post, index) => ({
    title: `HQ Advisory: ${post.title.slice(0, 38)}`,
    category: index === 0 ? 'Maintenance' : 'Environmental',
    recipient: index === 0 ? 'Estates Maintenance' : 'Environmental Team',
    notes: post.body.replace(/\n/g, ' '),
    syncStatus: 'Synced',
  }));
};